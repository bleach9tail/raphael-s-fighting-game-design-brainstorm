# Runs NVIDIA MotionBricks (SOMA skeleton) on the processor, without a graphics card.
# Poses are world rotations (30x3x3) + hips position, y up, metres, 30 pictures a second.
# The layout of the numbers going in and out follows motionbricks/model/soma/kernels.py (Apache-2.0, (c) NVIDIA).
# The folder named by MB needs: repo/ (github.com/NVlabs/motionbricks), hf/soma/ (the weights from huggingface.co/nvidia/MotionBricks)
# and a link pk/motionbricks_onnx -> ../repo/tools/onnx
import os,sys,time,numpy as np,torch
from pathlib import Path
D=os.environ["MB"].rstrip("/")+"/";sys.path.insert(0,D+"pk")
import json
NM=json.load(open(D+'repo/motionbricks/assets/onnx/soma/soma_n1.json'))['joint_names']
J=np.load(next(Path(D+'hf/soma').glob('**/skeleton/joints.npy')),allow_pickle=False).astype(np.float64)
PAR=[-1,0,1,2,3,4,5,6,6,6,3,10,11,12,13,13,3,16,17,18,19,19,0,22,23,24,0,26,27,28]
LL,RL=NM.index('LeftLeg'),NM.index('RightLeg')
_m=None
def model():
    global _m
    if _m is None:
        rig=D+'repo/tools/onnx/assets/soma_model_rig.npz'
        if open(rig,'rb').read(2)!=b'PK':I=np.tile(np.eye(3,dtype=np.float32),(30,1,1));np.savez(rig,capture_offsets=I,standard_offsets=I)
        from motionbricks_onnx.checkpoints import load_sources,checkpoint_root
        from motionbricks_onnx.checksums import CHECKPOINTS
        from motionbricks_onnx.models.soma import build_soma
        s=load_sources(checkpoint_root(Path(D+'hf/soma'),CHECKPOINTS['soma']),CHECKPOINTS['soma']);_m=build_soma(s).eval()
    return _m
def fk(R,hip):
    """R [F,30,3,3], hip [F,3] -> joint positions [F,30,3]"""
    F=len(R);P=np.zeros((F,30,3));P[:,0]=hip
    for i in range(1,30):P[:,i]=P[:,PAR[i]]+np.einsum('fij,j->fi',R[:,PAR[i]],J[i]-J[PAR[i]])
    return P
def yrot(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def head(P):
    d=P[...,LL,:]-P[...,RL,:]           # left minus right; facing = d x up  (left=+x when facing +z)
    return np.arctan2(-d[...,2],d[...,0])
def gen(ctx,tgt,tok=None,seed=0,has_pose=None,ntgt=4):
    """ctx,tgt = (R[4,30,3,3],hip[4,3]). tok: allowed lengths in blocks of 4 pictures (6..16). -> R,hip,contacts (first=last ctx pose)"""
    R=np.concatenate([ctx[0],tgt[0]]);H=np.concatenate([ctx[1],tgt[1]]);P=fk(R,H)
    a=head(P[3]);A=yrot(a);o=np.array([H[3,0],0,H[3,2]])
    Pa=(P-o)@A;Ra=np.einsum('ji,fkjl->fkil',A,R);h=head(Pa)
    g=np.zeros((1,8,5),np.float32);l=np.zeros((1,8,4),np.float32);lp=np.zeros((1,8,267),np.float32)
    for f in range(8):
        n=f if f==3 else min(f+1,7);dh=np.arctan2(np.sin(h[n]-h[f]),np.cos(h[n]-h[f]))
        g[0,f]=[*Pa[f,0],np.cos(h[f]),np.sin(h[f])];l[0,f]=[dh*30,(Pa[n,0,0]-Pa[f,0,0])*30,(Pa[n,0,2]-Pa[f,0,2])*30,Pa[f,0,1]]
        c=Pa[f]-np.array([Pa[f,0,0],0,Pa[f,0,2]]);lp[0,f,:87]=c[1:].ravel();lp[0,f,87:]=np.concatenate([Ra[f,:,:,0],Ra[f,:,:,1]],1).ravel()
    m=np.ones((1,8),np.int32);m[0,4+ntgt:]=0;mp=m.copy()
    if has_pose is not None:mp[0,4:]=has_pose
    al=np.zeros((1,11),np.int32);
    if tok is None:al[:]=1
    else:al[0,[t-6 for t in (tok if hasattr(tok,'__len__') else [tok])]]=1
    torch.manual_seed(seed);T=torch.from_numpy
    with torch.no_grad():o1,nt=model()(T(g),T(m),T(l),T(m),T(lp),T(mp),T(al))
    o1=o1[0].numpy().astype(np.float64);n=int(nt[0])*4;S=o1[3:n-3]
    hp=S[:,:3]@A.T+o;r=S[:,92:272].reshape(-1,30,6);x=r[...,:3];y=r[...,3:];x=x/np.linalg.norm(x,axis=-1,keepdims=True);z=np.cross(x,y);z/=np.linalg.norm(z,axis=-1,keepdims=True);y=np.cross(z,x)
    Rw=np.stack([x,y,z],-1);return np.einsum('ij,fkjl->fkil',A,Rw),hp,S[:,-4:]
if __name__=='__main__':
    torch.set_num_threads(4);t=time.time();model();print('load',time.time()-t)
    I=np.tile(np.eye(3),(4,30,1,1));h=np.zeros((4,3));h[:,1]=1.0;h2=h.copy();h2[:,2]=1.5
    t=time.time();R,H,C=gen((I,h),(I,h2));print('gen',time.time()-t,R.shape,np.round(H[[0,len(H)//2,-1]],2),np.round(C[::8],1).tolist())
