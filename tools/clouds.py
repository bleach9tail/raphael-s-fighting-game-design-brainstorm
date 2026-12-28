# Makes the block of noise the 3D clouds are carved from (own work, no pictures used): 64 x 64 x 64 points that repeat in every direction.
# red = big billowing shapes, green = fine wisps that eat into the edges.   usage: python clouds.py ../elemental-fists/assets/clouds.json
import sys,gzip,base64,numpy as np
N=64;R=np.random.default_rng(7);g=(np.arange(N)+.5)/N;X=np.stack(np.meshgrid(g,g,g,indexing='ij'),-1).astype(np.float32)
def worley(c):
    P=R.random((c,c,c,3),np.float32);cell=np.floor(X*c).astype(int);f=X*c-cell;d=np.full((N,N,N),9.,np.float32)
    for i in(-1,0,1):
        for j in(-1,0,1):
            for k in(-1,0,1):
                o=np.array([i,j,k]);q=(cell+o)%c;d=np.minimum(d,((P[q[...,0],q[...,1],q[...,2]]+o-f)**2).sum(-1))
    return 1-np.clip(np.sqrt(d),0,1)
def perlin(c):
    G=R.normal(size=(c,c,c,3)).astype(np.float32);G/=np.linalg.norm(G,axis=-1,keepdims=True);cell=np.floor(X*c).astype(int);f=X*c-cell;u=f*f*f*(f*(f*6-15)+10);s=0
    for i in(0,1):
        for j in(0,1):
            for k in(0,1):
                o=np.array([i,j,k]);q=(cell+o)%c;w=np.prod(np.where(o==1,u,1-u),-1);s=s+w*(G[q[...,0],q[...,1],q[...,2]]*(f-o)).sum(-1)
    return s
nz=lambda a:(a-a.min())/(a.max()-a.min())
p=nz(sum(perlin(c)*w for c,w in((4,1),(8,.5),(16,.25),(32,.12))));w=worley(4)*.625+worley(8)*.25+worley(16)*.125
a=nz((p-(nz(w)-1))/(1-(nz(w)-1)));b=nz(worley(8)*.55+worley(16)*.3+worley(32)*.15)
# spread out evenly, so that "how cloudy" means the same share of the sky everywhere
r=a.ravel().argsort().argsort().reshape(a.shape)/a.size;a=.5*nz(a)+.5*r
# z slice after z slice, x fastest
d=np.stack([a,b],-1);d=(d.transpose(2,1,0,3)*255).round().astype(np.uint8)
open(sys.argv[1],'w').write('"'+base64.b64encode(gzip.compress(d.tobytes(),9,mtime=0)).decode()+'"');print(d.shape,d.mean((0,1,2)),len(open(sys.argv[1]).read())//1024,'KB')
