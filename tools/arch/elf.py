# elf.py : the river elves. Pale stone, pointed arches, roofs like closed flowers, gold ribs.
from kit import *
def tower(tiers,y=0,n=8,kind=None,win=None,balc=True,door=0,foot=0,lace=2,gold=True):# tiers: (radius, height, windows)
    o=Kit()
    if foot:R=tiers[0][0];o.add(lathe([(R*1.3,y-foot),(R*1.14,y-foot*.35),(R*1.03,y-.6),(R+.02,y)],n*4,STONE,0,38,uR=R))
    for i,(R,H,m) in enumerate(tiers):
        o.add(drum(R,y,H,m,kind,door=door if i==0 else None,lace=lace,gold=gold,win=win(TAU*R/m,H) if win else None));y+=H
        if i<len(tiers)-1:
            r2=tiers[i+1][0]
            if balc and R-r2>.45:o.add(lathe([(R+.3,y),(R+.3,y+.02),(r2-.05,y+.06)],n*4,TRIM,0),rail(R+.12,y,m*3,gold=gold))
            else:o.add(lathe([(R+.3,y),(r2-.05,y+.45)],n*4,TRIM,0))
            if r2>R-.05:o.add(balcony(r2-.1,y+.3,.9,m,gold))
    return o,y
def cot():# round flower house with a porch of arches
    o=Kit();o.add(lathe([(5.1,-3),(5.1,.12),(5.0,.2),(0,.2)],48,TRIM,0,30));o.add(drum(3.3,.2,4.3,8,door=0,corn=.2,pil=.1));o.add(arcade(4.45,.2,3.7,12,col=.13));o.add(ring(4.45,3.72,CORN(.28,.42)))
    o.add(bell(4.75,4.05,4.1,8,tip=.6,pw=1.35,crown=.27,rows=16),leafring(4.62,3.4,24,.42,.16))
    o.add(drum(1.3,7.6,1.9,8,win=(.55,.75,.5,.3),pil=.05,base=.12,corn=.16,lace=0,t=.15),bell(1.62,9.45,3.3,8,tip=.3,eave=.18,rib=.04,rows=16,seg=6),finial(12.5,.62))
    return o.add(steps(2.2,1,.2,.4).at(z=5.0))
def hall_(W=7,L=10,H=5.2,h=5.6,bays=4,y0=.2):# long house: a roof like a boat, big windows at both ends
    o=Kit();o.add(box(W+1.2,3.2,L+1.2,.08,TRIM,0,-3.));bw=L/bays
    for s in(1,-1):
        for i in range(bays):o.add(K(wall(bw,H,bw*.46,2.5,1.3,None,.35,0,.9,back=False),window(bw*.46,2.5,1.3,None,.9),sill(bw*.46+.4,.9)).at(x=-L/2+bw*(i+.5)).at(a=s*pi/2,x=s*W/2,y=y0))
        for i in range(bays+1):o.add(buttress(W/2+.1,H*.93,W/2+1.05,H*.5,.26,1,0 if i in(0,bays) else 0).at(a=s*pi/2,z=(-L/2+bw*i)*1.,y=y0-.05))
        # the end wall follows the roof
        t=np.linspace(0,1,14);x=(W/2)*((1-t)**1.55*.62+(1-t)*.38)*.99;yy=H+h*t-.1;e=Kit();P=np.stack([np.c_[x,yy,x*0],np.c_[x*0,yy,x*0],np.c_[-x,yy,x*0]],1);e.append(grid(P,P[:,:,:2].copy(),STONE,0,38,True))
        if s>0:e.add(wall(W,H,1.7,2.3,1.35,None,.35,0,0,back=False),window(1.7,2.3,1.35,None,0,.24,.24,1,WOOD))
        else:e.add(wall(W,H,2.6,2.9,1.7,None,.35,0,.9,back=False),window(2.6,2.9,1.7,None,.9,.24,.2,3))
        if W>5:# ribs, small windows and a band of light on the end walls
            for q in(1,-1):
                for xx in(.30,.497):e.add(K(lathe([(.3,0),(.3,.5),(.2,.7),(.17,H-.5),(.28,H-.15),(.28,H+.1)],10,TRIM,0)).at(x=q*W*xx,z=.05))
                e.add(K(window(W*.085,2.6,1.05,None,1.1,-.03,.13,1),sill(W*.085+.3,1.1)).at(x=q*W*.40));xs=W*.5*((1-.24)**1.55*.62+(1-.24)*.38)
                e.add(K(window(W*.075,H+1.0,.9,None,H+.35,-.03,.12,1)).at(x=q*W*.205))
            e.append(Mesh(A([-W/2,H-.55,.05],[W/2,H-.55,.05],[W/2,H-.25,.05],[-W/2,H-.25,.05]),[[0,1,2],[0,2,3]],A([0,0],[W,0],[W,.3],[0,.3]),INLAY,0))
        k=W/7;e.add(window(1.7*k,H+1.5*k,1.5*k,None,H+.35,-.03,.17,2 if W<9 else 3),sweep(A((-W/2-.05,H-.1,0),(W/2+.05,H-.1,0)),CYM(.34,.22),lod=1));o.add(e.at(z=s*L/2,a=0 if s>0 else pi,y=y0))
    o.add(keel(W,L+1.1,y0+H-.12,h,.55));return o
def longhouse():
    o=hall_();
    # a slim bell tower on one side
    t,y=tower([(1.25,8.6,6),(1.0,2.2,6)],-.6,6,door=None);o.add(K(t,bell(1.35,y,5.2,6,tip=.35,eave=.22,rib=.05,seg=8),finial(y+4.9,.7)).at(-4.5,0,-3.4));o.add(steps(2.6,2,.12,.34).at(z=5.6));return o
def towerhouse():# a home that grew upwards
    o=Kit();o.add(lathe([(3.9,-3),(3.9,.1),(3.8,.18),(0,.18)],40,TRIM,0,30));t,y=tower([(2.7,4.2,8),(2.3,3.6,8)],.18,8);o.add(t);o.add(balcony(2.35,4.5,.85,12));o.add(bell(2.85,y,5.6,8,tip=.55,rows=20),finial(y+5.3,.8))
    t,y2=tower([(.95,10.4,5),(.85,1.9,6)],-.6,5,door=None);o.add(K(t,bell(1.05,y2,3.8,6,tip=.28,eave=.18,rib=.04,seg=6,rows=14),finial(y2+3.6,.55)).at(-2.5,0,-1.6))
    for a in(.9,1.9,2.9):o.add(buttress(2.75,4.1,4.3,1.6,.3).at(a=a))
    return o
def watch():# slim guard tower
    o=Kit();o.add(lathe([(2.6,-3),(2.5,.3),(2.1,.55),(1.9,.6)],32,STONE,0,30,uR=2));t,y=tower([(1.7,6.2,6),(1.4,5.4,6)],.4,6);o.add(t,balcony(1.42,y-.1,1.0,12));o.add(arcade(1.75,y,2.9,8,col=.1,t=.22),crystal(y+.7,.62),lathe([(.5,y),(.42,y+.3),(.16,y+.45),(.3,y+.62),(0,y+.62)],12,GOLD,1));y+=2.8
    return o.add(ring(1.75,y-.1,CORN(.2,.3)),bell(1.95,y+.1,6.2,8,tip=.5,rows=20,eave=.3),finial(y+6.,.9))
def pavil(R=3.4,n=8,H=4.6):# open garden temple
    o=Kit();o.add(lathe([(R+1.2,-3),(R+1.2,.1),(R+.85,.1),(R+.85,.28),(0,.28)],48,TRIM,0,30));o.add(arcade(R,.28,H,n,col=.16),ring(R,H+.1,CORN(.34,.46)),leafring(R+.1,H-.25,n*3,.4,.15));o.add(bell(R+.35,H+.45,3.9,n,tip=.65,pw=1.5,rows=18),finial(H+4.1,.95));return o
def fountain():
    o=Kit();o.add(lathe([(1.55,-.8),(1.55,.12),(1.4,.2),(1.46,.55),(1.62,.68),(1.62,.78),(1.42,.78),(1.36,.42),(0,.42)],40,TRIM,0,38),lathe([(.3,.4),(.22,.6),(.14,1.),(.2,1.15),(.75,1.5),(.8,1.58),(.7,1.58),(.2,1.32),(0,1.32)],28,TRIM,0,38),lathe([(.1,1.3),(.07,1.7),(.12,1.8),(.36,2.),(.38,2.06),(0,1.98)],16,GOLD,1),crystal(2.0,.3));o.add(leafring(1.5,.2,18,.3,.12));return o
def gate(W=6.6,H=5.6):# two slim towers with a pointed arch of stone lace between them
    o=Kit();ys=H*.50;h=H*.46;R=.72
    for s in(1,-1):
        t,y=tower([(R,H*.62,6),(R*.86,H*.50,6)],0,6,door=None,balc=False,foot=1.);o.add(K(t,arcade(R*.82,y,1.35,6,col=.06,t=.12),crystal(y+.25,.34),ring(R*.82,y+1.3,CORN(.14,.2)),bell(R*1.12,y+1.45,3.6,6,tip=.34,eave=.2,rib=.045,seg=8,rows=18),finial(y+4.85,.62)).at(x=s*(W/2+R*.55)))
    w=W-R*.9;c=full(w,ys,h,None,18,ys-1.2)
    for z in(.24,-.24):o.add(sweep(p3(c,z),CYM(.34,.2 if z>0 else -.2),m=TRIM,lod=0),sweep(p3(full(w-.42,ys,h-.32,None,18,ys-1.2),z),ROLL(.07,.09 if z>0 else -.09,4),m=GOLD,lod=1))
    c2=full(w+1.1,ys+.55,h+.62,None,18,ys+.2);o.add(sweep(p3(c2),A((.16,-.2),(.16,.2),(0,.3),(-.16,.2),(-.16,-.2),(0,-.3)),m=TRIM,lod=0))
    # lace between the two arches
    a=half(w+.2,ys,h,None,18);b=half(w+1.,ys+.55,h+.55,None,18)
    for s in(1,-1):
        for i in range(2,17,2):o.append(tube(np.c_[bez((a[i][0]*s,a[i][1]),(a[i][0]*s,a[i][1]+.25),(b[i-1][0]*s,b[i-1][1]-.2),(b[i-1][0]*s,b[i-1][1]),6),np.zeros(6)],[.05,.04,.035,.035,.04,.05],6,GOLD,1))
        q=bez((s*(w/2-.1),ys-.4,0),(s*w*.30,ys-.1,0),(s*w*.24,ys+h*.34,0),(s*w*.40,ys+h*.26,0),14);o.append(tube(q,np.linspace(.075,.015,14),6,GOLD,1));q=bez((s*w*.36,ys+.05,0),(s*w*.24,ys+h*.1,0),(s*w*.12,ys+h*.36,0),(s*w*.05,ys+h*.62,0),12);o.append(tube(q,np.linspace(.055,.012,12),6,GOLD,1))
    return o.add(finial(ys+.55+h+.7,.95),crystal(ys+h*.62,.34))
def balus(L=4.6):# low garden wall with little arches and lamps
    o=Kit();n=6;w=L/n;o.add(box(L,.75,.5,.05,STONE,0,-.5),box(L+.02,.1,.62,.03,TRIM,0,.25),box(L+.02,.16,.56,.04,TRIM,0,1.42))
    for i in range(n):p=K(wall(w,1.08,w*.66,.42,.44,None,.22,0,0,m=TRIM,n=7)).at(-L/2+w*(i+.5),.35,.11);o.add(p)
    for s in(1,-1):o.add(K(lathe([(.36,-.5),(.36,.4),(.28,.5),(.27,1.5),(.38,1.62),(.38,1.74),(.2,1.8),(0,1.8)],8,TRIM,0,25)).at(x=s*L/2))
    o.add(K(lathe([(.1,1.78),(.17,1.92),(.13,2.16),(0,2.34)],8,GLOW,0,10),lathe([(.15,1.76),(.2,1.86),(.1,1.8)],8,GOLD,1)).at(x=-L/2));return o
def lamp():return lantern()
def greathall():# the great hall at the end of the avenue: tall, with two towers and a rose of light
    o=hall_(10.5,19,8.2,9.5,6,.3);
    for s in(1,-1):
        t,y=tower([(1.75,8.4,6),(1.5,5,6)],-.6,6,door=None);o.add(K(t,balcony(1.52,y,.8,10),arcade(1.45,y+.05,2.6,8,col=.09,t=.2),crystal(y+.6,.5),ring(1.45,y+2.55,CORN(.2,.3)),bell(1.7,y+2.8,7.4,8,tip=.5,rows=20,rib=.06),finial(y+9.9,1.)).at(s*5.9,0,9.2))
    # porch
    p=Kit();
    for s in(1,-1):p.add(column(4.2,.24).at(s*2.1,.3,2.9),column(4.2,.24).at(s*2.1,.3,.6))
    f=K(wall(5.0,3.9,3.6,0,2.4,None,.5,lod=0),sweep(p3(full(3.6,0,2.4,None,16)),CYM(.26,.2),lod=1),sweep(p3(full(3.95,0,2.65,None,16)),ROLL(.08,.1,4),m=GOLD,lod=1)).at(0,4.4,3.15);p.add(f)
    for s in(1,-1):p.add(K(wall(2.6,3.9,1.7,0,1.7,None,.4)).at(a=s*pi/2,x=s*2.45,y=4.4,z=1.7))
    p.add(keel(5.0,3.6,8.2,4.2,.4,rows=12,nz=8,ribs=2,up=.9).at(z=1.6),finial(12.8,.8).at(z=3.4));o.add(p.at(z=9.6));o.add(steps(6.5,3,.12,.42).at(z=12.9));return o
def spire(R=4.6,H=34,n=8,top=17,foot=26,side=True):# a tower of the citadel, its foot reaches down into the rock
    LQ[0]=1
    hs=[H*.40,H*.33,H*.27];t,y=tower([(R,hs[0],n),(R*.84,hs[1],n),(R*.68,hs[2],n)],0,n,door=None,foot=foot,win=lambda W,H:(W*.34,H*.52,H*.16,H*.2));o=K(t);o.add(balcony(R*.68,y,1.3,18),arcade(R*.62,y,4.6,n,col=.2,t=.34),crystal(y+1.2,1.05),ring(R*.62,y+4.5,CORN(.35,.5)));o.add(bell(R*.72,y+4.9,top,n,tip=1.1,eave=.6,rib=.12,rows=30,pw=2.3,scoop=.14),finial(y+4.9+top*.975,2.1))
    if side:
        for k in range(4):
            a=(k+.5)/4*TAU;d=A(sin(a),0,cos(a));yy=hs[0]*.62;c=Kit();c.add(lathe([(.05,yy-4),(.5,yy-2.4),(1.0,yy-.6),(1.12,yy)],18,TRIM,0,38));t,y3=tower([(1.05,5.2,6)],yy,6,door=None);c.add(t,bell(1.25,y3,5.6,6,tip=.45,eave=.25,rib=.05,seg=6,rows=16),finial(y3+5.4,.8));o.add(c.at(*(d*(R*1.1))))
    return o
def keep(R=9.5,foot=24):# the heart of the citadel: a wide round hall under a great flower roof
    LQ[0]=1
    o=Kit();o.add(lathe([(R*1.32,-foot),(R*1.16,-foot*.4),(R*1.06,-.5),(R*1.06,.05),(0,.05)],72,STONE,0,38,uR=R));o.add(drum(R*.86,0,9,16,win=(1.9,4.2,2.6,1.2),door=0),arcade(R*1.02,0,7.2,20,col=.24,t=.45),ring(R*1.02,7.1,CORN(.5,.7)),lathe([(R*1.02,7.85),(R*.80,9.2)],72,ROOF,0,38),leafring(R*1.04,6.5,48,.7,.25,w=.26))
    for k in range(8):o.add(buttress(R*.86,14.5,R*1.12,8.2,.5,1).at(a=(k+.5)/8*TAU))
    o.add(drum(R*.74,9,7,16,win=(1.6,3.4,2.1,.9)),balcony(R*.75,16,1.4,24,sup=16));o.add(drum(R*.6,16,5.2,12,win=(1.5,2.4,1.6,.6)));o.add(bell(R*.72,21,15,12,tip=1.5,eave=.9,rib=.16,rows=34,pw=1.7,crown=.16,seg=8));y=35.2;o.add(arcade(1.75,y,3.4,8,col=.13,t=.25),lathe([(1.9,y-.4),(1.9,y),(0,y)],32,TRIM,0),crystal(y+.6,.95),ring(1.75,y+3.3,CORN(.25,.35)),bell(2.05,y+3.6,9,8,tip=.6,rib=.07,rows=22),finial(y+12.4,1.7));return o
def bridge(L=16,W=2.6,rise=2.2):# a thin arched bridge between two towers, along x
    n=24;x=np.linspace(-L/2,L/2,n);y=rise*(1-(2*x/L)**2);o=Kit();P=np.c_[x,y,x*0];o.add(sweep(P,A((-.0,-W/2),(.22,-W/2),(.22,W/2),(0,W/2),(-.35,W*.3),(-.35,-W*.3)),m=TRIM,lod=0,crease=25))
    Q=np.c_[x,y*.55-L*.22*(np.abs(2*x/L)**2.6)-.7,x*0]
    for z in(-W*.36,W*.36):
        o.add(sweep(Q+[0,0,z],ROLL(.3,.3,5)-[0,.12],m=TRIM,lod=0))
        for i in range(1,n-1,1):a,b=Q[i]+[0,0,z],P[i]+[0,-.2,z];o.append(tube([a,(a+b)/2,b],[.07,.05,.08],6,TRIM,1))
    for z in(-W/2+.08,W/2-.08):
        o.append(tube(P+[0,1.12,z],.06,7,GOLD,1))
        for i in range(n-1):
            c=(P[i]+P[i+1])/2;o.append(tube([c+[0,.2,z],c+[0,.65,z*1.02],c+[0,1.1,z]],[.05,.028,.045],6,TRIM,2))
    return o
def stairs(W=7,up=6,n=30,run=.36):# grand stair to the citadel, climbs away from you (towards -z), top at y=up
    o=Kit();r=up/n;L=n*run
    for i in range(n):o.add(box(W,r+.25,run+.04,.03,TRIM,0,i*r-.25).at(z=-(i+.5)*run))
    for s in(1,-1):
        P=A((s*(W/2+.35),-.2,1.2),(s*(W/2+.35),-.2,0),(s*(W/2+.35),up-.2,-L),(s*(W/2+.35),up-.2,-L-1.6));o.add(sweep(P,A((-1.4,-.38),(.75,-.38),(.75,.38),(-1.4,.38)),(1,0,0),STONE,0,25),sweep(P+[0,.8,0],A((-.1,-.48),(.08,-.48),(.14,-.3),(.14,.3),(.08,.48),(-.1,.48)),(1,0,0),TRIM,0,25))
        for k in range(5):t=k/4;o.add(K(lathe([(.5,-1),(.5,1.),(.4,1.12),(.36,1.7),(.5,1.86),(.5,2.),(.2,2.06),(0,2.06)],8,TRIM,0,25),crystal(2.02,.36)).at(s*(W/2+.35),up*t-.2,-L*t))
    return o
def stall():# a small market house: a counter under a curved roof
    o=K(box(3.6,.95,.7,.05,TRIM,0),box(3.8,.1,.9,.03,WOOD,0,.95).at())
    for x in(-1.75,1.75):
        for z in(-1.5,.25):o.add(column(2.7,.09).at(x,0,z))
    for s in(1,-1):o.add(K(wall(3.5,.95,2.9,-.0,.78,None,.14,0,0,m=TRIM,n=10)).at(0,2.55,.32 if s>0 else -1.43))
    for i in range(3):o.add(box(.7,.5,.5,.04,WOOD,1).at(-1.1+i*1.1,1.05,-.15))
    o.add(keel(3.7,2.2,3.35,1.55,.35,rows=10,nz=6,ribs=2,up=.35).at(z=-.6));return o.at(z=.35)
def forge():# an open fire under an arch, with a tall chimney
    o=K(box(3.,.25,2.4,.06,TRIM,0,-.1),box(2.6,.8,1.9,.06,STONE,0,.1),box(2.8,.12,2.1,.04,TRIM,0,.9));o.add(K(lathe([(.75,1.02),(.6,1.2),(.3,1.3),(0,1.32)],12,GLOW,0,40)));
    for a in range(4):o.add(K(wall(2.5 if a%2==0 else 1.8,1.7,1.7 if a%2==0 else 1.1,.55,.75,None,.2,0,0,back=True)).at(z=.9 if a%2==0 else 1.25).at(a=a*pi/2,y=1.))
    for x in(-1.25,1.25):
        for z in(-.9,.9):o.add(column(2.7,.13).at(x,0,z))
    o.add(ring(1.62,2.66,CORN(.1,.2),8),bell(1.75,2.8,2.6,8,tip=.35,eave=.2,rib=.045,rows=14,seg=6,crown=.24),lathe([(.42,4.9),(.36,6.6),(.5,6.75),(.5,6.95),(.3,7.),(.28,6.6)],12,STONE,0,30));return o
def board():# notices from the hunters
    o=K(steps(2.8,1,.16,.7).at(z=-.35))
    for s in(1,-1):o.add(column(2.5,.13).at(s*1.25,.1,0),finial(2.55,.3,False).at(x=s*1.25))
    o.add(K(wall(2.5,1.15,2.15,.1,.62,None,.16,0,0,m=TRIM,n=10)).at(0,2.05,.08),box(2.2,1.5,.09,.03,WOOD,0,.75),keel(2.5,.7,3.1,.8,.3,rows=8,nz=4,ribs=1,up=.2))
    for i in range(6):o.add(box(.42,.52,.02,.005,TRIM,1).at(-.72+(i%3)*.72,.86+.68*(i//3),.055))
    return o
# ---- pieces for your own kingdom: city walls that line up, a round tower for their corners, a gatehouse and a garden bed ----
def cwall(L=8,H=4.4,t=1.5,n=2,rail_=True):# a stretch of city wall: blind arches below, a band of light, a walk on top
    o=Kit();w=L/n;o.add(box(L,3.2,t+.55,.02,STONE,0,-2.6),box(L,.2,t+.7,.02,TRIM,0,.55));f=Kit()
    for i in range(n):
        x=-L/2+w*(i+.5);ys=1.15;h=1.25;p=wall(w,H-.75,w*.62,ys,h,None,.28,0,.0,back=False).at(x,.75,t/2);f.add(p)
        f.add(K(sweep(p3(full(w*.62,ys,h,None,10)),CYM(.2,.13),lod=1),sweep(p3(full(w*.62+.3,ys,h+.2,None,10)),ROLL(.05,.06,3),m=GOLD,lod=2)).at(x,.75,t/2));P=np.array([[[x-w*.33,.75,t/2-.26],[x+w*.33,.75,t/2-.26]],[[x-w*.33,.75+ys+h,t/2-.26],[x+w*.33,.75+ys+h,t/2-.26]]]);f.append(grid(P,P[:,:,:2].copy(),STONE,0))
        f.add(window(.34,.75,.42,None,0,.05,.09,0,GLASS,1,False).at(x,1.35,t/2-.2))
    for x in np.linspace(-L/2,L/2,n+1)[:-1]+w*0:f.add(box(.5,H-.7,.34,.05,TRIM,0,.7).at(x=x+.25*(x==-L/2)*0+0,z=t/2+.02) if x>-L/2+.1 else None)
    P=np.array([[[-L/2,H-.62,t/2+.02],[L/2,H-.62,t/2+.02]],[[-L/2,H-.28,t/2+.02],[L/2,H-.28,t/2+.02]]]);f.append(grid(P,P[:,:,:2].copy(),INLAY,0))
    c=CORN(.42,.5);f.append(grid(np.array([[[s*L/2,H-.25+b,t/2+a] for s in(-1,1)] for a,b in c]),np.array([[[s*L/2,v] for s in(-1,1)] for v in clen(c)]),TRIM,0,30))
    o.add(f,f.at(a=pi));o.add(box(L,.12,t+.7,.01,TRIM,0,H+.13))
    for s in(1,-1):top_(o,L,H+.25,s*(t/2+.22))
    return o
def top_(o,L,y,z):# lace between small posts, and a drop of light on every other one
    m=5;w=L/m;o.add(box(L,.12,.3,.02,TRIM,0,y).at(z=z),box(L,.13,.34,.03,TRIM,0,y+.86).at(z=z))
    for i in range(m):o.add(wall(w,.76,w*.66,.26,.36,None,.16,m=TRIM,n=6,lod=0).at(-L/2+w*(i+.5),y+.12,z+.08))
    for i in range(m):
        x=-L/2+w*(i+.5);o.add(K(lathe([(.17,0),(.17,.9),(.24,1.),(.1,1.25),(0,1.62)],6,TRIM if i%2 else GOLD,1,25)).at(x-w/2 if i else -L/2+.0,y+.1,z))
def wtower():# where two walls meet
    o=Kit();o.add(lathe([(2.75,-3),(2.6,.3),(2.3,.6),(2.15,.7)],36,STONE,0,30,uR=2.2));t,y=tower([(2.05,5.4,8)],.5,8,door=0);o.add(t,balcony(2.05,y,.75,16));y+=.1;o.add(arcade(1.75,y,2.7,8,col=.11,t=.24),crystal(y+.6,.6),lathe([(.5,y),(.42,y+.3),(.16,y+.45),(0,y+.5)],12,GOLD,1),ring(1.75,y+2.6,CORN(.22,.32)),bell(2.05,y+2.85,6.2,8,tip=.5,rows=20,eave=.3),finial(y+8.8,.9));return o
def wgate(W=5.2):# a gate between two wall towers. The walls join on at x = 6 and -6
    o=Kit();T=wtower();o.add(T.at(x=4.6),T.at(x=-4.6));w,ys,h=W,3.0,2.5;Z=.95
    for s in(1,-1):
        g=K(wall(6.2,7.0,w,ys,h,None,Z,back=False,rev=TRIM),sweep(p3(full(w,ys,h,None,16)),CYM(.42,.3),lod=0),sweep(p3(full(w+.62,ys,h+.42,None,16)),ROLL(.09,.12,4),m=GOLD,lod=1)).at(z=Z);P=np.array([[[-3.1,6.05,Z+.03],[3.1,6.05,Z+.03]],[[-3.1,6.4,Z+.03],[3.1,6.4,Z+.03]]]);g.append(grid(P,P[:,:,:2].copy(),INLAY,0));o.add(g.at(a=0 if s>0 else pi))
    o.add(box(6.4,.4,2.9,.1,TRIM,0,6.95));q=Kit()
    for s in(1,-1):top_(q,5.6,7.35,s*1.2)
    o.add(q,keel(3.0,5.4,8.7,2.6,.4,rows=12,nz=8,ribs=3,up=.5).at(a=pi/2),crystal(4.35,.42));
    for x in(-2.3,2.3):
        for z in(-1,1):o.add(column(1.4,.13).at(x,7.35,z*.95))
    return o
def bed():# a round garden bed with a light in the middle. What grows in it is planted by the game
    return K(lathe([(2.55,-.8),(2.55,.32),(2.62,.4),(2.62,.52),(2.3,.52),(2.26,.4),(0,.4)],40,TRIM,0,34),ring(2.55,.12,BAND(.03,.16),40,INLAY,1),lathe([(.42,.3),(.36,.7),(.2,.86),(.24,1.2),(.46,1.42),(.46,1.5),(0,1.46)],14,TRIM,0,34),crystal(1.46,.44),leafring(2.6,.5,26,.3,.1))
