# python3 tools/leaf_edges.py : gives the see-through parts of the leaf pictures the colour of the leaves next to them,
# so that leaves do not get black rims and black dots when they are small on the screen
import os;import numpy as np;from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../elemental-fists/assets/')
for n in['l_canopy','l_fern','l_ivy','l_vine','l_grass','ash','oak','pine','aspen']:
    f=D+n+'.webp'
    if not os.path.exists(f):print('skip',n);continue
    im=Image.open(f).convert('RGBA');a=np.asarray(im).astype(np.float32);A=a[...,3];w=(A>150).astype(np.float32);out=a[...,:3].copy();have=w>0
    fill=np.zeros_like(out);done=have.copy()
    for r in[1,2,4,8,16,32,64,128]:
        fy=np.fft.fftfreq(A.shape[0])[:,None];fx=np.fft.rfftfreq(A.shape[1])[None];G=np.exp(-2*(np.pi*r)**2*(fx**2+fy**2))
        b=lambda x:np.fft.irfft2(np.fft.rfft2(x)*G,A.shape).astype(np.float32)
        W=b(w);ok=(W>.004)&~done
        for c in range(3):fill[...,c][ok]=(b(a[...,c]*w)[ok]/W[ok])
        done|=ok
    fill[~done]=a[...,:3][have].mean(0);k=np.clip((A-90)/60,0,1)[...,None];out=out*k+fill*(1-k)
    s0=os.path.getsize(f);Image.fromarray(np.dstack([np.clip(out,0,255),A]).astype(np.uint8),'RGBA').save(f,quality=90,method=6,exact=True);print(n,im.size,s0,'->',os.path.getsize(f))
