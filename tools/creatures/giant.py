import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import json,re,pickle
from forge import *
R0=(__import__('os').environ.get('WORK','work')+'/');MH=R0+'src/mh/makehuman/data/'
V=[];F=[];G=[];g=''
for l in open(MH+'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f': F.append([int(x.split('/')[0])-1 for x in p[1:]]);G.append(g)
V=np.array(V)
def tgt(n,w):
    for l in open(MH+'targets/macrodetails/'+n+'.target'):
        if l[0]=='#' or not l.strip(): continue
        p=l.split();V[int(p[0])]+=w*np.array([float(x) for x in p[1:4]])
tgt('african-male-young',.5);tgt('caucasian-male-young',.5);tgt('universal-male-young-maxmuscle-averageweight',.62);tgt('universal-male-young-maxmuscle-maxweight',.5)
sk=json.load(open(MH+'rigs/default.mhskel'));WT=json.load(open(MH+'rigs/default_weights.mhw'))['weights'];jp=lambda n:V[sk['joints'][n]].mean(0);hd=lambda b:jp(sk['bones'][b]['head'])
body=sorted({i for f,q in zip(F,G) if q=='body' for i in f});lo=V[body,1].min();sc=1.82/(V[body,1].max()-lo);V=(V-[0,lo,0])*sc
J=dict(hips=(hd('upperleg01.L')+hd('upperleg01.R'))/2,spine_1=hd('spine04'),spine_2=hd('spine02'),neck=hd('neck01'),head=hd('head'),mouth=hd('jaw'));par=dict(spine_1='hips',spine_2='spine_1',neck='spine_2',head='neck',mouth='head')
for s,t in(('l','L'),('r','R')):
    J.update({'clavicle_'+s:hd('clavicle.'+t),'arm_upper_'+s:hd('upperarm01.'+t),'arm_lower_'+s:hd('lowerarm01.'+t),'hand_'+s:hd('wrist.'+t),'index_1_'+s:hd('finger3-1.'+t),'index_2_'+s:hd('finger3-2.'+t),'thumb_2_'+s:hd('finger1-2.'+t),'leg_upper_'+s:hd('upperleg01.'+t),'leg_lower_'+s:hd('lowerleg01.'+t),'leg_foot_'+s:hd('foot.'+t),'leg_toe_'+s:hd('toe3-1.'+t)})
    for a,b in(('clavicle','spine_2'),('arm_upper','clavicle_'),('arm_lower','arm_upper_'),('hand','arm_lower_'),('index_1','hand_'),('index_2','index_1_'),('thumb_2','hand_'),('leg_upper','hips'),('leg_lower','leg_upper_'),('leg_foot','leg_lower_'),('leg_toe','leg_foot_')): par[a+'_'+s]=b+(s if b[-1]=='_' else '')
names=list(J)
def mp(b):
    s='_'+b[-1].lower() if b[-2:] in('.L','.R') else '';n=b[:-2] if s else b
    for k,v in [('finger[2-5]-1','index_1'),('finger[2-5]-[23]','index_2'),('finger1-[23]','thumb_2'),('finger1-1|metacarpal|wrist','hand'),('lowerarm','arm_lower'),('upperarm','arm_upper'),('shoulder|clavicle','clavicle'),('upperleg','leg_upper'),('lowerleg','leg_lower'),('foot','leg_foot'),('toe','leg_toe')]:
        if re.match(k,n): return v+s
    if n in('root','spine05') or n.startswith('pelvis'): return 'hips'
    if n in('spine03','spine04'): return 'spine_1'
    if n in('spine01','spine02') or n.startswith('breast'): return 'spine_2'
    if n.startswith('neck'): return 'neck'
    if n in('jaw',) or n.startswith('tongue') or n in('oris04','oris06','oris07','oris02','oris01','oris03'): return 'mouth'
    return 'head'
w=np.zeros((len(V),len(names)));lip=np.zeros(len(V))
for b,l in WT.items():
    k=names.index(mp(b))
    for i,x in l:
        w[i,k]+=x
        if b.startswith('oris'): lip[i]+=x
w/=np.maximum(w.sum(1,keepdims=True),1e-6);mc=np.median(V[lip>.55],0)
print('mouth',mc,'jaw',J['mouth'],[b for b in WT if 'oris' in b][:12],'head',J['head'])
def rot(a,b): a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;return np.array([*v,1+c])/np.linalg.norm([*v,1+c])
I4=np.array([0,0,0,1.]);Q={n:I4 for n in names};dn=np.array([0,-1,0.])
for s in 'lr':
    Q['arm_upper_'+s]=rot(J['arm_lower_'+s]-J['arm_upper_'+s],dn);Q['arm_lower_'+s]=rot(J['hand_'+s]-J['arm_lower_'+s],dn);h=rot(J['index_1_'+s]-J['hand_'+s],dn)
    for x in('hand_','index_1_','index_2_','thumb_2_'): Q[x+s]=h
    Q['leg_upper_'+s]=rot(J['leg_lower_'+s]-J['leg_upper_'+s],dn);Q['leg_lower_'+s]=rot(J['leg_foot_'+s]-J['leg_lower_'+s],dn)
B=np.stack([np.eye(4)]*len(names))
for i,n in enumerate(names): B[i,:3,:3]=glb.qm(Q[n]).T;B[i,:3,3]=J[n]
# motions: world-space deltas from the library's rest pose, re-expressed on this body
def mul(a,b):
    ax,ay,az,aw=np.moveaxis(a,-1,0);bx,by,bz,bw=np.moveaxis(b,-1,0);return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
inv=lambda q:q*np.array([-1,-1,-1,1])
def rv(q,v): return mul(mul(q,np.concatenate([v,np.zeros(v.shape[:-1]+(1,))],-1)),inv(q))[...,:3]
O=R0+'anim/human/';src=dict(hips='pelvis',spine_1='spine_01',spine_2='spine_03',neck='neck_01',head='head',mouth='head')
for s in 'lr': src.update({'clavicle_'+s:'clavicle_'+s,'arm_upper_'+s:'upperarm_'+s,'arm_lower_'+s:'lowerarm_'+s,'hand_'+s:'hand_'+s,'index_1_'+s:'middle_01_'+s,'index_2_'+s:'middle_02_'+s,'thumb_2_'+s:'thumb_02_'+s,'leg_upper_'+s:'thigh_'+s,'leg_lower_'+s:'calf_'+s,'leg_foot_'+s:'foot_'+s,'leg_toe_'+s:'ball_'+s})
def read(f,fps=20):
    g=glb.G(O+f+'.glb');nd=g.j['nodes'];pr={c:i for i,n in enumerate(nd) for c in n.get('children',[])};ix={n.get('name'):i for i,n in enumerate(nd)};a=g.j['animations'][0];dur=max(g.acc(a['samplers'][c['sampler']]['input'])[-1,0] for c in a['channels']);nf=max(2,int(round(dur*fps))+1);t=np.linspace(0,dur,nf);RT={};TT={}
    for c in a['channels']:
        s=a['samplers'][c['sampler']];x=g.acc(s['input'])[:,0].astype(float);v=g.acc(s['output']).astype(float).copy();i=c['target']['node'];p=c['target']['path']
        if p=='scale': continue
        if p=='rotation':
            for q in range(1,len(v)):
                if v[q]@v[q-1]<0: v[q]*=-1
        o=np.stack([np.interp(t,x,v[:,q]) for q in range(v.shape[1])],1)
        if p=='rotation': RT[i]=o/np.linalg.norm(o,axis=1,keepdims=True)
        else: TT[i]=o
    mem={}
    def world(i):
        if i in mem: return mem[i]
        q=np.broadcast_to(RT.get(i,np.array(nd[i].get('rotation',[0,0,0,1.]))),(nf,4));p=np.broadcast_to(TT.get(i,np.array(nd[i].get('translation',[0,0,0.]))),(nf,3))
        if i in pr: Q0,T0=world(pr[i]);q,p=mul(Q0,q),T0+rv(Q0,p)
        mem[i]=(q,p);return mem[i]
    return dur,nf,{k:world(ix[v]) for k,v in src.items()}
_,_,rs=read('rest-pose');rest={k:(q[0],p[0]) for k,(q,p) in rs.items()};A_={n:I4 for n in names}
for s in 'lr':
    d=lambda a,b:rest[b+s][1]-rest[a+s][1];A_['arm_upper_'+s]=rot(dn,d('arm_upper_','arm_lower_'));A_['arm_lower_'+s]=rot(dn,d('arm_lower_','hand_'));h=rot(dn,d('hand_','index_1_'))
    for x in('hand_','index_1_','index_2_','thumb_2_'): A_[x+s]=h
    A_['leg_upper_'+s]=rot(dn,d('leg_upper_','leg_lower_'));A_['leg_lower_'+s]=rot(dn,d('leg_lower_','leg_foot_'))
ratio=J['hips'][1]/rest['leg_upper_l'][1][1];C={}
for k,f in dict(walk='walk-large',crouch='zombie-idle',idle='fighting-idle',run='jog',pound='attack-ground-pound',slam='two-handed-overhead-slam',hook='melee-hook',throw='overhandthrow',kick='kick-front',roar='zombie-yell',burst='power-burst',hit='hit-chest',knock='hit-knockback',death='death-a',death2='death-b').items():
    dur,nf,Wd=read(f);M={}
    for j in names: M[j]=mul(mul(Wd[j][0],np.broadcast_to(inv(rest[j][0]),(nf,4))),np.broadcast_to(A_[j],(nf,4)))
    hp=(Wd['hips'][1]-rest['hips'][1])*ratio;R={}
    for j in names:
        q=mul(inv(M[par[j]]),M[j]) if j in par else M[j]
        for i in range(1,nf):
            if q[i]@q[i-1]<0: q[i]*=-1
        z=np.zeros((nf,3));R[j]=(q,hp if j=='hips' else z,z+1)
    C[k]=(dur,R);print(k,round(dur,2),'hip y',hp[:,1].min().round(2),hp[:,1].max().round(2),'z',np.ptp(hp[:,2]).round(2))
C['rest-pose']=(1.,{j:(np.tile(I4,(2,1)),np.zeros((2,3)),np.ones((2,3))) for j in names});pickle.dump(C,open(OUT+'human_clips.pkl','wb'))
if len(sys.argv)>1 and sys.argv[1]=='clips': sys.exit()
# body mesh + hide kilt; colour index in U selects the material
bf=[f for f,q in zip(F,G) if q=='body'];T=np.array([[f[0],f[1],f[2]] for f in bf]+[[f[0],f[2],f[3]] for f in bf if len(f)>3]);P=V.copy();U=np.full((len(P),2),.1)
inner=(lip>.2)&(V[:,2]<mc[2]-.012)&(np.abs(V[:,1]-mc[1])<.03);U[inner]=[.6,.1]
wy=J['spine_1'][1]+.0;arm=w[:,[i for i,n in enumerate(names) if re.search('arm|hand|index|thumb',n)]].sum(1);sl=np.intersect1d(np.where((np.abs(V[:,1]-wy)<.03)&(arm<.2))[0],body);cx=np.abs(V[sl,0]).max();z0,z1=V[sl,2].min(),V[sl,2].max();zc=(z0+z1)/2;rz=(z1-z0)/2;KP=[];KT=[];KW=[];KU=[];sg=56;rows=13
for j in range(rows):
    t=j/(rows-1)
    for i in range(sg):
        a=i/sg*2*np.pi;sn,cs=np.sin(a),np.cos(a);rag=.06*np.sin(a*9+1)+.04*np.sin(a*17);L=(.40+rag*1.2)*t;fl=.02+.07*t**.8+.022*np.sin(a*11)*t+(.018 if j<2 else 0)*(1-j*.5)
        KP.append([sn*(cx+fl*1.05),wy+.03-L,zc+cs*(rz+fl*1.1)]);x=np.zeros(len(names));k=np.clip(t*.75,0,1);sd=np.clip(.5+sn*2.2,0,1);x[0]=1-k;x[names.index('leg_upper_l')]=k*sd;x[names.index('leg_upper_r')]=k*(1-sd);KW.append(x);KU.append([.35,.1])
for j in range(rows-1):
    for i in range(sg): a=j*sg+i;b=j*sg+(i+1)%sg;KT+=[[a,a+sg,b],[b,a+sg,b+sg]]
o=len(P);P=np.r_[P,KP];w=np.r_[w,KW];U=np.r_[U,KU];T=np.r_[T,np.array(KT)+o];img=np.zeros((1,4,3));img[0,1]=[1,0,0];img[0,2]=[0,0,1]
eye=lambda q:V[[i for f,g_ in zip(F,G) if g_==q for i in f]];eL=eye('helper-l-eye');er=np.ptp(eL[:,1])/2;eL=eL.mean(0)
m=dict(P=P,F=T,U=U,W=w,part=np.zeros(len(P),int),col=np.ones((len(P),3)),names=names,bind=B,parent={n:par.get(n) for n in names},img=img)
def warp(P,W,c):
    # ogre face: heavy brow, broad jaw, flat nose, long pointed ears; thick traps and hands
    P=P.copy();Q=c['P0'];n=c['names'];hdw=W[:,n.index('head')]+W[:,n.index('mouth')];jw=W[:,n.index('mouth')];x,y,z=Q.T;ey,ez,ex=eL[1],eL[2],eL[0]
    gs=lambda cx_,cy,cz,sx,sy,sz:np.exp(-((np.abs(x)-cx_)/sx)**2-((y-cy)/sy)**2-((z-cz)/sz)**2)*hdw
    b=gs(ex,ey+.028,ez+.02,.045,.014,.03)+.7*gs(0,ey+.026,ez+.03,.03,.014,.03);P[:,2]+=b*.028;P[:,1]-=b*.008
    j=gs(.045,mc[1]-.045,J['mouth'][2]+.04,.04,.04,.07);P[:,0]+=np.sign(x)*j*.034;c_=gs(0,mc[1]-.05,mc[2]-.01,.05,.028,.05);P[:,2]+=c_*.034;P[:,1]-=c_*.012
    ns=gs(0,mc[1]+.045,mc[2]+.02,.03,.022,.03);P[:,2]-=ns*.008;P[:,0]*=1+ns*.45
    ear=hdw*(np.abs(x)>.079)*(np.abs(y-ey)<.055)*np.clip((np.abs(x)-.077)/.012,0,1);P[:,0]+=np.sign(x)*ear*np.clip(y-ey+.03,0,1)*.9;P[:,1]+=ear*np.clip(y-ey+.02,0,1)*.9
    return P
def mats(a):
    r,g_,b=a['oc'].T;return np.zeros(len(r)),(b>.5).astype(float),(r>.5).astype(float)
def nails(): 
    o=[]
    return o
T_=[dict(b='head',a=(.006,mc[1]+.006,mc[2]-.010),z=(.026,mc[1]+.007,mc[2]-.03),n=4,d=(0,-1,0),len=.013,r=.0055),dict(b='mouth',a=(.006,mc[1]-.006,mc[2]-.012),z=(.024,mc[1]-.005,mc[2]-.03),n=3,d=(0,1,0),len=.012,r=.005),dict(b='mouth',a=(.028,mc[1]-.007,mc[2]-.018),z=(.028,mc[1]-.007,mc[2]-.018),d=(.25,1,.35),len=.055,r=.0085,curve=(-.1,.1,-.25))]
kw=dict(style='pebble',parts_nosub=(),sub=0,mats=mats,fibre=.05,depth=.34,wrinkle=1.0,scutes=False,upv=(0,0,-1),flip='^(spine|head|mouth|neck|hips$)',warp=warp,hip=.92,quality=80,size=lambda c:np.clip(.0125-.006*c['head']-.004*c['foot'],.0052,.016),
  edit={'^hips$':(1.12,.95,1.12),'^spine_2$':(1.2,1.06,1.16),'^neck$':(1.05,.8,1.02),'^head$':(.92,1.18,.95),'^clavicle':(1.02,1,1),'^arm_upper':(1.1,1.12,1.2),'^arm_lower':(1.12,1.1,1.1),'^hand':(1.16,1.16,1.2),'^leg_upper':(1.12,.9,1.12),'^leg_foot':(1.2,1.1,1.15)},
  bulge=[('neck',.1,(0,-.02,-.07),.13,.03),('arm_upper_$',.12,(.02,.03,0),.11,.022),('arm_lower_$',.25,(0,0,0),.09,.014),('spine_2',.55,(0,.02,-.12),.2,.03)],eyes=[dict(b='head',p=[float(q) for q in eL],r=float(er)*1.02,y=.06,x=0)],spikes=T_)
if __name__=='__main__': forge('giant',m,tex=int(sys.argv[1]) if len(sys.argv)>1 else 1024,**kw)
