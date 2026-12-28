# Makes natural body moves: a few key poses in, the motion model (NVIDIA MotionBricks) fills in what happens between them.
import sys,numpy as np
import mbrun as mb,moves as mv
from moves import eul
M=mv.Moves();NM=mb.NM;IX=M.names.index;AN,TO=.062,.011
FOOT=[NM.index(n) for n in('LeftFoot','RightFoot','LeftToeBase','RightToeBase')]
KN=[NM.index('LeftShin'),NM.index('RightShin')]
def frame(name,t=0.):  # one picture of a clip we already have
    L,h=M.get(name);i=int(round(t*30))%len(L);return L[i].copy(),h[i].copy()
STAND=frame('stand')[0]
def pose(base=None,hip=None,feet=(0,0),keep='mid',up=0.,**o):
    """local turns; feet=(x,z) where the middle of the feet stands (or keep='L'/'R' for one foot)"""
    L=(STAND if base is None else base).copy()
    for n,e in o.items():L[IX(n)]=eul(*e)
    R,h=mv.to_model(M,NM,L[None],np.zeros((1,3)));P=mb.fk(R,h)[0]
    if hip is None:
        y=min(P[FOOT[0],1]-AN,P[FOOT[1],1]-AN,P[FOOT[2],1]-TO,P[FOOT[3],1]-TO,P[KN[0],1]-.065,P[KN[1],1]-.065,P[0,1]-.13);f=[FOOT[0],FOOT[1]] if keep=='mid' else [FOOT[0 if keep=='L' else 1]]
        c=P[f].mean(0);H=np.array([feet[0]-c[0],1.0-y+up,feet[1]-c[2]])
    else:H=np.array(hip,float)
    return R[0],H
def hold(p,q=None,k=.0):  # four pictures around a pose (k = how much it is still moving on towards q)
    R,H=p
    if q is None or not k:return np.repeat(R[None],4,0),np.repeat(H[None],4,0)
    w=np.arange(4)[:,None]*k;return np.stack([mv.half(R,q[0],x) for x in w[:,0]]),H+(q[1]-H)*w
def fix(R,H,a,b):  # start exactly at a, end exactly at b
    n=len(R);w=np.linspace(0,1,n)[:,None,None];q=lambda X:mv.m2q(X)
    def add(R,D,w):
        d=q(D);d=np.where(d[...,3:]<0,-d,d);I=np.array([0,0,0,1.]);z=I*(1-w)+d[None]*w;return mv.q2m(z)@R
    R=add(R,a[0]@np.swapaxes(R[0],-1,-2),1-w);R=add(R,b[0]@np.swapaxes(R[-1],-1,-2),w)
    H=H+(a[1]-H[0])*(1-w[:,0]);return R,H+(b[1]-H[-1])*w[:,0]
def chain(start,steps,seed=0,tries=6):
    """steps: (target pose or 4 poses, blocks) ... every step is made a few times and the smoothest one is kept"""
    c=start if start[0].ndim==4 else hold(start);RR,HH=[c[0][-1:]],[c[1][-1:]]
    for tg,tok in steps:
        t=tg if tg[0].ndim==4 else hold(tg);best=None
        for s in range(tries):
            R,H,C=mb.gen(c,t,tok,seed+s*17);R,H=fix(R,H,(c[0][-1],c[1][-1]),(t[0][0],t[1][0]));k=bad(R,H)
            if best is None or k<best[0]:best=(k,R,H)
        RR.append(best[1][1:]);HH.append(best[2][1:]);full=(np.concatenate([c[0],best[1][1:]]),np.concatenate([c[1],best[2][1:]]));c=(full[0][-4:],full[1][-4:])
    return np.concatenate(RR),np.concatenate(HH)
def bad(R,H):  # feet that slide on the ground, shaking, feet under the ground
    P=mb.fk(R,H);F=P[:,FOOT];v=np.linalg.norm(np.diff(F[...,[0,2]],axis=0),axis=-1)*30;y=F[1:,:,1]-np.array([AN,AN,TO,TO]);sl=(v*(y<.03)).mean();sh=np.abs(np.diff(P,2,axis=0)).mean()*900;return sl*4+sh*.08+np.maximum(0,-y-.01).mean()*60
FI={n:STAND[IX(n)] for n in M.names if n[0] in'gmt' and len(n)==2}
def put(name,R,H,fin=None):
    n=len(R);f={k:np.repeat(v[None],n,0) for k,v in FI.items()}
    if fin is not None:
        for z,s in(('L',-1),('R',1)):
            if fin[0 if z=='L' else 1] is None:continue
            a,b,t=fin[0 if z=='L' else 1];f['g'+z][:]=eul(0,0,s*a);f['m'+z][:]=eul(0,0,s*b);f['t'+z][:]=eul(-t*.6,0,s*t*.7)
    L,h=mv.to_ours(M,NM,R,H,f);P=mb.fk(R,H);F=P[:,FOOT];v=np.linalg.norm(np.diff(F[...,[0,2]],axis=0),axis=-1)*30;y=F[1:,:,1]-np.array([AN,AN,TO,TO])
    M.put(name,L,h);print(f'{name:8s} {len(R)/30:.2f}s  hips {np.round(h.min(0),2)}..{np.round(h.max(0),2)}  foot slide {np.max(v*(y<.02)):.2f} m/s (mean {np.mean(v*(y<.02)):.3f})  lowest {y.min():.3f}')
