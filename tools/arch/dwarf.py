# dwarf.py : the deep smiths. Everything heavy, slanted and cut with sharp edges, with molten metal running through it.
from kit import *
COL=[(.20,.17,.17),(.30,.26,.25),(.75,.42,.14),(.14,.12,.13),(1,.45,.1),(1,.35,.05),(.12,.07,.05),(1,.33,.05)]
def slab(w,h,d,b=.0,top=None,m=STONE,lod=0,y=0,ch=.07):# a block that gets narrower towards the top, edges cut
    tw,td=top if top else(w-2*b,d-2*b);o=[]
    def loop(w,d,c,y):x,z=w/2,d/2;return[[-x+c,y,-z],[x-c,y,-z],[x,y,-z+c],[x,y,z-c],[x-c,y,z],[-x+c,y,z],[-x,y,z-c],[-x,y,-z+c],[-x+c,y,-z]]
    P=np.array([loop(w,d,ch*2,y),loop(tw,td,ch*2,y+h-ch),loop(tw-2*ch,td-2*ch,ch*2,y+h)]);u=clen(P[0]);G=grid(P,np.stack(np.broadcast_arrays(u[None],A(y,y+h-ch,y+h)[:,None]),2),m,lod,15,True);t=P[2][:-1];return K(G,Mesh(t,[(0,i+1,i) for i in range(1,7)],t[:,[0,2]],m,lod,15))
def frame(w,ys,h,s,out,lod=0,z=0,m=TRIM):return sweep(p3(full(w,ys,h,'step'),z),A((s/2,0),(s/2,out*.7),(s*.28,out),(-s*.28,out),(-s/2,out*.7),(-s/2,0)),m=m,lod=lod,crease=15)
def door(w,H,n=3,m=WOOD,z=0,lod=0):# a gate inside a gate inside a gate
    o=Kit();ys=H*.62;h=H*.38
    for i in range(n):k=1+i*.24;o.add(frame(w*k+.0,ys*(1+i*.02),h*(1+i*.34)+0,.24*w/2.2+.06,.16+i*.14,lod,z,TRIM if i%2==0 else TRIM));
    o.add(frame(w*1.115,ys*1.01,h*1.16,.05,.24,1,z,GOLD));c=full(w,ys,h,'step');P=np.stack([p3(c[:len(c)//2+1],z+.03),p3(c[:len(c)//2+1]*[-1,1],z+.03)],1);o.append(grid(P,P[:,:,:2].copy(),m,0,15,True))
    if m==WOOD:
        for s in(1,-1):
            for k in range(4):y=H*(.14+.2*k);o.add(slab(w*.36,.09,.1,0,None,GOLD,1).at(s*w*.24,y,z+.06))
        o.add(sweep(A((0,0,z+.04),(0,H*.98,z+.04)),ROLL(.09,.06,3),m=GOLD,lod=1))
    return o
def slot(w,h,z=0,m=GLASS,lod=1):# a narrow window with a slanted head
    q=A([w/2,0],[w/2,h*.8],[0,h],[-w/2,h*.8],[-w/2,0]);o=K(Mesh(p3(q,z+.02),[[0,1,2],[0,2,4],[2,3,4]],q,m,0,10));o.add(sweep(p3(np.r_[q,q[:1]*[1,1]],z)[:-1],A((.09,0),(.06,.14),(-.06,.14),(-.09,0)),m=TRIM,lod=lod,closed=True,crease=15));return o
def zig(L,y,h=.42,z=0,n=None,m=GOLD,lod=1,w=.07):# a zigzag band
    n=n or max(3,int(L/h/1.1));x=np.linspace(-L/2,L/2,2*n+1);P=np.c_[x,y+h*(np.arange(2*n+1)%2),np.full(2*n+1,z)];return sweep(P,ROLL(w,.05,3),m=m,lod=lod,crease=15)
def lava(L,y,h=.28,z=.02):return Mesh(A([-L/2,y,z],[L/2,y,z],[L/2,y+h,z],[-L/2,y+h,z]),[[0,1,2],[0,2,3]],A([0,0],[L,0],[L,h],[0,h]),INLAY,0)
four=lambda f,a=(0,1,2,3):K([K(f).at(a=k*pi/2) for k in a])
def stepped(w,d,y,n=4,h=1.1,ins=.8,m=ROOF,gold=True):# a roof like a stair
    o=Kit()
    for i in range(n):
        a,b=w-2*ins*i,d-2*ins*i
        if min(a,b)<.4:break
        o.add(slab(a,h*.45,b,0,None,TRIM,0,y),slab(a-.2,h*.6,b-.2,ins*.72,None,m,0,y+h*.45));
        if gold:
            for k,(L,D) in enumerate(((a,b),(b,a),(a,b),(b,a))):o.append(K(lava(L-.5,y+h*.10,h*.2,D/2+.012)).at(a=k*pi/2)[0]) if i%2==0 else None
        y+=h
    return o,y
def beacon(y,s=1.):return K(slab(1.1*s,.5*s,1.1*s,-.18*s,None,GOLD,0,y),lathe([(0,y+.35*s),(.5*s,y+.7*s),(.3*s,y+1.5*s),(0,y+2.3*s)],5,GLOW,0,8),*[K(slab(.16*s,1.5*s,.3*s,.03*s,None,TRIM,0,y+.4*s)).at(z=.72*s).at(a=k*pi/2+pi/4) for k in range(4)])
def cot():
    o=K(slab(9.4,3.2,9.4,.1,None,TRIM,0,-3),slab(8,4.6,8,.75,None,STONE,0,.2));b=.75/4.6
    f=K(door(1.9,2.9),slab(3.6,.5,1.0,0,None,TRIM,0,3.75).at(z=.1)).at(z=3.98);w=K(slot(.6,1.9).at(-2.0,1.1,3.86),slot(.6,1.9).at(2.0,1.1,3.86),slot(.6,1.9).at(0,1.1,3.86));o.add(f,K(slot(.5,1.7).at(-2.6,1.2,3.86),slot(.5,1.7).at(2.6,1.2,3.86)));o.add(four(w,(1,2,3)))
    for k in range(4):o.add(K(slab(1.35,5.6,1.35,.22,None,TRIM,0,-.2),slab(1.3,.5,1.3,.42,None,GOLD,0,5.4)).at(3.7,0,3.7).at(a=k*pi/2))
    r,y=stepped(7.4,7.4,4.8,4,1.0,.8);o.add(r,beacon(y,.75),four(K(zig(5,4.15,.36,3.34))));return o
def longhouse():
    W,L,H=7.4,11,5.;o=K(slab(W+2,3.2,L+2,.1,None,TRIM,0,-3),slab(W+.9,H,L+.6,.45,None,STONE,0,.2))
    for s in(1,-1):
        for i in range(5):z=-L/2+.6+i*(L-1.2)/4;o.add(K(slab(1.2,H+.6,1.5,.16,None,TRIM,0,0),slab(1.2,.8,1.4,.36,None,GOLD,0,H+.6)).at(s*(W/2+.55),0,z))
        for i in range(4):z=-L/2+.6+(i+.5)*(L-1.2)/4;o.add(slot(.7,2.4).at(z=W/2+.36,y=1.2).at(a=s*pi/2,z=z))
        # roof slabs, thick and heavy
        for i in range(5):x0=(W/2+.9)*(1-i/5);x1=(W/2+.9)*(1-(i+1)/5);y0=H+.3+i*1.05;P=np.array([[[x0*s,y0,-L/2-.7],[x0*s,y0,L/2+.7]],[[x0*s,y0+.32,-L/2-.7],[x0*s,y0+.32,L/2+.7]],[[x1*s,y0+1.15,-L/2-.7],[x1*s,y0+1.15,L/2+.7]]]);o.append(grid(P,np.stack([P[:,:,2],np.repeat(A(0,.32,1.7)[:,None],2,1)],2),ROOF,0,15,s<0))
        q=A([-(W/2+.7),H+.1,0],[W/2+.7,H+.1,0],[0,H+5.5,0]);o.add(K(Mesh(q,[[0,1,2]],q[:,:2],STONE,0)).at(z=s*(L/2+.12),a=0 if s>0 else pi));e=K(sweep(A((W/2+1.05,H+.05,0),(0,H+5.75,0),(-W/2-1.05,H+.05,0)),A((.32,-.3),(.32,.32),(-.2,.42),(-.32,.3),(-.32,-.3)),m=TRIM,lod=0,crease=15),sweep(A((W/2+.3,H+.2,.25),(0,H+4.9,.25),(-W/2-.3,H+.2,.25)),ROLL(.12,.1,3),m=GOLD,lod=1,crease=15),slot(1.2,2.6,.0).at(0,H+.9,.05),slot(.6,1.3).at(-1.5,H+.8,.05),slot(.6,1.3).at(1.5,H+.8,.05)).at(z=L/2+.2);o.add(e.at(a=0 if s>0 else pi))
    o.add(slab(.7,.55,L+2.2,.12,None,GOLD,0,H+5.55),K(door(2.4,3.5)).at(z=L/2+.32),K(slot(.7,2.4).at(-2.7,1.2),slot(.7,2.4).at(2.7,1.2)).at(z=L/2+.22),K(slot(1.,3.).at(0,1.2),slot(.7,2.4).at(-2.4,1.2),slot(.7,2.4).at(2.4,1.2)).at(z=L/2+.22).at(a=pi));c=K(slab(1.7,H+7,1.7,.25,None,TRIM,0,0),beacon(H+7,.8)).at(-2.2,0,-L/2+2.2);o.add(c);return o
def sqtower(w,H,y0=0,tiers=2,foot=1,top=1.,win=.6,cr=True):
    o=Kit();y=y0;o.add(slab(w*1.24+foot*.12,foot,w*1.24+foot*.12,foot*.06,None,STONE,0,y-foot));o.add(slab(w*1.24,.5,w*1.24,.1,None,TRIM,0,y))
    for i in range(tiers):
        h=H/tiers;b=w*.045;o.add(slab(w,h,w,b,None,STONE,0,y));f=Kit()
        for s in(-1,1):f.add(slot(w*.11*win/.6,h*.55).at(s*w*.17,y+h*.2,w/2-b*.45))
        f.add(lava(w*.62,y+h*.86,h*.045+.05,w/2-b*.8),zig(w*.66,y+h*.08+.3,w*.06,w/2-b*.12,None,GOLD,1,.03+w*.008));o.add(four(f))
        for k in range(4):o.add(K(slab(w*.24,h+.0,w*.24,w*.02,None,TRIM,0,y)).at(w*.44-b*.3,0,w*.44-b*.3).at(a=k*pi/2))
        y+=h;o.add(slab(w*1.12-2*b,w*.09,w*1.12-2*b,-w*.03,None,TRIM,0,y),slab(w*1.18-2*b,w*.06,w*1.18-2*b,0,None,GOLD if i==tiers-1 else TRIM,0,y+w*.09));y+=w*.15;w=w*.88
    if cr:
        for k in range(4):o.add(K(slab(w*.26,w*.42,w*.26,w*.04,None,TRIM,0,y)).at(w*.44,0,w*.44).at(a=k*pi/2),K(slab(w*.18,w*.24,w*.14,w*.02,None,TRIM,0,y)).at(z=w*.5).at(a=k*pi/2))
    return o,y,w
def towerhouse():
    o=K(slab(8.,3.2,8.,.1,None,TRIM,0,-3));t,y,w=sqtower(5.2,8.6,.2,2,.5);o.add(t,K(door(1.6,2.5)).at(z=2.62,y=.2));r,y=stepped(w*.94,w*.94,y,4,.95,.55);o.add(r,beacon(y,.8));t,y,w=sqtower(2.2,5.4,.2,1,.5);r,y2=stepped(w*.95,w*.95,y,2,.7,.45);o.add(K(t,r,beacon(y2,.45)).at(-3.2,0,-2.2));return o
def watch():t,y,w=sqtower(3.4,12.5,.1,3,1.2);return K(t,K(door(1.3,2.2,2)).at(z=1.75,y=.2),slab(w*.8,.5,w*.8,.1,None,TRIM,0,y),beacon(y+.4,1.7))
def pavil():
    o=K(slab(9,3.2,9,.1,None,TRIM,0,-2.95));
    for k in range(4):o.add(K(slab(1.5,4.4,1.5,.16,None,STONE,0,.2),slab(1.9,.5,1.9,.12,None,GOLD,0,.2),slab(1.3,.9,1.3,-.35,None,TRIM,0,4.1)).at(3.0,0,3.0).at(a=k*pi/2),K(slab(6,1.0,1.1,0,None,TRIM,0,5.0),zig(4.6,5.25,.45,.56),frame(3.9,3.3,1.7,.3,.3,0,.4)).at(z=3.0).at(a=k*pi/2))
    r,y=stepped(8.2,8.2,5.95,5,.8,.8);return o.add(r,beacon(y,.8))
def fountain():
    o=K(slab(3.4,1.,3.4,-.05,None,TRIM,0,-.6));o.append(Mesh(A([-1.45,.42,-1.45],[1.45,.42,-1.45],[1.45,.42,1.45],[-1.45,.42,1.45]),[[0,2,1],[0,3,2]],A([0,0],[3,0],[3,3],[0,3]),INLAY,0));o.add(four(K(slab(3.5,.4,.36,.04,None,TRIM,0,.35)).at(z=1.6)),slab(.8,1.5,.8,.14,None,STONE,0,.3),beacon(1.7,.55));return o
def gate(W=6.6):
    o=Kit()
    for s in(1,-1):t,y,w=sqtower(2.3,6.6,0,2,1.2);o.add(K(t,beacon(y,.75)).at(x=s*(W/2+.9)))
    for i,(w,y,d) in enumerate(((W+.6,5.1,1.7),(W*.82,5.95,1.5),(W*.6,6.75,1.3),(W*.34,7.55,1.1))):o.add(slab(w,.86,d,.06,None,TRIM if i%2==0 else STONE,0,y))
    for s in(1,-1):
        e=K(frame(5.2,3.3,2.,.5,.35,0,.55),frame(4.6,3.2,1.75,.1,.42,1,.62,GOLD),zig(5.6,5.3,.42,.87),lava(3.4,6.28,.26,.76));o.add(e.at(a=0 if s>0 else pi));o.add(K(slab(1.15,.8,1.2,0,(.9,1.),STONE,0,4.35)).at(x=s*2.35))
    return o.add(beacon(8.4,.9))
def balus(L=4.6):
    o=K(slab(L,1.5,.8,.12,None,STONE,0,-.4),slab(L+.05,.24,.9,0,None,TRIM,0,1.1),*[K(slab(.55,.42,.62,.06,None,TRIM,0,1.34)).at(x=-L/2+L*(i+.5)/4) for i in range(4)],K(zig(L*.8,.35,.36,.40)),K(zig(L*.8,.35,.36,.40)).at(a=pi))
    for s in(1,-1):o.add(K(slab(.95,2.5,.95,.1,None,TRIM,0,-.5),slab(.8,.4,.8,.3,None,GOLD,0,2.)).at(x=s*L/2))
    return o.add(beacon(2.2,.3).at(x=-L/2))
def lamp():return K(slab(.55,.5,.55,.08,None,TRIM,0,0),slab(.2,2.6,.2,.03,None,GOLD,0,.4),slab(.16,.14,1.1,0,None,GOLD,0,2.85).at(z=.35),slab(.34,.5,.34,.0,None,GLOW,0,2.2).at(z=.72),slab(.5,.1,.5,.02,None,GOLD,0,2.12).at(z=.72),slab(.52,.24,.52,.2,None,GOLD,0,2.7).at(z=.72))
def greathall():# a stair of giant stone blocks around a gate of nested frames
    W,L=13,20;o=K(slab(W+3,3.3,L+4,.2,None,TRIM,0,-3))
    for i,(w,h,l,y) in enumerate(((W,6.4,L,.3),(W-3,3.4,L-3,6.7),(W-6,2.8,L-6,10.1),(W-9,2.4,L-9,12.9))):
        o.add(slab(w,h,l,.4,None,STONE,0,y),slab(w-.3,.45,l-.3,-.1,None,TRIM,0,y+h-.35),slab(w-.9,.25,l-.9,0,None,GOLD,0,y+h+.08))
        for s in(1,-1):
            n=max(2,int(l/3))
            for k in range(n):z=-l/2+l*(k+.5)/n;o.add(slot(.8,h*.55).at(z=w/2-.12,y=y+h*.18).at(a=s*pi/2,z=z));o.add(K(slab(1.1,h+.5,1.2,.18,None,TRIM,0,y-.3)).at(s*(w/2+.12),0,-l/2+l*k/n+.4))
            o.append(K(lava(w*.72,y+h*.86,.3,l/2-.3)).at(a=0 if s>0 else pi)[0])
    for s in(1,-1):t,y,w=sqtower(3.4,14,0,3,1.2);o.add(K(t,beacon(y,1.4)).at(s*6.4,0,9.6))
    o.add(K(door(3.6,5.2,5)).at(z=9.95,y=.3),slab(9.4,1.1,2.4,.1,None,TRIM,0,8.6).at(z=9.6),zig(8,8.85,.55,10.75),K(slot(1.6,3.2,.1)).at(0,10.3,8.35),beacon(15.3,2.2));return o.add(K(steps(7,3,.13,.45)).at(z=11.4))
def spire(foot=26):
    t,y,w=sqtower(9,40,0,4,foot,win=.5);r,y=stepped(w*.95,w*.95,y,4,1.9,.75);o=K(t,r,beacon(y,2.8))
    for k in range(4):t,y,w=sqtower(2.6,15,0,2,foot*.8);o.add(K(t,beacon(y,1.1)).at(4.9,0,4.9).at(a=k*pi/2))
    return o
def keep(foot=26):# the mountain gate: a giant face of stone, with a door that is thirty meters high
    o=Kit();o.add(slab(46,foot+2,20,.8,None,STONE,0,-foot))
    for i,(w,h,d) in enumerate(((40,16,17),(32,12,14),(24,10,11),(15,8,8.5),(8,6,6))):
        y=[2,18,30,40,48][i];o.add(slab(w,h,d,1.,None,STONE,0,y),slab(w-1.4,1.1,d-1.4,-.35,None,TRIM,0,y+h-1.),slab(w-1.8,.5,d-1.8,0,None,GOLD,0,y+h+.05));n=int(w/5)
        for s in(1,-1):
            for k in range(n):
                x=(k+.5)/n*(w/2-5)+5.2 if i<3 else (k+.5)/n*(w/2-1.4)+.7
                if i<3 or k<2:o.add(K(slot(1.3,h*.52,0,GLASS,0)).at(s*x,y+h*.2,d/2-.42))
            o.add(K(slab(2.8,h+2.2,2.8,.35,None,TRIM,0,y-.5),beacon(y+h+1.7,1.5 if i<4 else 1.)).at(s*(w/2-1),0,d/2-1.2),K(lava(d*.6,y+h*.84,.6,w/2-.86)).at(a=s*pi/2))
        o.append(lava(w*.8,y+h*.85,.6,d/2-.84));o.add(zig(w*.8,y+h*.93,.9,d/2-.9,None,GOLD,0,.2)) if i in(1,2) else None
    for s in(1,-1):t,y,w=sqtower(7,34,0,3,foot,win=.5);o.add(K(t,beacon(y,2.6)).at(s*21.5,0,5))
    o.add(K(door(8,19,5)).at(z=8.4,y=2),beacon(54.5,3.2));return o.add(K(steps(16,9,.24,.7)).at(z=9.6,y=0))
def bridge(L=16,W=3.4):
    o=K(slab(L,.7,W,0,None,STONE,0,-.35))
    for s in(1,-1):
        o.add(K(slab(L,.95,.35,.02,None,TRIM,0,.3)).at(z=s*(W/2-.15)),K(zig(L*.95,.5,.42,.2)).at(z=s*(W/2-.15),a=0 if s>0 else pi))
        for i in range(5):o.add(slab(L*.15-i*.36,.8+.01,W-.3,0,None,STONE,0,-.35-(i+1)*.8).at(x=s*(L/2-(L*.15-i*.36)/2)))
        for i in range(3):o.add(K(slab(.6,1.6,.6,.06,None,TRIM,0,.2),slab(.5,.3,.5,.2,None,GOLD,0,1.8)).at((i-1)*L*.42,0,s*(W/2-.1)))
    return o
def stairs(W=7,up=6,n=30,run=.36):
    o=Kit();r=up/n;L=n*run
    for i in range(n):o.add(slab(W,r+.25,run+.04,0,None,TRIM,0,i*r-.25,.02).at(z=-(i+.5)*run))
    for s in(1,-1):
        for k in range(6):t=(k+.5)/6;o.add(K(slab(1.5,2.6+.0,L/6+.12,.06,None,STONE,0,up*t-1.6),slab(1.6,.25,L/6+.2,0,None,TRIM,0,up*t+1.)).at(s*(W/2+.7),0,-L*t))
        for k in(0,1):o.add(K(slab(1.9,3.4,1.9,.2,None,TRIM,0,-1.),beacon(2.3,.7)).at(s*(W/2+.8),up*k,-L*k+(.6 if k==0 else -.6)))
    return o
def stall():
    o=K(slab(3.8,.95,.8,-.08,None,TRIM,0,0),slab(4.1,.14,1.,0,None,GOLD,0,.95))
    for x in(-1.8,1.8):
        for z in(-1.7,.2):o.add(slab(.34,2.6,.34,.03,None,TRIM,0,0).at(x,0,z))
    r,y=stepped(4.6,2.9,2.55,3,.42,.5);o.add(K(r).at(z=-.75),K(zig(3.4,2.2,.3,.36)));return o.at(z=.3)
def forge():
    o=K(slab(3.2,1.1,2.4,.12,None,STONE,0,0),slab(3.3,.18,2.5,0,None,GOLD,0,1.05),lathe([(.8,1.2),(.6,1.4),(.3,1.5),(0,1.55)],8,GLOW,0,10))
    for x in(-1.3,1.3):
        for z in(-.9,.9):o.add(slab(.4,1.7,.4,.03,None,TRIM,0,1.2).at(x,0,z))
    o.add(slab(3.4,.5,2.6,.05,None,TRIM,0,2.8),slab(3.,1.6,2.3,.75,None,ROOF,0,3.3),slab(1.1,2.8,.9,.1,None,STONE,0,4.4),slab(1.2,.25,1.,0,None,GOLD,0,7.1),K(lava(2.6,2.9,.25,1.29)),K(lava(2.6,.3,.25,1.2)));return o
def board():
    o=K(slab(3.2,.3,1.1,.04,None,TRIM,0,-.1),slab(2.7,1.7,.2,0,None,WOOD,0,.7))
    for s in(1,-1):o.add(slab(.5,3.,.5,.06,None,TRIM,0,0).at(x=s*1.45))
    o.add(slab(3.7,.4,.8,.05,None,TRIM,0,2.7),slab(2.6,.4,.6,.1,None,GOLD,0,3.1));
    for i in range(6):o.add(box(.46,.55,.03,.005,TRIM,1).at(-.75+(i%3)*.75,.85+.74*(i//3),.115))
    return o
# ---- pieces for your own kingdom ----
def cwall(L=8,H=4.4,t=1.6):# giant blocks, a molten band and stepped teeth on top
    o=K(box(L,3.4,t+1.3,.02,STONE,0,-2.6),box(L,.26,t+1.45,.02,TRIM,0,.8),box(L,H-1.0,t,.02,STONE,0,1.0));f=K(lava(L,H-.62,.24,t/2+.02),zig(L-.02,1.35,.5,t/2,6,GOLD,1,.09))
    for x in(-L/4,L/4):f.add(K(slab(1.05,H-1.05,.75,.12,None,TRIM,0,1.0)).at(x=x,z=t/2),K(slot(.34,1.5,0)).at(x=x,y=2.0,z=t/2+.30))
    f.add(K(slot(.42,1.5,0)).at(x=0,y=2.1,z=t/2-.0));o.add(f,f.at(a=pi),box(L,.4,t+.6,.03,TRIM,0,H-.2))
    for s in(1,-1):
        for i in range(4):x=-L/2+2*(i+.5);o.add(box(1.1,.95,.42,.04,STONE,0,H+.2).at(x=x,z=s*(t/2+.08)),box(.6,.3,.44,.03,TRIM,0,H+1.15).at(x=x,z=s*(t/2+.08)))
        o.add(box(L,.4,.3,.03,TRIM,0,H+.2).at(z=s*(t/2+.08)))
    return o
def wtower():t,y,w=sqtower(4.1,7.6,.1,2,1.4);return K(t,four(K(door(1.2,2.1,2)).at(z=2.13,y=.2),(0,)),slab(w*.8,.5,w*.8,.1,None,TRIM,0,y),beacon(y+.4,1.5))
def wgate(W=5.2):
    o=Kit();T=wtower();o.add(T.at(x=4.5),T.at(x=-4.5));y=5.0
    for i,(w,d) in enumerate(((6.4,3.0),(5.0,2.6),(3.6,2.2),(2.2,1.8))):o.add(slab(w,.95,d,.07,None,TRIM if i%2==0 else STONE,0,y));y+=.95
    for s in(1,-1):e=K(frame(W-.4,3.1,1.9,.55,.4,0,1.15),frame(W-1.0,3.0,1.65,.1,.46,1,1.2,GOLD),zig(5.4,5.25,.42,1.5),lava(4.0,6.28,.28,1.31));o.add(e.at(a=0 if s>0 else pi));o.add(K(slab(1.2,.8,2.3,0,(.95,2.1),STONE,0,4.25)).at(x=s*2.45))
    return o.add(beacon(y,1.1))
def bed():return K(slab(4.7,1.3,4.7,.1,None,STONE,0,-.85),slab(4.9,.2,4.9,.02,None,TRIM,0,.34),four(K(lava(3.6,.1,.18,2.33))),slab(.8,1.,.8,.1,None,TRIM,0,.4),beacon(1.4,.5))
