import json,struct,io,numpy as np
from PIL import Image
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class G:
    def __init__(s,p):
        d=open(p,'rb').read();n=struct.unpack('<I',d[12:16])[0];s.j=json.loads(d[20:20+n]);s.b=d[28+n:]
    def acc(s,i):
        a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];t=CT[a['componentType']];c=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0);sz=np.dtype(t).itemsize*c
        if st and st!=sz: r=np.stack([np.frombuffer(s.b,t,c,o+k*st) for k in range(a['count'])])
        else: r=np.frombuffer(s.b,t,a['count']*c,o).reshape(a['count'],c)
        if a.get('normalized'): r=r.astype(np.float32)/np.iinfo(t).max
        return r
    def img(s,i):
        v=s.j['bufferViews'][s.j['images'][i]['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(s.b[o:o+v['byteLength']])).convert('RGB')
    def local(s,i):
        n=s.j['nodes'][i]
        if 'matrix' in n: return np.array(n['matrix'],float).reshape(4,4).T
        return trs(n.get('translation',[0,0,0]),n.get('rotation',[0,0,0,1]),n.get('scale',[1,1,1]))
    def worlds(s):
        W=[None]*len(s.j['nodes']);par=[-1]*len(W)
        for i,n in enumerate(s.j['nodes']):
            for c in n.get('children',[]): par[c]=i
        def w(i):
            if W[i] is None: W[i]=s.local(i) if par[i]<0 else w(par[i])@s.local(i)
            return W[i]
        for i in range(len(W)): w(i)
        return W,par
def qm(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def trs(t,q,s):
    m=np.eye(4);m[:3,:3]=qm(q)*np.array(s);m[:3,3]=t;return m
def load(p):
    """skinned model -> dict with all primitives joined, positions in bind pose, joints as names"""
    g=G(p);j=g.j;sk=j['skins'][0];W,par=g.worlds();names=[j['nodes'][i]['name'] for i in sk['joints']]
    ib=g.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float);B=np.linalg.inv(ib)
    P=[];F=[];U=[];JW=[];part=[];col=[];base=0
    for ni,n in enumerate(j['nodes']):
        if 'mesh' not in n: continue
        for pr in j['meshes'][n['mesh']]['primitives']:
            a=pr['attributes'];p=g.acc(a['POSITION']).astype(float);w=np.zeros((len(p),len(names)))
            J=g.acc(a['JOINTS_0']).astype(int);Wt=g.acc(a['WEIGHTS_0']).astype(float)
            for k in range(4): np.add.at(w,(np.arange(len(p)),J[:,k]),Wt[:,k])
            w/=np.maximum(w.sum(1,keepdims=True),1e-9);f=g.acc(pr['indices']).reshape(-1,3).astype(int)+base
            uv=g.acc(a['TEXCOORD_0']).astype(float)
            m=j['materials'][pr['material']];tx=m.get('pbrMetallicRoughness',{}).get('baseColorTexture')
            if tx is not None:
                im=np.asarray(g.img(j['textures'][tx['index']]['source'])).astype(float)/255;h,wd=im.shape[:2];c=im[np.clip((uv[:,1]%1*h).astype(int),0,h-1),np.clip((uv[:,0]%1*wd).astype(int),0,wd-1)]
            else: im=None;c=np.ones((len(p),3))
            P.append(p);F.append(f);U.append(uv);JW.append(w);part.append(np.full(len(p),ni));col.append(c);base+=len(p);last=im if im is not None else locals().get('last')
    # node index -> parent joint name
    jp={}
    for i in sk['joints']:
        q=par[i]
        jp[j['nodes'][i]['name']]=j['nodes'][q]['name'] if q in sk['joints'] else None
    return dict(P=np.concatenate(P),F=np.concatenate(F),U=np.concatenate(U),W=np.concatenate(JW),part=np.concatenate(part),col=np.concatenate(col),names=names,bind=B,parent=jp,img=last,g=g,world=W,par=par)
