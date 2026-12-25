import sys,re,time,json,struct;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import numpy as np,bpy,bmesh,glb
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.spatial import cKDTree
from scipy import ndimage
from PIL import Image
A=(__import__('os').environ.get('WORK','work')+'/')+'mesh2motion/mesh2motion-app/static/assets/';OUT=(__import__('os').environ.get('WORK','work')+'/')
T0=time.time()
def log(*a): print('%5.1f'%(time.time()-T0),*a,flush=True)
nrm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
rng=np.random.default_rng(7)
class Noise:
    def __init__(s,seed,n=64): s.n=n;s.g=np.random.default_rng(seed).random((n,n,n)).astype(np.float32)
    def __call__(s,p): return ndimage.map_coordinates(s.g,(p%s.n).T,order=1,mode='grid-wrap')*2-1
N1,N2,N3=Noise(1),Noise(2),Noise(3)
def fbm(p,o=3): return sum(N1(p*2**i+i*7.3)*.5**i for i in range(o))/1.75
def ridg(p,o=3): return sum((1-np.abs(N2(p*2**i+i*3.1))*2)*.5**i for i in range(o))/1.75

def weld(m):
    use=np.unique(m['F']);re_=np.full(len(m['P']),-1);re_[use]=np.arange(len(use));m={**m,'P':m['P'][use],'W':m['W'][use],'U':m['U'][use],'part':m['part'][use],'F':re_[m['F']]}
    key=np.round(m['P'],5);u,ix,inv=np.unique(np.c_[key,m['part']],axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    F=inv[m['F']];ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])
    return dict(P=m['P'][ix],W=m['W'][ix],part=m['part'][ix],F=F[ok],LU=m['U'][m['F']][ok])
def tobpy(name,P,F,W,LU):
    me=bpy.data.meshes.new(name);me.from_pydata(P.tolist(),[],F.tolist());uv=me.uv_layers.new(name='src');uv.data.foreach_set('uv',LU.reshape(-1).astype(np.float32))
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    for j in range(W.shape[1]):
        g=o.vertex_groups.new(name=str(j));nz=np.nonzero(W[:,j]>1e-4)[0]
        for i in nz: g.add([int(i)],float(W[i,j]),'REPLACE')
    return o
def frombpy(o,nj):
    dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);me=e.to_mesh(preserve_all_data_layers=True,depsgraph=dg);me.calc_loop_triangles()
    n=len(me.vertices);P=np.empty(n*3);me.vertices.foreach_get('co',P);W=np.zeros((n,nj))
    for v in me.vertices:
        for g in v.groups: W[v.index,g.group]=g.weight
    t=len(me.loop_triangles);F=np.empty(t*3,int);me.loop_triangles.foreach_get('vertices',F);L=np.empty(t*3,int);me.loop_triangles.foreach_get('loops',L)
    U=np.empty(len(me.loops)*2);me.uv_layers['src'].data.foreach_get('uv',U);U=U.reshape(-1,2)[L].reshape(-1,3,2);e.to_mesh_clear()
    return P.reshape(-1,3),F.reshape(-1,3),W/np.maximum(W.sum(1,keepdims=True),1e-9),U
def vnorm(P,F):
    f=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);n=np.zeros_like(P)
    for k in range(3): np.add.at(n,F[:,k],f)
    return nrm(n)
def unwrap(P,F,margin):
    me=bpy.data.meshes.new('uw');me.from_pydata(P.tolist(),[],F.tolist());o=bpy.data.objects.new('uw',me);bpy.context.scene.collection.objects.link(o)
    for x in bpy.context.selected_objects: x.select_set(False)
    bpy.context.view_layer.objects.active=o;o.select_set(True);me.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=np.radians(75),island_margin=margin,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=margin,rotate=True,shape_method='CONCAVE',scale=True);bpy.ops.object.mode_set(mode='OBJECT')
    U=np.empty(len(me.loops)*2);me.uv_layers[0].data.foreach_get('uv',U);return U.reshape(-1,3,2)

def forge(name,src,tex=2048,sub=1,size=lambda c:.03,style='shield',inflate={},bulge=[],mats=None,fibre=.0,depth=.55,parts_nosub=(),flip=r'spine|head|mouth|horn|neck|hips$|root|nose|stomach|chest|ribcage',belly=None,quality=82,post=None,ears=None,dropbones=None,scutes=True,wrinkle=.5,edit={},eyes=[],spikes=[],hip=1.,ao_len=.14,warp=None,drop=None,lift=0,upv=(0,1.,0)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    m=src if isinstance(src,dict) else glb.load(src if src.startswith('/') else A+src);names=m['names'];nj=len(names);B=m['bind'];J=B[:,:3,3];idx={n:i for i,n in enumerate(names)};par=np.array([idx.get(m['parent'][n],-1) for n in names])
    if drop: k=drop(m);m['F']=m['F'][~k[m['F']].any(1)]
    w=weld(m);log(name,'welded',len(w['P']),'tris',len(w['F']))
    P,W,F=w['P'].copy(),w['W'],w['F']
    P0=P.copy()
    # reshape: per-bone world-axis scales, inherited down the chain; rest rotations stay so every motion still fits
    if edit:
        own=np.ones((nj,3))
        for k,v in edit.items():
            for i,n in enumerate(names):
                if re.search(k,n): own[i]*=np.array(v)
        S=np.ones((nj,3));J2=J.copy();done=[False]*nj
        def go(i):
            if done[i]: return
            if par[i]>=0: go(par[i]);S[i]=S[par[i]]*own[i];J2[i]=J2[par[i]]+S[par[i]]*(J[i]-J[par[i]])
            else: S[i]=own[i]
            done[i]=True
        for i in range(nj): go(i)
        xf=lambda i,q:J2[i]+S[i]*(q-J[i])
        P=sum(W[:,i:i+1]*xf(i,P) for i in range(nj))
        dy=lift-P[:,1].min();P[:,1]+=dy
        for i in range(nj):
            if names[i]!='root': J2[i]+=np.array([0,dy,0])
        J=J2;B=B.copy();B[:,:3,3]=J;B[:,:3,:3]=[b/np.maximum(np.linalg.norm(b,axis=0),1e-9) for b in B[:,:3,:3]]
    # bone ends: main child or own direction
    kids=[[k for k in range(nj) if par[k]==i] for i in range(nj)];E=J.copy()
    for i in range(nj):
        y=B[i][:3,1]/max(np.linalg.norm(B[i][:3,1]),1e-9)
        if kids[i]:
            c=max(kids[i],key=lambda k:np.dot(nrm(J[k]-J[i]),y)*1.0);E[i]=J[c] if np.linalg.norm(J[c]-J[i])>.02 else J[i]+y*.1
        else: E[i]=J[i]+y*max(.04,np.linalg.norm(J[i]-J[par[i]])*.6 if par[i]>=0 else .1)
    ax=nrm(E-J);fl=np.array([-1. if re.search(flip,n) else 1. for n in names]);D=ax*fl[:,None]
    Nn=vnorm(P,F)
    for k,a in inflate.items():
        sel=np.array([1. if re.search(k,n) else 0 for n in names]);P=P+Nn*((W@sel)*a)[:,None]
    if warp: P=warp(P,W,dict(names=names,J=J,idx=idx,P0=P0))
    tr=cKDTree(P0)
    def follow(q):
        q=np.array(q,float);d,i=tr.query(q,k=6);k=1/(d+.01)**2;k/=k.sum();return q+((P[i]-P0[i])*k[:,None]).sum(0)
    eyes=[dict(e,p=[float(x) for x in follow(e['p'])]) for e in eyes];spikes=[dict(e,a=follow(e['a']),z=follow(e['z'])) for e in spikes]
    big=np.isin(w['part'],[np.unique(w['part'])[i] for i in parts_nosub]);fb=big[F[:,0]]
    objs=[]
    for flag in ([False,True] if big.any() else [False]):
        f=F[fb==flag];u,inv=np.unique(f,return_inverse=True);o=tobpy('m%d'%flag,P[u],inv.reshape(-1,3),W[u],w['LU'][fb==flag])
        if sub and not flag:
            bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.join_triangles(bm,faces=bm.faces,angle_face_threshold=.7,angle_shape_threshold=.9,cmp_uvs=True);bm.to_mesh(o.data);bm.free()
            md=o.modifiers.new('s','SUBSURF');md.levels=sub;md.render_levels=sub;md.uv_smooth='PRESERVE_BOUNDARIES'
        objs.append(frombpy(o,nj)+(flag,))
    # teeth, claws and horns: tapered, curved cones fixed to a bone
    for e in spikes:
        i=idx[e['b']] if not e.get('m') else None
        for side in ([1,-1] if e.get('mir',True) else [1]):
            nb=e['b'];
            if side<0 and re.search('_[lL]$',nb): nb=nb[:-1]+('r' if nb[-1]=='l' else 'R')
            for k in range(e.get('n',1)):
                t=k/max(e.get('n',1)-1,1);c=np.array(e['a'])*(1-t)+np.array(e['z'])*t;ln=e['len']*(np.interp(t,np.linspace(0,1,len(e['prof'])),e['prof']) if 'prof' in e else 1);r=e['r']*(ln/e['len'])**.6;d=nrm(np.array(e['d'],float));cv=np.array(e.get('curve',(0,0,0)),float)
                sg=7;rw=5;vs=[];
                a1=nrm(np.cross(d,[.3,.1,.9]));a2=np.cross(d,a1)
                for q in range(rw+1):
                    u=q/rw;rr=r*(1-u**1.6)+r*.02;cc=c+d*ln*u+cv*ln*u*u
                    for g_ in range(sg): an=g_/sg*2*np.pi;vs.append(cc+(a1*np.cos(an)+a2*np.sin(an))*rr)
                vs=np.array(vs)*np.array([side,1,1]);fs=[]
                for q in range(rw):
                    for g_ in range(sg):
                        a_=q*sg+g_;b_=q*sg+(g_+1)%sg;fs+= [[a_,b_,a_+sg],[b_,b_+sg,a_+sg]] if side>0 else [[b_,a_,a_+sg],[b_,a_+sg,b_+sg]]
                w_=np.zeros((len(vs),nj));w_[:,idx[nb]]=1;fs=np.array(fs);objs.append((vs,fs,w_,np.zeros((len(fs),3,2)),True))
    P=np.concatenate([o[0] for o in objs]);W=np.concatenate([o[2] for o in objs]);LU=np.concatenate([o[3] for o in objs]);F=np.concatenate([o[1]+sum(len(q[0]) for q in objs[:i]) for i,o in enumerate(objs)]);solid=np.concatenate([np.full(len(o[0]),o[4]) for o in objs])
    N=vnorm(P,F);log('subdivided',len(P),'tris',len(F))
    # ---- body fields
    flow=W@D;flow=nrm(flow-N*(flow*N).sum(1,keepdims=True))
    chain=[i for i,n in enumerate(names) if re.search(r'^(tail|hips$|spine|head$|neck|nose|head_tip|mouth_upper)',n)]
    order=[];tl=sorted([i for i in chain if names[i].startswith('tail')],key=lambda i:-np.linalg.norm(J[i]-J[idx.get('hips',idx.get('head'))]))
    sp=[i for i in chain if not names[i].startswith('tail')]
    pts=[J[i] for i in tl]+[J[i] for i in sp if names[i]!='hips' or True];pts=np.array(pts)
    # arclength parameter along spine curve, dense
    seg=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))];dn=np.linspace(0,seg[-1],400);cur=np.c_[tuple(np.interp(dn,seg,pts[:,k]) for k in range(3))]
    q,ci=cKDTree(cur).query(P);tt=dn[ci]/seg[-1];L=seg[-1]
    up=np.array(upv,float);tang=nrm(np.gradient(cur,axis=0));bk=nrm(up-tang*(tang@up)[:,None])[ci];rel=nrm(P-cur[ci]);dors=np.clip((N*bk).sum(1)*.7+(rel*bk).sum(1)*.5,-1,1)
    limb=W@np.array([1. if re.search(r'leg|foot|toe|ankle|hand|index|pinky|thumb|collar|arm|scapula|humerus',n) else 0 for n in names]);wing=W@np.array([1. if re.search('wing|shoulder_[lrLR]$',n) and not re.search('leg',n) else 0 for n in names]);head=W@np.array([1. if re.search('head|nose|mouth|horn|ear|jaw',n) else 0 for n in names]);foot=W@np.array([1. if re.search('foot|toe|hand|index|pinky|thumb|tip_',n) and not re.search('wing|ear|horn',n) else 0 for n in names])
    joint=1-(W**2).sum(1)
    # muscles
    dom=W.argmax(1);rp=P-J[dom];al=(rp*ax[dom]).sum(1);rad=rp-ax[dom]*al[:,None];ref=nrm(np.cross(ax[dom],np.array([.13,.2,.97])));ang=np.arctan2((rad*np.cross(ax[dom],ref)).sum(1),(rad*ref).sum(1));bl=np.linalg.norm(E-J,axis=1)[dom]
    dsp=np.zeros(len(P));R=np.linalg.norm(rad,axis=1)
    if fibre: dsp+=fibre*np.minimum(R,.35)*(np.abs(np.cos(ang*1.5+al/np.maximum(bl,.05)*1.1+N1(P*3)*.6))-.6)*(1-head)*(1-wing)*(1-foot)*(1-solid)
    for bn,t,off,r,a in bulge:
        for s in ('l','r','L','R','') :
            nm=bn.replace('$',s) if '$' in bn else bn
            if nm not in idx: continue
            i=idx[nm];c=J[i]+(E[i]-J[i])*t+np.array(off)*np.array([-1 if s in 'rR' and s else 1,1,1]);d=np.linalg.norm(P-c,axis=1)/r;dsp+=a*np.exp(-d*d*2)*(1-solid)
            if '$' not in bn: break
    # smooth displacement a little over the mesh
    ed=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];cnt=np.zeros(len(P));np.add.at(cnt,ed[:,0],1)
    for _ in range(3): s=np.zeros(len(P));np.add.at(s,ed[:,0],dsp[ed[:,1]]);dsp=.5*dsp+.5*s/np.maximum(cnt,1)
    P=P+N*dsp[:,None];N=vnorm(P,F)
    if post: P,N,F,W,LU,solid=post(locals())
    ctx=dict(P=P,N=N,W=W,names=names,limb=limb,wing=wing,head=head,foot=foot,t=tt,dors=dors,L=L,joint=joint,idx=idx,J=J)
    rs=np.asarray(size(ctx))*np.ones(len(P))
    # AO
    bv=BVHTree.FromPolygons(P.tolist(),F.tolist(),all_triangles=True);nd=28;u1=(np.arange(nd)+.5)/nd;ph=np.arange(nd)*2.39996;rz=np.sqrt(1-u1);rr=np.sqrt(u1);ao=np.zeros(len(P));t1=nrm(np.cross(N,np.where(np.abs(N[:,:1])<.9,np.array([[1.,0,0]]),np.array([[0,1.,0]]))));t2=np.cross(N,t1);mx=L*.14
    dirs=t1[:,None]*(rr*np.cos(ph))[None,:,None]+t2[:,None]*(rr*np.sin(ph))[None,:,None]+N[:,None]*rz[None,:,None]
    for i in range(len(P)):
        o=Vector(P[i]+N[i]*L*.0025);s=0.
        for d in dirs[i]:
            h=bv.ray_cast(o,Vector(d),mx)[3]
            s+=1. if h is None else (h/mx)**.7
        ao[i]=s/nd
    log('fields + AO')
    UV=unwrap(P,F,.0025);log('unwrapped')
    # ---- texels
    tid=np.full((tex,tex),-1,np.int32);b1=np.zeros((tex,tex),np.float32);b2=np.zeros((tex,tex),np.float32);S=UV*tex-.5
    lo=np.maximum(np.floor(S.min(1)).astype(int),0);hi=np.minimum(np.ceil(S.max(1)).astype(int),tex-1);d1=S[:,1]-S[:,0];d2=S[:,2]-S[:,0];det=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]
    for i in range(len(F)):
        if abs(det[i])<1e-9: continue
        x=np.arange(lo[i,0],hi[i,0]+1);y=np.arange(lo[i,1],hi[i,1]+1)
        if not len(x) or not len(y): continue
        X=x[None,:]-S[i,0,0];Y=y[:,None]-S[i,0,1];a=(X*d2[i,1]-Y*d2[i,0])/det[i];b=(Y*d1[i,0]-X*d1[i,1])/det[i];e=.75/np.sqrt(abs(det[i]))+.01;k=(a>-e)&(b>-e)&(a+b<1+e)
        sub_=tid[y[0]:y[-1]+1,x[0]:x[-1]+1];ins=(a>=0)&(b>=0)&(a+b<=1);k&=(sub_<0)|ins;sub_[k]=i;b1[y[0]:y[-1]+1,x[0]:x[-1]+1][k]=a[k];b2[y[0]:y[-1]+1,x[0]:x[-1]+1][k]=b[k]
    iy,ix=np.nonzero(tid>=0);ti=tid[iy,ix];ba=np.clip(b1[iy,ix],0,1);bb=np.clip(b2[iy,ix],0,1);bc=1-ba-bb;log('texels',len(ti),'%.2f used'%(len(ti)/tex**2))
    TF=F[ti];lp=lambda v:(v[TF[:,0]].T*bc+v[TF[:,1]].T*ba+v[TF[:,2]].T*bb).T
    e1=P[F[:,1]]-P[F[:,0]];e2=P[F[:,2]]-P[F[:,0]];dv1=UV[:,1]-UV[:,0];dv2=UV[:,2]-UV[:,0];dd=dv1[:,0]*dv2[:,1]-dv1[:,1]*dv2[:,0];dd=np.where(np.abs(dd)<1e-12,1e-12,dd);dPu=(e1*dv2[:,1:2]-e2*dv1[:,1:2])/dd[:,None];dPv=(e2*dv1[:,0:1]-e1*dv2[:,0:1])/dd[:,None]
    p=lp(P).astype(np.float32);n=nrm(lp(N)).astype(np.float32);Tu=dPu[ti];Tu=nrm(Tu-n*(Tu*n).sum(1,keepdims=True));Tv=dPv[ti];Tv=Tv-n*(Tv*n).sum(1,keepdims=True);Tv=nrm(Tv-Tu*(Tv*Tu).sum(1,keepdims=True));eps=float(np.median(np.linalg.norm(dPu,axis=1))/tex);log('texel size',round(eps,5),'len',round(L,2))
    lu=LU[ti];uo=lu[:,0]*bc[:,None]+lu[:,1]*ba[:,None]+lu[:,2]*bb[:,None]
    img=m['img'];h_,w_=img.shape[:2];oc=img[np.clip((uo[:,1]%1*h_).astype(int),0,h_-1),np.clip((uo[:,0]%1*w_).astype(int),0,w_-1)]
    a={k:lp(ctx[k]) for k in ('limb','wing','head','foot','t','dors','joint')};a.update(p=p,n=n,oc=oc,solid=lp(solid.astype(float)),W=lambda pat:lp(W@np.array([1. if re.search(pat,x) else 0 for x in names])),L=L)
    bone,flesh,memb=mats(a) if mats else (np.zeros(len(p)),)*3
    sl=a['solid']>.5;bone=np.where(sl,1,bone);flesh=np.where(sl,0,flesh);memb=np.where(sl,0,memb);bel=(sm(-.25,-.6,a['dors'])*(1-a['limb'])*(1-a['wing'])*(1-sm(.55,.8,a['head']))) if scutes else np.zeros(len(p))
    # ---- seeds
    ar=np.linalg.norm(np.cross(e1,e2),axis=1)/2;rf=rs[F].mean(1);dens=ar/(rf*1.1)**2;M=int(dens.sum()*9);M=min(M,900000);fi=rng.choice(len(F),M,p=dens/dens.sum());r1=np.sqrt(rng.random(M));r2=rng.random(M);c0,c1,c2=1-r1,r1*(1-r2),r1*r2
    lv=lambda v:(v[F[fi,0]].T*c0+v[F[fi,1]].T*c1+v[F[fi,2]].T*c2).T
    sp_,sr,sn,sf=lv(P),lv(rs),nrm(lv(N)),lv(flow);alive=np.ones(M,bool);acc=np.zeros(M,bool);pr=rng.random(M)
    tree=cKDTree(np.c_[sp_/sr[:,None]*1.0]) # size-normalised space (locally uniform)
    prs=tree.query_pairs(1.05,output_type='ndarray');dist=np.linalg.norm(sp_[prs[:,0]]-sp_[prs[:,1]],axis=1);k=(dist<1.05*np.minimum(sr[prs[:,0]],sr[prs[:,1]]))&((sn[prs[:,0]]*sn[prs[:,1]]).sum(1)>0);prs=prs[k]
    for _ in range(12):
        if not len(prs): break
        k=alive[prs[:,0]]&alive[prs[:,1]];prs=prs[k];best=np.full(M,-1.);np.maximum.at(best,prs[:,0],pr[prs[:,1]]);np.maximum.at(best,prs[:,1],pr[prs[:,0]]);win=alive&(pr>best);acc|=win;alive&=~win;kill=np.zeros(M,bool);kill[prs[win[prs[:,0]],1]]=True;kill[prs[win[prs[:,1]],0]]=True;alive&=~kill
    acc|=alive;sp_,sr,sn,sf=sp_[acc],sr[acc],sn[acc],sf[acc];ns=len(sp_);log('scales',ns)
    jit={'shield':.12,'pebble':.4,'fur':.42,'feather':.16}[style];sf=nrm(sf-sn*(sf*sn).sum(1,keepdims=True));ss=np.cross(sn,sf);an=rng.normal(0,jit,ns)+(fbm(sp_*4/L*3)*.6 if style=='fur' else 0);sf,ss=sf*np.cos(an)[:,None]+ss*np.sin(an)[:,None],ss*np.cos(an)[:,None]-sf*np.sin(an)[:,None]
    sj=rng.random(ns);K=9 if style!='fur' else 14;tree=cKDTree(sp_)
    f32=lambda *v:[x.astype(np.float32) for x in v];sp_,sr,sn,sf,ss,sj=f32(sp_,sr,sn,sf,ss,sj)
    nt=len(p);HH=np.zeros((3,nt),np.float32);rid=np.zeros(nt,np.float32);cav=np.zeros(nt,np.float32);mr=lp(rs).astype(np.float32);nearj=lp(joint).astype(np.float32);cs=250000
    t_n=(cur[None]*0,) ;tl_=a['t']*L
    def H(q,ii,nn,want=False):
        d=q[:,None]-sp_[ii];r=sr[ii];A_=(d*sf[ii]).sum(2)/r;B_=(d*ss[ii]).sum(2)/r;C=(d*sn[ii]).sum(2)/r;bad=((sn[ii]*nn[:,None]).sum(2)<.15)|(np.abs(C)>1.6)
        if style=='pebble':
            dd=np.sqrt((A_*.92)**2+(B_*1.05)**2);dd=np.where(bad,9,dd);o=np.partition(dd,1,1);f1,f2=o[:,0],o[:,1];g=np.clip((f2-f1)*1.5,0,1);h=np.sqrt(np.clip(g*(2-g),0,1))*(.85+.3*np.take_along_axis(sj[ii],dd.argmin(1)[:,None],1)[:,0]);k=dd.argmin(1)
        else:
            Lt,wb,pw={'shield':(1.35,.98,2.),'fur':(3.1,.75,1.25),'feather':(2.1,1.02,1.8)}[style];af=np.clip((A_+.1)/Lt,0,2);wd=wb*np.clip(1-af**pw,0,1)**(1/pw if pw>1.3 else .8);mg=1-np.abs(B_)/np.maximum(wd,1e-3);ok=(mg>0)&(A_>-1.5)&(af<1)&~bad
            e_=1-np.exp(-np.clip(mg,0,1)*{'shield':7,'fur':4,'feather':9}[style]*1.);tip=1-np.exp(-(1-af)*6)
            h=.32*(A_+1.5)/(1+Lt)*1.6+.3*(1-np.minimum(B_*B_,1))+.12*sj[ii]
            if style=='shield': h=h+.14*np.exp(-np.abs(B_)*7)
            if style=='fur': h=h+.11*np.sin(B_*19+sj[ii]*20+A_*1.5)+.06*np.sin(B_*41+sj[ii]*50)
            if style=='feather': h=h+.16*np.exp(-np.abs(B_)*14)+.05*np.sin((np.abs(B_)*1.-A_*.55)*34)
            h=np.where(ok,h*(.35+.65*e_)*(.4+.6*tip),-1);k=h.argmax(1);h=np.maximum(np.take_along_axis(h,k[:,None],1)[:,0],0)
        return (h,np.take_along_axis(ii,k[:,None],1)[:,0]) if want else h
    ap=nrm(np.gradient(cur,axis=0))
    for s in range(0,nt,cs):
        z=slice(s,s+cs);q=p[z];_,ii=tree.query(q,k=K,workers=-1);sk=(1-np.maximum.reduce([bone[z],flesh[z],memb[z]])).astype(np.float32);bz=bel[z].astype(np.float32)
        def full(o,want=False):
            x=q+o if o is not None else q;r=H(x,ii,n[z],want);h=r[0] if want else r;h=h*mr[z]*depth*sk*(1-bz)
            if bz.max()>0:
                tq=tl_[z]+(((o if o is not None else np.zeros(3,np.float32))*ap[np.clip((a['t'][z]*399).astype(int),0,399)]).sum(1) if o is not None else 0);pe=mr[z].mean()*2.6;fr=(tq/pe+N1(x*2.)*.12)%1;h=h+bz*sk*mr[z]*.85*(sm(0,.12,fr)*(1-.55*fr))
            h=h+wrinkle*.012*L/5*(ridg(x*np.array([9,9,9])*5/L,3)*(nearj[z]*1.6*(1-bz)+.15))*sk
            h=h+memb[z]*L*.0016*ridg(x*30/L+N3(x*12/L)[:,None]*.8,3)+flesh[z]*L*.0012*fbm(x*90/L,2)+bone[z]*L*.0012*ridg(x*np.array([90,14,90])/L,2)
            return (h,r) if want else h
        h0,r0=full(None,True);HH[0,z]=h0;HH[1,z]=full(Tu[z].astype(np.float32)*eps);HH[2,z]=full(Tv[z].astype(np.float32)*eps);rid[z]=sj[r0[1]];cav[z]=r0[0]
    log('relief')
    gx=(HH[1]-HH[0])/eps;gy=(HH[2]-HH[0])/eps;nm=nrm(np.c_[-gx,-gy,np.ones(nt)])
    skin=1-np.maximum.reduce([bone,flesh,memb]);cv=np.clip(cav,0,1);tone=np.clip(.35+.42*cv+.25*(rid-.5)*skin+.16*fbm(p*14/L,3),0,1);tone=np.where(skin<.5,np.clip(.62+.3*fbm(p*40/L,3)-.25*memb*np.clip(ridg(p*30/L,2),0,1),0,1),tone)
    im=np.zeros((tex,tex,3),np.float32);im[iy,ix]=np.c_[nm[:,0]*.5+.5,nm[:,1]*.5+.5,tone];mk=np.zeros((tex,tex,3),np.float32);mk[iy,ix]=np.c_[bone,flesh,memb]
    dst,fill=ndimage.distance_transform_edt(tid<0,return_indices=True);im=im[tuple(fill)];mk=mk[tuple(fill)];far=dst>10;im[far]=(.5,.5,.5);mk[far]=0
    im8=(np.clip(im[::-1],0,1)*255+.5).astype(np.uint8);Image.fromarray(im8).save(OUT+name+'_n.jpg',quality=quality,subsampling=0,optimize=True);ms=Image.fromarray((mk[::-1]*255).astype(np.uint8)).resize((512,512),Image.BOX);ms.save(OUT+name+'_m.webp',quality=70,method=6)
    # ---- compact mesh: split at uv seams
    key=np.c_[F.reshape(-1),np.round(UV.reshape(-1,2)*tex*4).astype(int)];u,ui,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);vi=F.reshape(-1)[ui];UU=UV.reshape(-1,2)[ui];I=inv.reshape(-1,3)
    top=np.argsort(-W,1)[:,:4];tw=np.take_along_axis(W,top,1);tw/=tw.sum(1,keepdims=True)
    np.savez_compressed(OUT+name+'.npz',P=P[vi].astype(np.float32),N=N[vi].astype(np.float32),U=UU.astype(np.float32),I=I.astype(np.uint32),J=top[vi].astype(np.uint8),Wt=tw[vi].astype(np.float32),C=np.c_[tt,dors*.5+.5,ao,np.maximum(head,0)][vi].astype(np.float32),names=np.array(names),par=par,B=B,L=L,cur=cur,fl=flow[vi].astype(np.float32),eyes=json.dumps(eyes),hip=hip)
    import os;log('saved verts',len(vi),'tris',len(I),'kb',os.path.getsize(OUT+name+'_n.jpg')//1024,os.path.getsize(OUT+name+'_m.webp')//1024);return locals()
