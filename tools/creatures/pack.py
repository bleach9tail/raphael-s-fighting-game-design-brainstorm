import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import numpy as np,json,struct,gzip,os,re
from clips import clips as clips0
import pickle
def clips(rig,names,fps=20):
    if rig=='human': return pickle.load(open((__import__('os').environ.get('WORK','work')+'/')+'human_clips.pkl','rb'))
    return clips0(rig,names,fps)
import glb
OUT=(__import__('os').environ.get('WORK','work')+'/');DST=(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../elemental-fists/assets/')
def m2q(m):
    from scipy.spatial.transform import Rotation as R
    u,_,v=np.linalg.svd(m);return R.from_matrix(u@v).as_quat()
def pack(name,rig,want,strike={},eyes=None,fps=20):
    z=np.load(OUT+name+'.npz',allow_pickle=False);names=[str(x) for x in z['names']];eyes=json.loads(str(z['eyes'])) if eyes is None else eyes;hs=float(z['hip']);par=z['par'];B=z['B'];nj=len(names)
    loc=[];
    for i in range(nj):
        L=B[i] if par[i]<0 else np.linalg.inv(B[par[i]])@B[i];loc.append([*[round(float(x),5) for x in L[:3,3]],*[round(float(x),5) for x in m2q(L[:3,:3])]])
    C=clips(rig,names,fps);C={k:v for k,v in C.items() if k in want}
    mover='head' if rig=='snake' else 'hips';mi=names.index(mover);rest=np.array(loc[mi][:3])
    r0=clips(rig,[mover],fps)['rest-pose'][1][mover][1][0]
    def fk(R,f):
        W=[None]*nj
        def w(i):
            if W[i] is None:
                q=R[names[i]][0][f] if names[i] in R else loc[i][3:];t=loc[i][:3] if i!=mi else rest+(R[mover][1][f]-r0)*hs;M=glb.trs(t,q,[1,1,1]);W[i]=M if par[i]<0 else w(par[i])@M
            return W[i]
        return [w(i) for i in range(nj)]
    from plant import plant
    VG={}
    for k in('walk','trot','run'):
        if k in C and rig!='bird':
            d,R=C[k];d,R,v=plant(rig,d,R,names,par,loc,mi,rest,r0,hs,B,gait=k)
            if v:C[k]=(d,R);VG[k]=v
    an=[];meta={};off=0;active=sorted({j for d,R in C.values() for j,(q,_,_) in R.items() if np.abs(q-q[:1]).max()>.002 or np.abs(np.abs((q[0]*np.array(loc[names.index(j)][3:])).sum())-1)>1e-5},key=names.index)
    for k,(d,R) in C.items():
        n=len(next(iter(R.values()))[0]);A=np.stack([R[j][0] for j in active],1);A[A[:,:,3]<0]*=-1;h=(R[mover][1]-r0)*hs
        meta[k]=dict(o=off,n=n,d=round(float(d),3));
        if k in strike:
            bn,axis=strike[k];ys=np.array([fk(R,f)[names.index(bn)][:3,3] for f in range(n)]);a='xyz'.index(axis[-1]);v=ys[:,a]*(-1 if axis[0]=='-' else 1);lo=int(n*.15);meta[k]['hit']=round((lo+int(v[lo:].argmax()))/(n-1)*float(d),3)
        ft=[i for i,x in enumerate(names) if re.search('foot|leg_[a-d]_tip',x)]
        if k in('walk','run','trot') and ft:
            Y=np.array([[w[i][:3,3] for i in ft] for w in (fk(R,f) for f in range(n))]);dtt=d/(n-1);vz=-np.diff(Y[:,:,2],axis=0)/dtt;ym=(Y[1:,:,1]+Y[:-1,:,1])/2;rg=np.ptp(ym,axis=0)+1e-6;lowm=(ym-ym.min(0))/rg<.3;meta[k]['v']=round(float(np.median(vz[lowm&(vz>0)])) if (lowm&(vz>0)).any() else 1.,3)
        if k in VG:meta[k]['v']=round(VG[k],3)
        q=np.clip(np.round(A*32767),-32767,32767).astype(np.int16).reshape(n,-1);hh=np.clip(np.round(h*8192),-32767,32767).astype(np.int16);an.append(np.c_[q,hh].reshape(-1));off+=an[-1].size
    P=z['P'];lo=P.min(0);hi=P.max(0);sc=(hi-lo).max()/65535;nv=len(P);W=np.round(z['Wt']*255).astype(int);W[:,0]+=255-W.sum(1)
    tri=z['I'].astype(np.uint16 if nv<65536 else np.uint32)
    head=dict(v=nv,i=tri.size,lo=[float(x) for x in lo],sc=float(sc),names=names,par=[int(x) for x in par],loc=loc,active=[names.index(j) for j in active],mover=mi,clips=meta,L=float(z['L']),H=float(hi[1]),box=[[round(float(x),3) for x in lo],[round(float(x),3) for x in hi]],eyes=eyes,cur=[[round(float(x),3) for x in p] for p in z['cur'][::10]])
    # delta-coded where it helps gzip
    blk=[np.round((P-lo)/sc).astype(np.uint16).T.tobytes(),np.round(z['N']*127).astype(np.int8).T.tobytes(),np.clip(np.round(z['U']*65535),0,65535).astype(np.uint16).T.tobytes(),z['J'].astype(np.uint8).T.tobytes(),W.astype(np.uint8).T.tobytes(),np.clip(np.round(z['C']*255),0,255).astype(np.uint8).T.tobytes(),np.round(z['fl']*127).astype(np.int8).T.tobytes(),tri.tobytes(),np.concatenate(an).astype(np.int16).tobytes() if an else b'']
    js=json.dumps(head,separators=(',',':')).encode();js+=b' '*((-len(js)-4)%4);raw=struct.pack('<I',len(js))+js
    for b in blk: raw+=b+b'\0'*((-len(b))%4)
    open(DST+'b_'+name+'.bin','wb').write(gzip.compress(raw,9,mtime=0));import shutil
    for e in ('_n.jpg','_m.webp'): shutil.copy(OUT+name+e,DST+'b_'+name+e)
    print(name,'v',nv,'tri',tri.size//3,'raw',len(raw)//1024,'gz',os.path.getsize(DST+'b_'+name+'.bin')//1024,'KB tex',[os.path.getsize(DST+'b_'+name+e)//1024 for e in ('_n.jpg','_m.webp')],{k:(v.get('hit'),v.get('v')) for k,v in meta.items() if 'hit' in v or 'v' in v},'active',len(active))
J=dict(
 rex=('kaiju',['walk','idle','attack','tail-attack','roar','hit','death'],{'attack':('hand_r','+z'),'tail-attack':('tail_tip','+z'),'roar':('head','+z')}),
 dragon=('dragon',['walk','idle','attack','roar','fire-breath','hurt','death','take-off','land','fly-flap','fly-glide'],{'attack':('head','+z')}),
 wolf=('fox',['walk','idle','idle-alert','run','trot','bite','howl','bark','sneak','jump','shake-off','death','sit','sleep'],{'bite':('head','+z'),'jump':('hips','-y')}),
 horse=('horse',['walk','idle','run','trot','headbut','rear','kick','death'],{'headbut':('head','-y'),'rear':('head','+y'),'kick':('back_leg_foot_l','-z')}),
 eagle=('bird',['walk','idle','flap','glide','take-off','land','death'],{}),
 snake=('snake',['idle','bite','coiled','dance','sidewinding','hit','death'],{'bite':('head_tip','+z')}),
 spider=('spider',['walk','idle','attack','bite','threat-display','jump','hit','death'],{'attack':('leg_a_tip_l','+z'),'bite':('head','+z'),'jump':('hips','+y')}))
J['giant']=('human',['walk','idle','crouch','run','pound','slam','hook','throw','kick','roar','burst','hit','knock','death','death2'],{'pound':('hand_l','-y'),'slam':('hand_l','-y'),'hook':('hand_r','+z'),'throw':('hand_r','+z'),'kick':('leg_foot_r','+z'),'burst':('hand_l','+y')})
J['lion']=J['bear']=J['wolf'];J['bull']=J['horse']
if __name__=='__main__':
    for n in sys.argv[1:]: pack(n,J[n][0],J[n][1],strike=J[n][2])
