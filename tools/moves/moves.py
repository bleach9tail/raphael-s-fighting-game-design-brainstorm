# Our hero's skeleton <-> the motion model's skeleton, and reading/writing assets/moves.json.
import json,gzip,base64,struct,numpy as np
import os
FILE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../elemental-fists/assets/moves.json')
def q2m(q):
    q=np.asarray(q,float);q=q/np.linalg.norm(q,axis=-1,keepdims=True);x,y,z,w=np.moveaxis(q,-1,0)
    return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def m2q(m):
    m=np.asarray(m,float);s=m.shape[:-2];m=m.reshape(-1,3,3);K=np.zeros((len(m),4,4))
    a,b,c=m[:,0,0],m[:,1,1],m[:,2,2]
    K[:,0,0]=a-b-c;K[:,1,1]=b-a-c;K[:,2,2]=c-a-b;K[:,3,3]=a+b+c
    K[:,0,1]=K[:,1,0]=m[:,0,1]+m[:,1,0];K[:,0,2]=K[:,2,0]=m[:,0,2]+m[:,2,0];K[:,1,2]=K[:,2,1]=m[:,1,2]+m[:,2,1]
    K[:,0,3]=K[:,3,0]=m[:,2,1]-m[:,1,2];K[:,1,3]=K[:,3,1]=m[:,0,2]-m[:,2,0];K[:,2,3]=K[:,3,2]=m[:,1,0]-m[:,0,1]
    return np.linalg.eigh(K)[1][:,:,3].reshape(*s,4)
def eul(x,y=0,z=0):  # same order as three.js 'XYZ'
    c,s=np.cos,np.sin;X=np.array([[1,0,0],[0,c(x),-s(x)],[0,s(x),c(x)]]);Y=np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]]);Z=np.array([[c(z),-s(z),0],[s(z),c(z),0],[0,0,1]]);return X@Y@Z
class Moves:
    def __init__(s,path=FILE):
        s.path=path;b=gzip.decompress(base64.b64decode(json.loads(open(path).read())));n=struct.unpack('<I',b[:4])[0];s.m=json.loads(b[4:4+n]);o=4+n;o+=(-o)%4
        s.o=len(b)-2*s.m['anim'];s.an=np.frombuffer(b[s.o:],'<i2').copy();s.names=s.m['names'];s.par=s.m['parent'];s.nj=len(s.names);s.w=s.nj*4+3;s.head=b[:s.o]
    def get(s,name):
        o,nf,d=s.m['clips'][name];a=s.an[o:o+nf*s.w].reshape(nf,s.w);return q2m(a[:,:s.nj*4].reshape(nf,s.nj,4)/32767.),a[:,s.nj*4:]/8192.
    def put(s,name,L,hip):
        nf=len(L);q=m2q(L)
        for f in range(1,nf):
            flip=(q[f]*q[f-1]).sum(-1)<0;q[f][flip]*=-1
        a=np.zeros((nf,s.w),'<i2');a[:,:s.nj*4]=np.round(q.reshape(nf,-1)*32767);a[:,s.nj*4:]=np.round(np.clip(hip,-3.9,3.9)*8192)
        if name in s.m['clips']:s.drop(name)
        s.m['clips'][name]=[len(s.an),nf,round((nf-1)/30,4)];s.an=np.concatenate([s.an,a.ravel()])
    def drop(s,name):
        o,nf,_=s.m['clips'].pop(name);n=nf*s.w;s.an=np.concatenate([s.an[:o],s.an[o+n:]])
        for c in s.m['clips'].values():
            if c[0]>o:c[0]-=n
    def save(s,path=None):
        s.m['anim']=len(s.an);h=json.dumps(s.m,separators=(',',':')).encode();h+=b' '*((-(4+len(h)))%4);b=struct.pack('<I',len(h))+h+s.an.astype('<i2').tobytes()
        open(path or s.path,'w').write(json.dumps(base64.b64encode(gzip.compress(b,9,mtime=0)).decode()))
    def glob(s,L):
        G=np.zeros_like(L)
        for i,p in enumerate(s.par):G[:,i]=L[:,i] if p<0 else G[:,p]@L[:,i]
        return G
    def loc(s,G):
        L=np.zeros_like(G)
        for i,p in enumerate(s.par):L[:,i]=G[:,i] if p<0 else np.swapaxes(G[:,p],-1,-2)@G[:,i]
        return L
def half(A,B,k):
    a,b=m2q(A),m2q(B);d=(a*b).sum(-1,keepdims=True);b=np.where(d<0,-b,b);return q2m(a*(1-k)+b*k)
RZ={'L':eul(0,0,-np.pi/2),'R':eul(0,0,np.pi/2)}   # arm out to the side -> arm hanging down
SIDE={'L':'Left','R':'Right'}
def to_model(M,NM,L,hip,up=1.04):
    """our local turns [F,27,3,3] + hips offset -> model world turns [F,30,3,3], hips [F,3]"""
    G=M.glob(L);ix=M.names.index;R=np.tile(np.eye(3),(len(L),30,1,1));S=lambda n,v:R.__setitem__((slice(None),NM.index(n)),v)
    S('Hips',G[:,ix('hips')]);S('Spine1',G[:,ix('torso')]);S('Spine2',half(G[:,ix('torso')],G[:,ix('chest')],.5));S('Chest',G[:,ix('chest')]);S('Neck1',G[:,ix('neck')]);S('Neck2',half(G[:,ix('neck')],G[:,ix('head')],.5))
    for n in('Head','Jaw','LeftEye','RightEye'):S(n,G[:,ix('head')])
    for z in'LR':
        s=SIDE[z];S(s+'Shoulder',G[:,ix('cl'+z)])
        for a,b in(('Arm','a'),('ForeArm','f'),('Hand','h'),('HandThumbEnd','h'),('HandMiddleEnd','h')):S(s+a,G[:,ix(b+z)]@RZ[z])
        for a,b in(('Leg','l'),('Shin','s'),('Foot','k'),('ToeBase','o')):S(s+a,G[:,ix(b+z)])
    h=np.array(hip,float)*up;h[:,1]+=1.0;return R,h
def to_ours(M,NM,R,hip,fingers,up=1.04):
    ix=M.names.index;G=np.tile(np.eye(3),(len(R),M.nj,1,1));g=lambda n:R[:,NM.index(n)];S=lambda n,v:G.__setitem__((slice(None),ix(n)),v)
    S('hips',g('Hips'));S('torso',g('Spine1'));S('chest',g('Chest'));S('neck',g('Neck1'));S('head',g('Head'))
    for z in'LR':
        s=SIDE[z];S('cl'+z,g(s+'Shoulder'));S('a'+z,g(s+'Arm')@RZ[z].T);S('f'+z,g(s+'ForeArm')@RZ[z].T);S('h'+z,g(s+'Hand')@RZ[z].T)
        for a,b in(('Leg','l'),('Shin','s'),('Foot','k'),('ToeBase','o')):S(b+z,g(s+a))
    for i,p in enumerate(M.par):
        if M.names[i][0] in'gmt' and len(M.names[i])==2:G[:,i]=G[:,p]@fingers[M.names[i]]
    h=np.array(hip,float);h[:,1]-=1.0;return M.loc(G),h/up
