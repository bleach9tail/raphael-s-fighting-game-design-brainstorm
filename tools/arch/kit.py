# kit.py : a small box of building tools. Everything is made of numbers here, nothing is copied from anywhere.
# Surfaces: 0 block stone, 1 carved stone, 2 gold or iron, 3 roof scales, 4 window glass, 5 crystal light, 6 wood, 7 glowing inlay band
import numpy as np
from math import pi,sin,cos,atan2,hypot,sqrt
TAU=2*pi;STONE,TRIM,GOLD,ROOF,GLASS,GLOW,WOOD,INLAY=range(8)
A=lambda *a:np.array(a,float)
# the arch this people likes, and whether the piece is only seen from far away (fewer points)
KD=['ogee'];LQ=[0]
class Mesh:
    def __init__(s,P,T,U,m=0,lod=0,crease=40):s.P=np.asarray(P,float).reshape(-1,3);s.T=np.asarray(T,int).reshape(-1,3);s.U=np.asarray(U,float).reshape(-1,2);s.m=m;s.lod=lod;s.crease=crease
    def copy(s):return Mesh(s.P.copy(),s.T.copy(),s.U.copy(),s.m,s.lod,s.crease)
class Kit(list):
    def add(s,*q):
        for x in q:
            if x is None:continue
            s.add(*x) if isinstance(x,(list,tuple)) else s.append(x)
        return s
    def map(s,f,flip=False):
        o=Kit()
        for q in s:
            c=q.copy();c.P=f(c.P)
            if flip:c.T=c.T[:,::-1]
            o.append(c)
        return o
    def at(s,x=0,y=0,z=0,a=0,k=1,ky=None):
        c,q=cos(a),sin(a);ky=k if ky is None else ky
        def f(P):X=P[:,0]*k;Z=P[:,2]*k;return np.c_[X*c+Z*q+x,P[:,1]*ky+y,-X*q+Z*c+z]
        return s.map(f)
    def mx(s):return s.map(lambda P:P*[-1,1,1],True)
    # wrap a flat wall (x along it, z outwards) around a round tower
    def bend(s,R):return s.map(lambda P:np.c_[(R+P[:,2])*np.sin(P[:,0]/R),P[:,1],(R+P[:,2])*np.cos(P[:,0]/R)])
    def ring(s,n,a0=0,span=TAU):
        o=Kit()
        for i in range(n):o.extend(s.at(a=a0+span*i/n))
        return o
    def set(s,**k):
        for q in s:
            for a,b in k.items():setattr(q,a,b)
        return s
K=lambda *q:Kit().add(*q)
def grid(P,U,m=0,lod=0,crease=40,flip=False):
    n,k=P.shape[:2];i=np.arange(n*k).reshape(n,k);a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,1:].ravel(),i[1:,:-1].ravel();T=np.r_[np.c_[a,b,c],np.c_[a,c,d]]
    return Mesh(P.reshape(-1,3),T[:,::-1] if flip else T,U.reshape(-1,2),m,lod,crease)
def clen(p):p=np.asarray(p,float);return np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
# turn an outline (radius, height) around the middle
def lathe(prof,n=24,m=TRIM,lod=0,crease=38,a0=0,a1=TAU,uR=None):
    p=np.asarray(prof,float);a=np.linspace(a0,a1,n+1);uR=uR or max(p[:,0].max(),.05);v=clen(p)+p[0,1];R=p[:,0][:,None]
    P=np.stack([R*np.sin(a),np.repeat(p[:,1][:,None],n+1,1),R*np.cos(a)],2);U=np.stack(np.broadcast_arrays(a[None]*uR,v[:,None]),2);return grid(P,U,m,lod,crease)
# push an outline along a flat path. a = sideways in the plane of the path, b = out of the plane (nrm)
def sweep(path,prof,nrm=(0,0,1),m=TRIM,lod=1,crease=38,closed=False,scale=None,caps=True):
    p=np.asarray(path,float);q=np.asarray(prof,float);nr=A(*nrm);n=len(p)
    if closed:t=np.roll(p,-1,0)-np.roll(p,1,0)
    else:t=np.gradient(p,axis=0)
    # mitre: keep the full width in corners
    d=np.diff(p,axis=0,append=p[:1] if closed else p[-1:]);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9
    if not closed:d[-1]=d[-2]
    dp=np.roll(d,1,0)
    if not closed:dp[0]=d[0]
    t=d+dp;t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;co=np.clip((t*d).sum(1),.5,1);s=np.cross(nr,t);s/=np.linalg.norm(s,axis=1)[:,None]+1e-9;s/=co[:,None]
    sc=np.ones(n) if scale is None else np.asarray(scale,float);q2=np.r_[q,q[:1]]
    P=p[:,None]+s[:,None]*(q2[None,:,:1]*sc[:,None,None])+nr[None,None]*(q2[None,:,1:]*sc[:,None,None]);L=clen(p)
    if closed:P=np.r_[P,P[:1]];L=np.r_[L,L[-1]+np.linalg.norm(p[0]-p[-1])]
    U=np.stack(np.broadcast_arrays(clen(q2)[None],L[:,None]),2);o=K(grid(P,U,m,lod,crease))
    if caps and not closed:
        for e,f in((0,True),(-1,False)):
            c=P[e][:-1];k=len(c);T=[(0,i,i+1) if f else (0,i+1,i) for i in range(1,k-1)];o.append(Mesh(c,T,q,m,lod,crease))
    return o
def tube(path,r,k=8,m=GOLD,lod=1,crease=60):
    p=np.asarray(path,float);n=len(p);r=np.broadcast_to(np.asarray(r,float),n);t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;u=np.cross(t[0],A(.31,.2,.93));u/=np.linalg.norm(u);F=[]
    for i in range(n):u=u-t[i]*(u@t[i]);u/=np.linalg.norm(u)+1e-9;F.append((u,np.cross(t[i],u)))
    a=np.linspace(0,TAU,k+1);P=np.array([p[i]+r[i]*(np.cos(a)[:,None]*F[i][0]+np.sin(a)[:,None]*F[i][1]) for i in range(n)]);return grid(P,np.stack(np.broadcast_arrays((a*r.max())[None],clen(p)[:,None]),2),m,lod,crease)
def box(w,h,d,b=.04,m=TRIM,lod=0,y=0):# centred, stands on y, with soft edges
    q=A([-1,-1],[1,-1],[1,1],[-1,1]);X=[]
    for hy,ins in((0,b),(b,0),(h-b,0),(h,b)):X.append(np.array([[sx*(w/2-ins),y+hy,sz*(d/2-ins)] for sx,sz in q]))
    # corners cut as well
    R=[]
    for i,(hy,ins) in enumerate(((0,b),(b,0),(h-b,0),(h,b))):
        a,c=w/2-ins,d/2-ins;e=b*.9;R.append([[-a+e,y+hy,-c],[a-e,y+hy,-c],[a,y+hy,-c+e],[a,y+hy,c-e],[a-e,y+hy,c],[-a+e,y+hy,c],[-a,y+hy,c-e],[-a,y+hy,-c+e],[-a+e,y+hy,-c]])
    P=np.array(R);u=clen(P[1]);G=grid(P,np.stack(np.broadcast_arrays(u[None],P[:,0,1][:,None]),2),m,lod,20,True);top=P[3][:-1];bot=P[0][:-1];T=[(0,i+1,i) for i in range(1,7)]
    return K(G,Mesh(top,T,top[:,[0,2]],m,lod,20),Mesh(bot,[t[::-1] for t in T],bot[:,[0,2]],m,lod,20))
# ---- arches ----
def bez(p0,p1,p2,p3,n):t=np.linspace(0,1,n)[:,None];return (1-t)**3*A(*p0)+3*(1-t)**2*t*A(*p1)+3*(1-t)*t*t*A(*p2)+t**3*A(*p3)
def half(w,ys,h,kind,n=12):# right half, from the start of the curve to the tip
    r=w/2;kind=kind or KD[0];n=min(n,8) if LQ[0] else n
    if kind=='ogee':return bez((r,ys),(r*1.02,ys+h*.62),(r*.22,ys+h*.60),(0,ys+h),n)
    if kind=='lancet':return bez((r,ys),(r*1.,ys+h*.5),(r*.52,ys+h*.82),(0,ys+h),n)
    if kind=='round':a=np.linspace(0,pi/2,n);return np.c_[r*np.cos(a),ys+h*np.sin(a)]
    if kind=='keel':return bez((r,ys),(r*1.12,ys+h*.45),(r*.55,ys+h*.72),(0,ys+h),n)
    if kind=='step':return A((r,ys),(r,ys+h*.02),(r*.80,ys+h*.45),(r*.80,ys+h*.47),(r*.42,ys+h*.96),(r*.42,ys+h),(0,ys+h))# dwarf doors: slanted shoulders and a flat top
def full(w,ys,h,kind,n=12,y0=0):
    c=half(w,ys,h,kind,n);R=np.r_[[[w/2,y0]],c] if ys>y0+1e-6 else c;L=R[::-1][1:]*[-1,1];return np.r_[R,L]
p3=lambda c,z=0:np.c_[c,np.full(len(c),z)]
# a wall W x H with an opening, front at z=0, t thick
def wall(W,H,w,ys,h,kind,t=.35,y0=0,oy=0,m=STONE,back=True,n=12,lod=0,rev=TRIM):
    kind=kind or KD[0]
    c=half(w,ys,h,kind,n);C=A(0,ys);th=np.arctan2(c[:,1]-ys,c[:,0]);tc=atan2(H-ys,W/2)
    if kind!='step' and not np.any(np.abs(th-tc)<1e-3):
        j=np.searchsorted(th,tc);
        if 0<j<len(c):f=(tc-th[j-1])/(th[j]-th[j-1]);c=np.insert(c,j,c[j-1]*(1-f)+c[j]*f,0);th=np.insert(th,j,tc)
    def out(a):
        x,y=cos(a),sin(a);k=min((W/2)/x if x>1e-6 else 1e9,(H-ys)/y if y>1e-6 else 1e9);return[x*k,ys+y*k]
    if kind=='step':B=np.array([[W/2,ys],[W/2,ys+h*.02],[W/2,ys+h*.45],[W/2,H],[w*.21,H],[w*.21,H],[0,H]])
    else:B=np.array([out(a) for a in th])
    I=np.r_[[[w/2,oy]],c];O=np.r_[[[W/2,oy]],B];o=Kit()
    def face(z,fl):
        for sx in(1,-1):
            mid=(I+O)/2;P=np.stack([p3(I*[sx,1],z),p3(mid*[sx,1],z),p3(O*[sx,1],z)],1);o.append(grid(P,P[:,:,:2].copy(),m,lod,38,(sx>0)==fl))
        if oy>y0:P=np.array([[[-W/2,y0,z],[W/2,y0,z]],[[-W/2,oy,z],[W/2,oy,z]]]);o.append(grid(P,P[:,:,:2].copy(),m,lod,38,fl))
    face(0,False)
    if back:face(-t,True)
    e=np.r_[I,I[::-1][1:]*[-1,1]];P=np.stack([p3(e,0),p3(e,-t)],1);L=clen(e);o.append(grid(P,np.stack(np.broadcast_arrays(L[:,None],A(0,t)[None]),2),rev,lod,38));return o
# rounded moulding outlines for along an arch: (sideways, out)
def ROLL(w,d,k=5):a=np.linspace(0,pi,k);return np.r_[[[w/2,0]],np.c_[w/2*np.cos(a),d*(.35+.65*np.sin(a))],[[-w/2,0]]]
def CYM(w,d):return A((w*.5,0),(w*.5,d*.5),(w*.2,d),(-w*.05,d),(-w*.4,d*.5),(-w*.5,0)) if LQ[0] else A((w*.5,0),(w*.5,d*.35),(w*.3,d*.5),(w*.24,d),(-w*.02,d),(-w*.16,d*.62),(-w*.34,d*.55),(-w*.5,d*.2),(-w*.5,0))
# a whole window: frame, thin stone lace inside, glowing glass behind
def window(w,ys,h,kind,oy=0,deep=.22,fr=.16,lace=2,m=GLASS,lod=1,gold=True):
    o=Kit();c=full(w,ys,h,kind,12,oy);o.add(sweep(p3(c),CYM(fr,fr*.7),m=TRIM,lod=lod))
    if gold:o.add(sweep(p3(full(w+fr*1.1,ys,h+fr*.75,kind,12,oy),.0),ROLL(.045,.05,3),m=GOLD,lod=2))
    r=c[:len(c)//2+1];Z=-deep;I=np.r_[r];P=np.stack([p3(I,Z),p3(I*[0,1],Z),p3(I*[-1,1],Z)],1);o.append(grid(P,P[:,:,:2].copy(),m,0,30,True))
    b=ROLL(.055,.07,4);z=Z+.01
    if lace==2:
        q=w/2;y2=ys-h*.10;hh=h*.42;o.add(sweep(A((0,oy,z),(0,y2+hh*.3,z)),b,lod=lod))
        for s in(-1,1):o.add(sweep(p3(full(q,y2,hh,kind,8,y2)+[s*q/2,0],z),b,lod=lod))
        e=h*.17;yy=ys+h*.40;a=np.linspace(0,TAU,13)[:-1];leaf=np.c_[e*.72*np.sin(a)*(1-.35*np.cos(a)),yy+e*1.15*np.cos(a),np.full(12,z)];o.add(sweep(leaf,b,lod=lod,closed=True,m=GOLD if gold else TRIM))
    if lace==1:o.add(sweep(A((0,oy,z),(0,ys+h*.9,z)),b,lod=lod))
    if lace==3:
        q=w/3;y2=ys-h*.12
        for s in(-1,0,1):o.add(sweep(p3(full(q,y2+(0 if s else h*.16),h*.36,kind,8,y2)+[s*q,0],z),b,lod=lod))
        for s in(-.5,.5):o.add(sweep(A((s*q,oy,z),(s*q,y2+.02,z)),b,lod=lod))
        for s in(-1,1):e=h*.13;a=np.linspace(0,TAU,13)[:-1];o.add(sweep(np.c_[s*w*.15+e*.7*np.sin(a),ys+h*.44+e*np.cos(a),np.full(12,z)],b,lod=lod,closed=True,m=GOLD if gold else TRIM))
    if h>1:o.add(sweep(A((w/2,oy+(ys-oy)*.45,z),(-w/2,oy+(ys-oy)*.45,z)),ROLL(.045,.05,3),lod=2))
    return o
def sill(w,y,d=.22,h=.16,m=TRIM,lod=1):return box(w,h,d,.035,m,lod,y-h).at(z=d/2-.06)
# ---- turned pieces ----
def column(H,r=.17,m=TRIM,cap='lotus',lod=0,n=14):
    b=[(r*1.75,0),(r*1.75,r*.5),(r*1.55,r*.7),(r*1.62,r*1.0),(r*1.25,r*1.5),(r*1.08,r*1.9)];y=H-r*3.6
    c=[(r*.86,y),(r*1.05,y+r*.12),(r*1.08,y+r*.3),(r*.9,y+r*.42)]
    t=[(r*.98,y+r*1.1),(r*1.25,y+r*2.),(r*1.9,y+r*2.9),(r*2.05,y+r*3.05),(r*2.05,y+r*3.6),(0,y+r*3.6)]
    o=K(lathe(b+[(r*1.02,H*.33),(r*.86,y)],n,m,lod,38),lathe(c+t,n,m,lod,38))
    if cap=='lotus':
        for k in range(8):
            a=k/8*TAU+.2;p=[A(sin(a)*(r*q),y+r*e,cos(a)*(r*q)) for q,e in((1.02,.5),(1.12,1.3),(1.5,2.3),(2.15,2.75),(2.35,2.5))];o.append(tube(p,[r*.13,r*.16,r*.15,r*.1,r*.02],5,GOLD,2))
    return o
def ring(R,y,prof,n=48,m=TRIM,lod=1):return lathe([(R+a,y+b) for a,b in prof],n,m,lod,38)
def CORN(d,h):return[(0,0),(d*.18,h*.05),(d*.25,h*.22),(d*.62,h*.45),(d*.72,h*.6),(d,h*.68),(d,h*.92),(d*.9,h),(-.3,h)]
def BASE(d,h):return[(d,0),(d,h*.42),(d*.8,h*.52),(d*.86,h*.68),(d*.35,h*.86),(0,h)]
def BAND(d,h):return[(0,0),(d,h*.12),(d,h*.88),(0,h)]
def leafring(R,y,n,h=.5,out=.25,m=GOLD,lod=2,w=.16):
    o=Kit()
    for k in range(n):
        t=np.linspace(0,1,7);P=[];ww=w*np.sin(np.minimum(1,t*1.15+.12)*pi)**.8+.004;x=np.array([-1,0,1])
        for q,s in zip(t,ww):P.append(np.c_[x*s,np.full(3,-q*h),out*sin(q*2.2)+(-.03*np.abs(x))+.03])
        P=np.array(P);o.append(grid(P,P[:,:,:2].copy(),m,lod,50,True))
        o[-1]=K(o[-1]).at(0,y,R).at(a=k/n*TAU)[0]
    return o
def finial(y,s=1,gem=True,m=GOLD):
    o=K(lathe([(.17*s,y),(.2*s,y+.06*s),(.12*s,y+.2*s),(.07*s,y+.45*s),(.15*s,y+.6*s),(.15*s,y+.68*s),(.05*s,y+.85*s),(.035*s,y+1.5*s),(.09*s,y+1.6*s),(.03*s,y+1.72*s),(.012*s,y+2.7*s),(0,y+2.75*s)],10,m,1))
    if gem:
        for q in(-1,1):o.append(tube([A(q*.05*s,y+.85*s,0),A(q*.42*s,y+1.1*s,0),A(q*.45*s,y+1.6*s,0),A(q*.12*s,y+2.1*s,0)],[.03*s,.045*s,.04*s,.008*s],6,m,2))
        o.append(lathe([(0,y+.95*s),(.13*s,y+1.2*s),(0,y+1.62*s)],6,GLOW,1,10))
    return o
# ---- roofs ----
# a roof like a closed flower: petals between ribs, the tips at the edge turned up
def bell(R,y,h,n=8,tip=.55,scoop=.10,pw=1.9,eave=.35,m=ROOF,seg=10,rows=22,rib=.075,twist=0,crown=.02,lod=0,ribm=GOLD):
    na=n*seg;a=np.linspace(0,TAU,na+1);t=np.linspace(0,1,rows)**1.25;pk=np.abs(np.cos(a*n/2))**3;va=np.abs(np.sin(a*n/2))
    def rad(t,pk,va):b=(1-t)**pw*.80+(1-t)*.20;return R*(b*(1-crown)+crown)*(1-scoop*va*np.sin(np.minimum(1,t*1.4+.1)*pi)**.7)+eave*np.exp(-t*16)*(.35+pk)
    def hgt(t,pk):return y+h*t-.18*np.exp(-t*22)*(1-pk)+tip*np.exp(-t*20)*pk
    T=t[:,None];r=rad(T,pk[None],va[None]);Y=hgt(T,pk[None]);aa=a[None]+twist*T;P=np.stack([r*np.sin(aa),np.broadcast_to(Y,r.shape),r*np.cos(aa)],2);v=np.r_[0,np.cumsum(np.hypot(np.diff(r[:,seg//2]),np.diff(Y[:,seg//2])))]
    U=np.stack(np.broadcast_arrays(a[None]*R*.62,v[:,None]),2);o=K(grid(P,U,m,lod,50));o.append(grid(np.stack([P[0],P[0]*[.80,1,.80]+[0,.1,0]]),np.stack([U[0],U[0]+[0,.6]]),m,lod,40,True));o.append(tube(P[0][:-1:max(1,seg//5)].tolist()+[P[0][0].tolist()],rib*.62,5,ribm,1))
    tt=np.linspace(0,1,18)**1.3
    for k in range(n):
        r=rad(tt,1.,0.);Y=hgt(tt,1.);b=k/n*TAU+twist*tt;q=np.c_[(r+.02)*np.sin(b),Y+.02,(r+.02)*np.cos(b)];o.append(tube(q,rib*(1-.55*tt),6,ribm,1))
        e=q[0];d=A(sin(b[0]),0,cos(b[0]));o.append(tube([e,e+d*.16+A(0,.14,0),e+d*.2+A(0,.34,0),e+d*.08+A(0,.46,0)],[rib,rib*.9,rib*.6,rib*.1],6,ribm,2))
    return o
def cone(R,y,h,n=24,eave=.3,m=ROOF,lod=0,rib=0,flare=.35,ribm=GOLD):
    t=np.linspace(0,1,14)**1.2;pr=np.c_[R*(1-t)+eave*np.exp(-t*9)+.02,y+h*t-flare*np.exp(-t*12)];o=K(lathe(pr,n,m,lod,40 if n>10 else 25,uR=R*.7),lathe([(pr[0,0],pr[0,1]),(R*.8,pr[0,1]+.12)],n,TRIM,lod))
    for k in range(rib):b=k/rib*TAU;o.append(tube(np.c_[(pr[:,0]+.02)*sin(b),pr[:,1]+.02,(pr[:,0]+.02)*cos(b)],.06*(1-.5*t),6,ribm,1))
    return o
# a long roof like an upturned boat. x across, z along
def keel(W,L,y,h,eave=.45,m=ROOF,rows=16,nz=14,sag=.35,up=.7,ribs=6,ribm=GOLD,pw=1.55):
    t=np.linspace(0,1,rows);z=np.linspace(-1,1,nz*2+1)
    def pt(t,z):
        e=np.abs(z)**3;x=(W/2+eave)*((1-t)**pw*.62+(1-t)*.38);yy=y+h*t-.25*np.exp(-t*14)+up*e*(t**1.5+.35*np.exp(-t*9))-sag*(1-e)*t*.6;return x,yy,(L/2)*z*(1+.05*t)
    o=Kit()
    for s in(1,-1):
        X,Y,Z=pt(t[:,None],z[None]);X,Y,Z=np.broadcast_arrays(X,Y,Z);P=np.stack([X*s,Y,Z],2);v=np.r_[0,np.cumsum(np.hypot(np.diff(X[:,nz]),np.diff(Y[:,nz])))];o.append(grid(P,np.stack(np.broadcast_arrays((z*L/2)[None],v[:,None]),2),m,0,50,s>0))
        Q=P*[1,1,1]-[0,.14,0];Q=Q*[.985,1,.995];o.append(grid(Q,np.stack(np.broadcast_arrays((z*L/2)[None],v[:,None]),2),WOOD,0,50,s<0))
    for q in[-1,1]+list(np.linspace(-1,1,ribs+2)[1:-1]):
        x,yy,zz=pt(t,np.full(rows,q));e=abs(q)==1;R=np.c_[x+.02,yy+.02,zz];R=np.r_[R,(R[::-1]*[-1,1,1])[1:]];R=np.r_[[R[0]+[.22,.18,0]],R,[R[-1]+[-.22,.18,0]]]
        o.append(tube(R,np.r_[.03,np.full(len(R)-2,.11 if e else .055),.03],6,ribm if e else ribm,1))
    z2=np.linspace(-1,1,15);x,yy,zz=pt(np.ones(15),z2);R=np.c_[x*0,yy+.05,zz];R=np.r_[[R[0]+[0,.75,-.35],R[0]+[0,.3,-.3]],R,[R[-1]+[0,.3,.3],R[-1]+[0,.75,.35]]];o.append(tube(R,np.r_[.03,.08,np.full(15,.12),.08,.03],7,ribm,1));return o
def crenel(R,y,n,h=.9,w=.5,t=.45,m=STONE,lod=0):
    o=Kit();W=TAU*R/n
    for k in range(n):o.add(box(W*w,h,t,.05,m,lod,y).at(z=R-t/2,a=0).at(a=k/n*TAU))
    return o
# ---- round tower storeys ----
def drum(R,y,H,n,kind=None,win=None,pil=.13,glass=GLASS,base=.25,corn=.35,lace=2,gold=True,every=1,door=None,inlay=True,t=.35,dl=0):
    W=TAU*R/n;o=Kit();w,ys,h,oy=win or (W*.5,H*.45,H*.28,H*.16)
    for k in range(n):
        p=Kit()
        if door is not None and k==door:
            dw,dys,dh=W*.62,min(2.1,H*.5),min(1.4,H*.28);p.add(wall(W,H,dw,dys,dh,kind,t));p.add(window(dw,dys,dh,kind,0,.24,.2,1,WOOD,1,gold))
        elif k%every==0:p.add(wall(W,H,w,ys,h,kind,t,0,oy,back=False),window(w,ys,h,kind,oy,.24,.15,lace,glass,1,gold),sill(w+.35,oy))
        else:P=np.array([[[-W/2,0,0],[0,0,0],[W/2,0,0]],[[-W/2,H,0],[0,H,0],[W/2,H,0]]]);p.append(grid(P,P[:,:,:2].copy(),STONE,0))
        q=p.bend(R).at(a=k/n*TAU)
        for g in q:g.U=g.U+[k*W,y]
        o.add(q.at(y=y))
        if pil:o.add(K(lathe([(pil*1.5,y),(pil*1.5,y+.3),(pil,y+.42),(pil*.85,y+H-.4),(pil*1.4,y+H-.12),(pil*1.4,y+H)],9,TRIM,1)).at(z=R+pil*.2).at(a=(k+.5)/n*TAU))
    if base:o.append(ring(R,y,BASE(base,base*1.6)))
    if corn:
        o.append(ring(R,y+H-corn*.9,CORN(corn,corn*.9)))
        if inlay:o.append(ring(R,y+H-corn*.9-.42,BAND(.03,.3),m=INLAY,lod=1))
    return o
def arcade(R,y,H,n,kind=None,t=.3,col=.15,m=STONE,lod=0,trim=True,gold=True):# open ring of arches on slim columns
    W=TAU*R/n;w=W-col*2.2;ys=H*.52;h=min(H*.40,w*1.15);o=Kit();p=wall(W,H-ys,w,0,h,kind,t,m=m,lod=lod).at(y=ys)
    if trim:p.add(sweep(p3(full(w,ys,h,kind,12,ys)),CYM(.12,.08),lod=1));p.add(sweep(p3(full(w+.16,ys,h+.12,kind,12,ys)),ROLL(.04,.05,3),m=GOLD,lod=2) if gold else None)
    p=p.bend(R)
    for k in range(n):o.add(p.at(y=y,a=k/n*TAU));o.add(column(ys,col).at(0,y,R-t/2).at(a=(k+.5)/n*TAU))
    return o
def rail(R,y,n,h=.95,m=TRIM,gold=True,lod=1,a0=0,span=TAU):# balustrade
    k=max(12,int(n*1.5));o=K(lathe([(R-.09,y),(R+.09,y),(R+.09,y+.1),(R-.09,y+.1)],k,m,lod,30,a0,a0+span),lathe([(R-.1,y+h-.12),(R+.1,y+h-.12),(R+.12,y+h-.05),(R+.05,y+h),(R-.05,y+h),(R-.12,y+h-.05),(R-.1,y+h-.12)],k,GOLD if gold else m,lod,40,a0,a0+span))
    b=K(lathe([(.05,.1),(.055,.18),(.03,.24),(.065,.42),(.03,.62),(.05,.72),(.05,h-.12)],6,m,2,50))
    for i in range(n):o.add(b.at(0,y,R).at(a=a0+span*(i+.5)/n))
    return o
def balcony(R,y,out=.9,n=16,gold=True,sup=8):# floor on curved arms with a rail
    o=K(lathe([(R-.1,y-.75),(R+.08,y-.72),(R+.22,y-.42),(R+out*.72,y-.2),(R+out,y-.16),(R+out+.06,y-.08),(R+out+.06,y+.02),(R+out,y+.08),(R-.1,y+.08)],40,TRIM,0));o.add(rail(R+out-.08,y+.06,n*2,gold=gold))
    for k in range(sup):
        a=k/sup*TAU;d=A(sin(a),0,cos(a));o.append(tube([d*R+A(0,y-1.7,0),d*(R+out*.28)+A(0,y-1.25,0),d*(R+out*.55)+A(0,y-.62,0),d*(R+out*.95)+A(0,y-.2,0)],[.05,.1,.11,.07],7,GOLD if gold else TRIM,1))
    return o
def crystal(y,s=.5,m=GLOW,lod=0):return K(lathe([(0,y),(s*.42,y+s*.8),(s*.36,y+s*1.4),(0,y+s*2.6)],6,m,lod,8))
def buttress(r0,y0,r1,y1,w=.32,pin=1,lod=0,gold=True,roof=ROOF):# a flying arm from the wall (r0,y0) to a pillar further out (r1), which stands on the ground
    q=bez((r1,y1,0),(r1*.98,y1+(y0-y1)*.62,0),(r0+(r1-r0)*.45,y0,0),(r0-.05,y0,0),12)[:,:2];P=np.c_[np.zeros(len(q)),q[:,1],q[:,0]];o=sweep(P,A((-.18,-w/2),(.14,-w/2),(.2,-w/4),(.2,w/4),(.14,w/2),(-.18,w/2)),(1,0,0),TRIM,lod,30)
    o.add(box(w*1.7,y1+.1,w*2.1,.06,STONE,lod).at(z=r1),box(w*2.1,.35,w*2.5,.05,TRIM,lod).at(z=r1),box(w*2.,.18,w*2.4,.04,TRIM,lod,y1).at(z=r1))
    if pin:o.add(K(lathe([(w*.95,y1+.18),(w*.9,y1+.8),(w*1.15,y1+.88),(w*1.1,y1+1.),(w*.6,y1+1.7),(w*.2,y1+2.7),(0,y1+3.1)],8,roof if roof!=ROOF else TRIM,lod,20),finial(y1+2.75,.42,False) if gold else None).at(z=r1))
    return o
def steps(w,n,rise=.17,run=.32,m=TRIM,lod=0,z0=0):# out along z, down to the ground
    o=Kit()
    for i in range(n):o.add(box(w+i*.24,rise*(n-i),run*1.02 if i else run,.03,m,lod).at(z=z0+run*(i+.5)))
    return o
def lantern(H=3.2,gold=True):# lamp with a curved stem like a flower
    s=bez((0,0,0),(0,H*.75,0),(-.15,H*1.12,0),(.55,H*1.02,0),16);s=np.r_[s,[[.80,H*.93,0],[.84,H*.83,0]]];r=np.r_[np.linspace(.085,.035,16),.028,.02];o=K(tube(s,r,9,GOLD,0),lathe([(.26,0),(.28,.12),(.2,.2),(.16,.42),(.09,.62)],10,TRIM,0))
    o.append(tube(bez((0,H*.42,0),(.1,H*.62,0),(.34,H*.66,0),(.3,H*.5,0),8),np.linspace(.035,.008,8),6,GOLD,2));L=K(lathe([(0,0),(.1,.03),(.17,.2),(.13,.42),(.03,.55),(0,.56)],8,GLOW,0,10),lathe([(.0,.62),(.05,.58),(.14,.47),(.21,.38),(.2,.36),(.1,.45)],8,GOLD,1))
    for k in range(4):a=k/4*TAU;L.append(tube([A(sin(a)*.17,.42,cos(a)*.17),A(sin(a)*.22,.2,cos(a)*.22),A(sin(a)*.12,-.02,cos(a)*.12),A(0,-.12,0)],.014,5,GOLD,2))
    return o.add(L.at(.84,H*.83-.60,0))
# ---- finish: smooth and sharp edges, join equal points ----
def normals(q):
    P=q.P;key=np.round(P*2000).astype(np.int64);_,w=np.unique(key,axis=0,return_inverse=True);w=w.ravel();T=q.T;a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]];n=np.cross(b-a,c-a);ar=np.linalg.norm(n,axis=1);ok=ar>1e-9;T=T[ok];n=n[ok]/ar[ok][:,None];a,b,c=a[ok],b[ok],c[ok]
    if not len(T):return None
    def ang(x,y,z):u=y-x;v=z-x;return np.arccos(np.clip((u*v).sum(1)/(np.linalg.norm(u,axis=1)*np.linalg.norm(v,axis=1)+1e-12),-1,1))
    an=np.stack([ang(a,b,c),ang(b,c,a),ang(c,a,b)],1);cv=w[T].ravel();cf=np.repeat(np.arange(len(T)),3);ca=an.ravel();o=np.argsort(cv,kind='stable');s=cv[o];st=np.searchsorted(s,cv);cnt=np.searchsorted(s,cv,'right')-st;N=np.zeros((len(cv),3));co=cos(q.crease*pi/180)
    for k in range(cnt.max()):
        m=cnt>k;j=o[st[m]+k];f=cf[j];d=(n[f]*n[cf[m]]).sum(1);N[m]+=n[f]*(ca[j]*(d>co))[:,None]
    N/=np.linalg.norm(N,axis=1)[:,None]+1e-12;return P[T].reshape(-1,3),N,q.U[T].reshape(-1,2)
def finish(kit):
    out=[];rng=np.random.default_rng(5)
    for i,q in enumerate(kit):
        r=normals(q)
        if r is None:continue
        p,n,u=r
        if q.m==INLAY:v=u[:,1];u=np.c_[u[:,0],(v-v.min())/(np.ptp(v)+1e-6)]
        out.append((p,n,u,np.full(len(p),q.m),np.full(len(p),q.lod),np.full(len(p),i%251)))
    P,N,U,M,L,I=[np.concatenate(x) for x in zip(*out)];o=np.argsort(L.reshape(-1,3)[:,0],kind='stable');ix=(o[:,None]*3+np.arange(3)).ravel();P,N,U,M,L,I=P[ix],N[ix],U[ix],M[ix],L[ix],I[ix]
    k=np.c_[np.round(P*1500),np.round(N*60),np.round(U*200),M].astype(np.int64);_,f,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();od=np.argsort(f);rk=np.empty(len(f),int);rk[od]=np.arange(len(f));f=f[od]
    l3=L.reshape(-1,3)[:,0];return dict(P=P[f],N=N[f],U=U[f],M=M[f],I=rk[inv].reshape(-1,3),lod=[int((l3<=k).sum()) for k in(0,1,2)])
