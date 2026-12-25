# Foot planting: rewrites a walk/trot/run so that every foot, while it carries weight, moves back at exactly the speed the body goes forward.
import numpy as np
from scipy.spatial.transform import Rotation as Rt
LEGS=dict(
 kaiju=[(['back_leg_upper','back_leg_lower','back_leg_ankle'],'back_leg_foot','back_leg_tip')],
 dragon=[(['back_leg','back_ankle','back_foot'],'back_toes','back_toes_tip'),(['front_leg','front_ankle','front_foot'],'front_toes','front_toes_tip')],
 fox=[(['back_leg_upper','back_leg_lower','back_leg_ankle'],'back_leg_foot','back_leg_tip'),(['front_leg_shoulder','front_leg_upper','front_leg_lower','front_leg_ankle'],'front_leg_foot','front_leg_tip')],
 horse=[(['back_leg_upper','back_leg_lower','back_leg_ankle'],'back_leg_foot','back_leg_leaf'),(['front_humerus','front_leg_upper','front_leg_lower','front_leg_ankle'],'front_leg_foot','front_leg_leaf')],
 human=[(['leg_upper','leg_lower'],'leg_foot','leg_toe')],
 spider=[([f'leg_{k}_1',f'leg_{k}_2',f'leg_{k}_3'],None,f'leg_{k}_tip') for k in 'abcd'])
def slerpn(q,t):
    "resample a quaternion track (n,4) at fractional frames t"
    a=np.floor(t).astype(int).clip(0,len(q)-2);k=(t-a)[:,None];A=q[a];B=q[a+1].copy();B[(A*B).sum(1)<0]*=-1;r=A*(1-k)+B*k;return r/np.linalg.norm(r,axis=1)[:,None]
def ring(m):
    "longest run of True in a cyclic mask -> (start,length)"
    n=len(m);
    if m.all():return 0,n
    best=(0,0)
    for s in range(n):
        if m[s] and not m[s-1]:
            l=0
            while m[(s+l)%n]:l+=1
            if l>best[1]:best=(s,l)
    return best
def plant(rig,d,R,names,par,loc,mi,rest,r0,hs,B,fps=40,gait='walk',log=print):
    if rig not in LEGS:return d,R,None
    mover=names[mi];n0=len(next(iter(R.values()))[0]);n=int(round(d*fps));n=max(n,20);t=np.linspace(0,n0-1,n+1)[:-1]  # cyclic frames
    Q=np.zeros((n,len(names),4));
    for i,x in enumerate(names):Q[:,i]=slerpn(np.asarray(R[x][0],float),t) if x in R else np.array(loc[i][3:])
    hp=np.asarray(R[mover][1],float);a=np.floor(t).astype(int);k=(t-a)[:,None];hip=(hp[a]*(1-k)+hp[np.minimum(a+1,n0-1)]*k-r0)*hs+rest
    T=np.array([l[:3] for l in loc]);order=[]
    def dep(i):return 0 if par[i]<0 else 1+dep(par[i])
    order=sorted(range(len(names)),key=dep)
    def fk(Q):
        W=[None]*len(names);X=np.zeros((n,len(names),3))
        for i in order:
            q=Rt.from_quat(Q[:,i]);tr=np.repeat(T[i][None],n,0) if i!=mi else hip
            if par[i]<0:W[i]=q;X[:,i]=tr
            else:W[i]=W[par[i]]*q;X[:,i]=X[:,par[i]]+W[par[i]].apply(tr)
        return W,X
    W,X=fk(Q);dt=d/n;ix={x:i for i,x in enumerate(names)};legs=[]
    for ch,ft,so in LEGS[rig]:
        for s in('_l','_r'):
            S=ix[so+s];p=X[:,S];y=p[:,1];vz=(np.roll(p[:,2],-1)-np.roll(p[:,2],1))/2/dt;lo=y.min();rg=np.ptp(y);
            # weight-bearing: near the ground and travelling backwards; grow the band until the step is long enough
            for band in(.22,.3,.4,.5):
                m=(y<lo+band*rg)&(vz<0);st,ln=ring(m)
                if ln>=n*(.16 if gait=='run' else .4):break
            legs.append(dict(ch=[ix[c+s] for c in ch],ft=ix[ft+s] if ft else None,so=S,st=st,ln=max(ln,3),p=p.copy()))
    ex=[g['p'][g['st'],2]-g['p'][(g['st']+g['ln']-1)%n,2] for g in legs];V=float(sum(ex)/sum((g['ln']-1)*dt for g in legs))
    err=[];O=[w for w in W];Q=Q.copy()
    for g,e in zip(legs,ex):
        f=[(g['st']+i)%n for i in range(g['ln'])];p=g['p'];ground=float(B[g['so']][1,3]);zc=(p[f[0],2]+p[f[-1],2])/2;Ts=(g['ln']-1)*dt;D=np.zeros((n,3))
        for i,q in enumerate(f):tg=np.array([p[f,0].mean(),ground,zc+V*(Ts/2-i*dt)]);D[q]=tg-p[q]
        sw=[(g['st']+g['ln']+i)%n for i in range(n-g['ln'])];a0,a1=D[f[-1]],D[f[0]]
        for i,q in enumerate(sw):
            u=(i+1)/(len(sw)+1);u=u*u*(3-2*u);D[q]=a0*(1-u)+a1*u;D[q,1]=max(D[q,1],ground-p[q,1])
        E=g['ft'] if g['ft'] is not None else g['so'];goal=X[:,E]+D;foot=O[E]
        for it in range(40):
            W,Y=fk(Q);r=goal-Y[:,E]
            if np.linalg.norm(r,axis=1).max()<.002:break
            for j in g['ch'][::-1]:pass
            J=np.concatenate([np.stack([np.cross(np.eye(3)[a][None],Y[:,E]-Y[:,j]) for a in range(3)],2) for j in g['ch']],2)  # n,3,3k
            JJ=J@J.transpose(0,2,1)+np.eye(3)*.0025;w=(J.transpose(0,2,1)@np.linalg.solve(JJ,r[:,:,None]))[:,:,0]
            w=np.clip(w,-.35,.35)
            for k,j in enumerate(g['ch']):
                pw=W[par[j]];Q[:,j]=(pw.inv()*Rt.from_rotvec(w[:,3*k:3*k+3])*pw*Rt.from_quat(Q[:,j])).as_quat()
                # children keep their own local turns, so recompute before the next joint
                W,_=fk(Q) if k<len(g['ch'])-1 else (W,None)
        W,Y=fk(Q)
        if g['ft'] is not None:Q[:,E]=(W[par[E]].inv()*foot).as_quat();W,Y=fk(Q)
        z=Y[f,g['so']];err.append((np.abs((np.diff(z[:,2])/dt+V))/V).mean() if len(f)>1 else 0);g['y']=z[:,1].max()-z[:,1].min()
    # write back as looping tracks
    N={}
    for i,x in enumerate(names):
        q=Q[:,i];q=np.concatenate([q,q[:1]]);
        for f in range(1,len(q)):
            if (q[f]*q[f-1]).sum()<0:q[f]*=-1
        if x in R or np.abs(q-q[:1]).max()>1e-4:
            h=np.concatenate([hip,hip[:1]]);N[x]=(q,(h-rest)/hs+r0 if x==mover else (R[x][1] if x in R else None),R[x][2] if x in R else None)
    log(f"   {gait}: speed {V:.2f} | on the ground {[round(g['ln']/n,2) for g in legs]} | left-over slide {100*np.mean(err):.0f}% worst leg {100*np.max(err):.0f}% | bob while planted {max(g['y'] for g in legs):.3f}")
    return d,N,V
