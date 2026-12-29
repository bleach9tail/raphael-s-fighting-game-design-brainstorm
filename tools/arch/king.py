# king.py : the white city in the snow. Straight pointed arches, steep slate roofs, battlements, one ring of walls above the other.
import elf,kit
from kit import *
COL=[(.80,.82,.86),(.88,.90,.94),(.62,.66,.74),(.10,.15,.27),(1,.62,.25),(.6,.85,1),(.17,.10,.06),(.35,.6,1)]
KD[0]='lancet'
def _bell(R,y,h,n=8,**k):n2=max(16,n*3);o=cone(R*.96,y,h*1.02,n2,k.get('eave',.35)*.8,ROOF,k.get('lod',0),n//2*2,.2);return o
_keel=kit.keel
def _long(W,L,y,h,eave=.45,**k):k.update(sag=0,up=.12,pw=1.12);return _keel(W,L,y,h*.96,eave*.8,**k)
_arc=kit.arcade
elf.bell=_bell;elf.keel=_long
cot,longhouse,towerhouse,pavil,fountain,gate,balus,lamp,bridge=elf.cot,elf.longhouse,elf.towerhouse,elf.pavil,elf.fountain,elf.gate,elf.balus,elf.lamp,elf.bridge
stairs,stall,forge,board=elf.stairs,elf.stall,elf.forge,elf.board
def crown(R,y,n=16,h=1.):return K(lathe([(R-.15,y-1.5),(R+.02,y-1.4),(R+.5,y-.55),(R+.55,y-.4),(R+.55,y+.5),(R+.15,y+.5),(R+.15,y),(0,y)],48,STONE,0,30),crenel(R+.55,y+.5,n,h*.75,.55,.4))
def watch():
    o=Kit();o.add(lathe([(2.9,-1.2),(2.7,.2),(2.2,1.2),(1.95,1.6)],32,STONE,0,30,uR=2));t,y=elf.tower([(1.8,7.2,6),(1.6,5.6,6)],.4,6);o.add(t,crown(1.6,y+.4,12));y+=.4;o.add(arcade(1.2,y,2.6,6,col=.12,t=.25),crystal(y+.5,.55),ring(1.2,y+2.5,CORN(.2,.3)),_bell(1.5,y+2.8,5.8,8),finial(y+8.4,.8));return o
def greathall():return elf.greathall()
def spire(R=4.8,H=32,n=8,top=15,foot=26):
    LQ[0]=1
    o=K(lathe([(R*1.35,-foot),(R*1.2,-foot*.3),(R*1.05,-.6),(R+.02,0)],48,STONE,0,38,uR=R));t,y=elf.tower([(R,H*.44,n),(R*.86,H*.34,n)],0,n,door=None,win=lambda W,H:(W*.30,H*.5,H*.17,H*.2));o.add(t)
    for k in range(4):
        a=(k+.5)/4*TAU;c=Kit();h=H*.62;c.add(box(1.5,h+foot*.6,2.2,.12,STONE,0,-foot*.6),box(1.8,.5,2.5,.08,TRIM,0,h),box(1.2,3.,1.5,.1,STONE,0,h+.5).at(z=-.3),K(lathe([(1.05,h+3.5),(.5,h+5.4),(0,h+7.6)],4,ROOF,0,10)).at(a=pi/4,z=-.3));o.add(c.at(z=R+.5).at(a=a))
    o.add(crown(R*.86,y+.6,20,1.4));y+=.6;t,y=elf.tower([(R*.58,H*.24,8)],y,8,door=None);o.add(t,crown(R*.58,y+.5,14,1.1));y+=.5;o.add(cone(R*.55,y,top,24,.45,rib=8),finial(y+top*.97,1.9));return o
def pane(w,ys,h,oy):c=p3(half(w,ys,h,None,5),.03);I=np.r_[[[w/2,oy,.03]],c];P=np.stack([I,I*[-1,1,1]],1);return K(grid(P,P[:,:,:2].copy(),GLASS,0,20,True),sweep(p3(full(w,ys,h,None,5,oy)),A((.05,0),(.05,.08),(-.05,.08),(-.05,0)),lod=1))
def small(w,h,l,r):# little town houses for the terraces
    o=K(box(w,h,l,.06,STONE,0));P=np.array([[[-w/2-.2,h-.1,z],[0,h+r,z],[w/2+.2,h-.1,z]] for z in(-l/2-.2,l/2+.2)]);o.append(grid(P,np.array([[[-r,z],[0,z],[r,z]] for z in(0,l)]),ROOF,0,10))
    for s in(1,-1):q=A([-w/2,h-.1,s*l/2],[w/2,h-.1,s*l/2],[0,h+r,s*l/2]);o.append(Mesh(q,[[0,1,2]] if s>0 else [[1,0,2]],q[:,:2],STONE,0));o.add(K(pane(w*.24,h*.62,h*.2,h*.28)).at(z=s*l/2,a=0 if s>0 else pi))
    for s in(1,-1):
        for q in(-.25,.25):o.add(K(pane(w*.2,h*.62,h*.2,h*.28)).at(z=w/2).at(a=s*pi/2,z=q*l))
    return o
def keep(foot=26):# five rings of white walls, each higher than the last, and a tower that touches the clouds
    LQ[0]=1
    o=Kit();rng=np.random.default_rng(3);R=[15,12.4,9.9,7.5,5.2];y=0
    for i,r in enumerate(R):
        f=foot if i==0 else 7.5;o.add(lathe([(r*1.10,y-f),(r*1.035,y-1.),(r,y+5.4)],72,STONE,0,38,uR=r),ring(r,y+4.7,CORN(.42,.7)),ring(r,y+3.9,BAND(.05,.35),m=INLAY),crenel(r+.3,y+5.35,int(r*4.4),1.05,.55,.42),lathe([(r+.3,y+5.4),(0,y+5.4)],64,TRIM,0,30))
        m=int(r*1.15)
        for k in range(m):
            a=(k+.5*(i%2))/m*TAU
            if k%3==0:o.add(K(lathe([(.95,-f),(.95,6.3),(1.25,7.),(1.25,7.7),(0,7.7)],14,STONE,0,30),cone(1.2,7.6,3.4,14,.2),finial(10.8,.4,False)).at(y=y,z=r+.15).at(a=a))
            elif i:o.add(K(window(.8,2.5,.9,None,.9,-.05,.14,1,GLASS,1,False)).at(z=0).bend(r+.02).at(a=a,y=y+.3))
        if i<4:
            n=int(r*2.);
            for k in range(n):
                a=(k+.5)/n*TAU+i;o.add(small(1.7+rng.random()*.5,1.9+rng.random()*1.6,2.+rng.random()*.6,1.5+rng.random()).at(z=(r+R[i+1])/2+.05).at(a=a,y=y+5.4))
        y+=5.4
    o.add(K(wall(6.6,9.5,3.6,4.4,2.7,None,1.6),window(3.6,4.4,2.7,None,0,1.2,.4,1,WOOD),box(8.2,.8,2.6,.1,TRIM,0,9.5)).at(z=15.4,y=-.3))
    t,y=elf.tower([(4.2,9,10),(3.5,9,10)],y,10,door=None,win=lambda W,H:(W*.4,H*.5,H*.2,H*.18));o.add(t,crown(3.5,y+.5,16,1.2));y+=.5
    for k in range(6):o.add(buttress(4.1,27+11,5.9,27+4.5,.42,1).at(a=(k+.5)/6*TAU))
    t,y=elf.tower([(2.3,6.5,8)],y,8,door=None);o.add(t,balcony(2.3,y,.8,12),arcade(2.1,y+.1,3.,8,col=.13,t=.25),crystal(y+.8,.9),ring(2.1,y+3.,CORN(.3,.4)),cone(2.35,y+3.4,13,24,.4,rib=8),finial(y+16,1.7));return o
# ---- pieces for your own kingdom ----
def _teeth(o,L,y,z):
    o.add(box(L,.42,.34,.03,STONE,0,y).at(z=z),box(L,.1,.42,.02,TRIM,0,y+.42).at(z=z))
    for i in range(5):o.add(box(.92,.78,.36,.05,STONE,0,y+.5).at(x=-L/2+L/5*(i+.5),z=z),box(1.02,.12,.46,.03,TRIM,1,y+1.26).at(x=-L/2+L/5*(i+.5),z=z))
elf.top_=_teeth
cwall,wgate,bed=elf.cwall,elf.wgate,elf.bed
def wtower():
    o=Kit();o.add(lathe([(2.9,-3),(2.7,.3),(2.35,1.),(2.2,1.3)],36,STONE,0,30,uR=2.2));t,y=elf.tower([(2.1,6.4,8)],.4,8,door=0);o.add(t,crown(2.0,y+.4,14));y+=.4;o.add(arcade(1.45,y,2.5,8,col=.12,t=.25),crystal(y+.5,.55),ring(1.45,y+2.4,CORN(.2,.3)),_bell(1.75,y+2.7,5.6,8),finial(y+8.1,.8));return o
elf.wtower=wtower
