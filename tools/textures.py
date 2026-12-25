# makes the game's own lava, water ripple and smoke pictures from noise. All of them tile without a seam.
import numpy as np;from PIL import Image
r=np.random.default_rng(7);O=(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../elemental-fists/assets/');N=512
def spec(n,p,lo=0,hi=1e9,an=None):
    f=np.fft.fftfreq(n)*n;x,y=np.meshgrid(f,f);k=np.hypot(x,y);k[0,0]=1;a=k**-p*((k>=lo)&(k<=hi))
    if an is not None:a=a*(.25+np.abs(np.cos(np.arctan2(y,x)-an))**2)
    a[0,0]=0;z=np.fft.ifft2(a*np.exp(2j*np.pi*r.random((n,n)))).real;return (z-z.mean())/z.std()
def vor(n,c,wx=0,wy=0):
    p=r.random((c*c,2));g=np.stack(np.meshgrid(range(c),range(c)),-1).reshape(-1,2);p=(g+.5+(p-.5)*.85)/c;y,x=np.mgrid[0:n,0:n]/n;x=x+wx;y=y+wy;a=np.full((n,n),9.);b=a.copy()
    for q in p:
        dx=(x-q[0]+.5)%1-.5;dy=(y-q[1]+.5)%1-.5;d=np.hypot(dx,dy);m=d<a;b=np.where(m,a,np.minimum(b,d));a=np.where(m,d,a)
    return a*c,b*c
# ripples: long swells with finer waves on top
pa=np.clip(.75+.45*spec(N,2.,1,7),.15,1.8);h=spec(N,2.5,3,30,.6)*1.5+.55*pa*spec(N,2.3,7,70,2.)+.16*pa*spec(N,2.,20,160,.9);sl=.42/np.abs(np.gradient(h)[0]).mean()*.42
gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2*sl;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2*sl;l=np.sqrt(gx**2+gy**2+1)
Image.fromarray((np.stack([-gx/l,-gy/l,1/l],-1)*127.5+127.5).clip(0,255).astype('uint8')).save(O+'water_n.jpg',quality=92)
# lava: dark crust plates, burning cracks
wx,wy=spec(N,2.,1,14)*.018,spec(N,2.,1,14)*.018;a,b=vor(N,6,wx,wy);a2,b2=vor(N,15,wx,wy);e=b-a;e2=b2-a2;n=spec(N,1.35,2);he=np.clip(1-e/.34,0,1)**1.4+.45*np.clip(1-e2/.2,0,1)+.13*n;he=np.clip(he,0,1.25)
def ramp(v,ks):
    x=[k[0] for k in ks];return np.stack([np.interp(v,x,[k[1][i] for k in ks]) for i in range(3)],-1)
c=ramp(he,[(0,(26,12,8)),(.22,(58,20,9)),(.42,(150,38,6)),(.65,(232,98,8)),(.9,(255,176,30)),(1.25,(255,226,110))]);c*=(1+.13*spec(N,.9,20)*(he<.4))[...,None];Image.fromarray(c.clip(0,255).astype('uint8')).save(O+'lava.jpg',quality=88)
# smoke: one soft, billowing puff
M=256;y,x=np.mgrid[-1:1:M*1j,-1:1:M*1j];q=np.hypot(x,y);bl=spec(M,1.85,2,70)-.35*np.abs(spec(M,1.8,4,60));bl=(bl-bl.min())/(bl.max()-bl.min());sh=q+(.5-bl)*.62;al=np.clip((.95-sh)/.62,0,1)**1.2*np.clip((1-q)/.2,0,1)*(.62+.38*bl);v=(165+90*bl).clip(0,255)
Image.fromarray(np.dstack([v,v,v,(al*235).clip(0,255)]).astype('uint8'),'RGBA').save(O+'smoke.png',optimize=True)
