# star.py : the star elves. Pearl stone, spires that twist like shells, rings of light that float.
import elf,kit
from kit import *
COL=[(.74,.70,.86),(.84,.80,.95),(.85,.80,.95),(.20,.10,.42),(.75,.55,1),(.6,.9,1),(.14,.09,.2),(.4,.9,1)]
KD[0]='keel'
_bell=kit.bell
def bell2(R,y,h,n=8,**k):
    k=dict(k);k['twist']=k.get('twist',1.15);k['tip']=k.get('tip',.5)*1.5;k['pw']=k.get('pw',1.9)+.35;k['scoop']=.2;return _bell(R,y,h*1.18,n,**k)
_fin=kit.finial
def fin2(y,s=1,gem=True,m=GOLD):# a crescent that holds a star
    a=np.linspace(-2.45,2.45,18);r=.62*s;c=y+1.35*s;P=np.c_[np.sin(a)*r,c-np.cos(a)*r,a*0];o=K(lathe([(.17*s,y),(.2*s,y+.06*s),(.07*s,y+.3*s),(.05*s,y+.75*s)],8,m,1),tube(P,.012*s+.075*s*np.cos(a/2.45*pi/2)**1.2,6,m,1))
    if gem:o.add(crystal(c-.55*s,.42*s))
    return o
def halo(R,y,tilt=.22,n=8,w=.11):# a ring that floats around a spire, with shards of crystal
    a=np.linspace(0,TAU,49);o=K(tube(np.c_[np.sin(a)*R,a*0,np.cos(a)*R],w,7,GOLD,0),tube(np.c_[np.sin(a)*R*1.05,a*0,np.cos(a)*R*1.05],w*.35,5,INLAY,0))
    for k in range(n):o.add(crystal(-w*4,w*3.2).at(z=R).at(a=k/n*TAU))
    c,q=cos(tilt),sin(tilt);return o.map(lambda P:np.c_[P[:,0],P[:,1]*c-P[:,2]*q+y,P[:,1]*q+P[:,2]*c])
_keel=kit.keel
def _long(W,L,y,h,eave=.45,**k):k.update(sag=.9,up=k.get('up',.7)*2.1,pw=1.9);return _keel(W,L,y,h*1.1,eave*1.2,**k)
elf.bell=bell2;elf.finial=fin2;elf.keel=_long
cot,longhouse,balus,lamp,bridge=elf.cot,elf.longhouse,elf.balus,elf.lamp,elf.bridge
stairs,stall,forge,board=elf.stairs,elf.stall,elf.forge,elf.board
def towerhouse():return elf.towerhouse().add(halo(2.2,12.6,.2,6,.07))
def watch():return elf.watch().add(halo(1.6,21.2,-.25,6,.07))
def pavil():return elf.pavil().add(halo(2.3,8.6,.18,8,.08))
def gate():return elf.gate().add(K(halo(.95,0,pi/2,6,.05)).at(y=6.0))
def fountain():return elf.fountain().add(halo(.9,2.9,.3,5,.045))
def greathall():return elf.greathall().add(halo(1.7,23.5,.2,6,.08).at(5.9,0,9.2),halo(1.7,23.5,-.2,6,.08).at(-5.9,0,9.2))
def spire(R=4.2,H=36,n=8):return elf.spire(R,H,n,21).add(halo(R*1.35,H+15.5,.2,10,.2),halo(R*.95,H+20.5,-.28,8,.15))
def keep():return elf.keep().add(halo(8.6,33.5,.16,14,.3),halo(5.6,39,-.22,10,.22),halo(3.2,49,.25,8,.14))
# ---- pieces for your own kingdom ----
cwall,bed=elf.cwall,elf.bed
def wtower():return elf.wtower().add(halo(2.5,16.4,.2,8,.1))
def wgate():return elf.wgate().add(halo(2.5,16.4,.2,8,.1).at(4.6),halo(2.5,16.4,-.2,8,.1).at(-4.6))
