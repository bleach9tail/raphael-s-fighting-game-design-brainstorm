import json,struct,os,sys,gzip,base64,math
import numpy as np
from PIL import Image
D=sys.argv[1];O=sys.argv[2]
def acc(j,b,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];T={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0)
    if st and st!=n*np.dtype(T).itemsize:
        raw=np.frombuffer(b,np.uint8,count=st*(a['count']-1)+n*np.dtype(T).itemsize,offset=o);return np.array([np.frombuffer(raw[k*st:k*st+n*np.dtype(T).itemsize].tobytes(),T) for k in range(a['count'])])
    return np.frombuffer(b,T,count=a['count']*n,offset=o).reshape(-1,n)
# id: source, meshes, turn (matrix rows), where the hand goes (y after turning), wanted length
I=np.eye(3);FLIP=np.array([[1,0,0],[0,0,-1],[0,1,0]],float) # -z -> up
SRC={'hammer':('ornate_war_hammer',[0],I,1.12),'mace':('ornate_medieval_mace',[0],I,.98),'estoc':('antique_estoc',[0],FLIP,1.30),'katana':('antique_katana_01',[0],I,1.16),'dagger':('ornate_medieval_dagger',[0],I,.58)}
head={};blob=b'';off=0
for k,(src,ms,R,L) in SRC.items():
    d=os.path.join(D,src);j=json.load(open(os.path.join(d,src+'.gltf')));b=open(os.path.join(d,j['buffers'][0]['uri']),'rb').read();P=[];N=[];U=[];X=[];n0=0
    for m in ms:
        for p in j['meshes'][m]['primitives']:
            q=p['attributes'];P.append(acc(j,b,q['POSITION']));N.append(acc(j,b,q['NORMAL']));U.append(acc(j,b,q['TEXCOORD_0']));X.append(acc(j,b,p['indices']).ravel().astype(np.int64)+n0);n0+=len(P[-1])
    P=np.concatenate(P)@R.T;N=np.concatenate(N)@R.T;U=np.concatenate(U);X=np.concatenate(X);s=L/(P[:,1].max()-P[:,1].min());P=P*s
    T=os.path.join(d,'textures',src);dif=Image.open(T+'_diff_1k.jpg').convert('RGB');nor=Image.open(T+'_nor_gl_1k.jpg').convert('RGB');arm=Image.open(T+'_arm_1k.jpg').convert('RGB')
    A=np.asarray(arm).astype(float)/255;di=np.asarray(dif).astype(float)*(.55+.45*A[:,:,:1]);Image.fromarray(di.clip(0,255).astype(np.uint8)).save(os.path.join(O,f'w_{k}.webp'),quality=84,method=6)
    nn=np.asarray(nor).copy();nn[:,:,2]=(A[:,:,1]*255).astype(np.uint8);Image.fromarray(nn).save(os.path.join(O,f'w_{k}_n.webp'),quality=86,method=6)
    H,W=A.shape[:2];ui=np.floor(U%1*[W,H]).astype(int).clip(0,[W-1,H-1]);met=A[ui[:,1],ui[:,0],2]
    lo=P.min(0);sc=float((P.max(0)-lo).max()/65535);p16=np.round((P-lo)/sc).astype(np.uint16);n8=np.zeros((len(P),4),np.int8);nl=N/np.linalg.norm(N,axis=1,keepdims=True).clip(1e-6);n8[:,:3]=np.round(nl*127);n8[:,3]=np.round(met*127);u16=np.round((U%1.0000001).clip(0,1)*65535).astype(np.uint16);x16=X.astype(np.uint16);assert len(P)<65536
    head[k]={'v':len(P),'i':len(X),'o':off,'s':sc,'lo':[float(z) for z in lo]}
    for a in(p16,n8,u16,x16):
        z=a.tobytes();z+=b'\0'*(-len(z)%4);blob+=z;off+=len(z)
    print(k,len(P),len(X)//3,'y',P[:,1].min().round(3),P[:,1].max().round(3),'x',P[:,0].min().round(3),P[:,0].max().round(3),'z',P[:,2].min().round(3),P[:,2].max().round(3),'uv',U.min().round(2),U.max().round(2),'metal',met.mean().round(2))
h=json.dumps(head).encode();h+=b' '*(-len(h)%4)
open(os.path.join(O,'arms.json'),'w').write(json.dumps(base64.b64encode(gzip.compress(struct.pack('<I',len(h))+h+blob,9)).decode()))
