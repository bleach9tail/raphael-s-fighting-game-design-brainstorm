import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from forge import *
which=sys.argv[1];T=int(sys.argv[2]) if len(sys.argv)>2 else 1024;Z=lambda a:np.zeros(len(a['p']))
hdw=lambda a:a['W']('head|nose|mouth')
def m_rex(a):
    r,g,b=a['oc'].T;hd=hdw(a);return ((a['foot']>.5)&(np.abs(r-b)<.2)&(r>.45)&(r>g*.9)).astype(float),((hd>.5)&(r>g*1.12)&(r>.25)).astype(float),Z(a)
def m_dragon(a):
    r,g,b=a['oc'].T;hd=a['W']('head|mouth|horn');red=(r>g*1.35)&(r>.28);pale=(r+g+b>1.35)&(np.abs(r-g)<.25);return (pale&((hd>.4)|(a['foot']>.3))|(a['W']('^horn')>.6)).astype(float),(red&(hd>.5)).astype(float),(red&(a['W']('wing|shoulder')>.35)&(hd<.5)).astype(float)
def m_dog(a):
    r,g,b=a['oc'].T;hd=hdw(a);return ((r>.85)&(g>.8)&(b>.6)&(b<.82)&(a['W']('mouth')>.9)&(a['p'][:,2]>1e9)).astype(float),((hd>.6)&(b>g*.93)&(r>g*1.25)&(r<.8)).astype(float),Z(a)
def m_fox(a):
    r,g,b=a['oc'].T;hd=hdw(a);dark=r+g+b<.45;nose=(dark&(a['W']('nose|head_tip')>.45)).astype(float);fl=((hd>.5)&(r>.2)&(r<.5)&(b<.25)&(g<.45)&(a['W']('^ear')<.3)).astype(float);return nose,np.maximum(nose,fl),Z(a)
def w_lion(P,W,c):
    # fox head -> big cat: broad blunt muzzle, deep chin, low round ears, heavy brow
    P=P.copy();Q=c['P0'];n=c['names'];hd=W@np.array([1. if re.search('^(head|nose|mouth|ear)',x) else 0 for x in n]);jw=W@np.array([1. if x.startswith('mouth') else 0 for x in n]);z=Q[:,2];y=Q[:,1];x=Q[:,0]
    m=hd*sm(1.12,1.42,z);P[:,0]*=1+m*1.05;tip=c['J'][c['idx']['nose']]
    P[:,2]-=hd*np.maximum(z-1.22,0)*.36
    up=np.maximum(y-1.27,0)*sm(1.2,1.4,z)*(1-jw)*hd;P[:,1]+=up*.45+hd*sm(1.25,1.45,z)*(1-jw)*(y>1.2)*.035;P[:,1]-=jw*sm(1.12,1.0,y)*.03
    ear=hd*sm(1.47,1.56,y);P[:,1]-=ear*(y-1.47)*.62*1.05;P[:,0]*=1+ear*.12;P[:,2]-=ear*.03
    br=np.exp(-((np.abs(x)-.09)/.06)**2-((y-1.44)/.05)**2-((z-1.15)/.09)**2)*hd;P[:,2]+=br*.035;P[:,1]+=br*.02
    ch=np.exp(-((np.abs(x)-.16)/.07)**2-((y-1.24)/.09)**2-((z-1.06)/.12)**2)*hd;P[:,0]+=np.sign(x)*ch*.05
    return P
def TEETH(k):
    return [dict(b='nose',a=(.042,1.205,1.405),z=(.042,1.205,1.405),d=(0,-1,.05),len=.1*k,r=.0155*k**.5,curve=(0,0,-.2)),dict(b='nose',a=(.01,1.2,1.435),z=(.03,1.2,1.425),n=2,d=(0,-1,0),len=.03*k,r=.008),dict(b='nose',a=(.05,1.2,1.36),z=(.088,1.2,1.19),n=5,d=(0,-1,0),len=.045*k,r=.012),dict(b='mouth',a=(.034,1.09,1.36),z=(.034,1.09,1.36),d=(0,1,.05),len=.085*k,r=.013*k**.5),dict(b='mouth',a=(.042,1.1,1.32),z=(.072,1.12,1.17),n=5,d=(0,1,0),len=.04*k,r=.011)]
def CLAWS(x,w,l,r):
    return [dict(b=b,a=(x-w,.045,z),z=(x+w,.045,z),n=4,d=(0,-.45,1),len=l,r=r,curve=(0,-.4,0)) for b,z in(('front_leg_foot_l',.545),('back_leg_toe_l',-.6))]
def m_panda(a):
    r,g,b=a['oc'].T;return Z(a),((hdw(a)>.5)&(r>g*1.4)).astype(float),Z(a)
def m_horse(a):
    r,g,b=a['oc'].T;return ((a['foot']>.35)&(r>.8)&(g>.65)&(a['p'][:,1]<.16)).astype(float),((hdw(a)>.5)&(r>g*1.7)&(b>g*.75)).astype(float),Z(a)
def m_eagle(a):
    r,g,b=a['oc'].T;yel=(r>.75)&(g>.35)&(b<.45)&(r>g*1.2);return yel.astype(float),((r>.9)&(g<.6)&(b>.3)&(b<.5)&(hdw(a)>.6)).astype(float)*(1-yel),Z(a)
def m_snake(a):
    r,g,b=a['oc'].T;hd=a['W']('head|mouth');return Z(a),((hd>.6)&(r>.9)&(g<.8)&(b<.65)).astype(float),Z(a)
def m_spider(a):
    r,g,b=a['oc'].T;return ((r>.8)&(b<.75)).astype(float),Z(a),Z(a)
C=dict(
 rex=dict(src='kaiju/variations/trex.glb',style='pebble',parts_nosub=(1,2),mats=m_rex,fibre=.10,depth=.42,size=lambda c:np.clip(.036-.018*c['head']-.016*c['foot']-.012*c['limb']+.012*np.clip(c['dors'],0,1)-.014*sm(.35,.0,c['t']),.011,.06),bulge=[('back_leg_upper_$',.35,(.05,.02,.03),.26,.035),('spine_3',.5,(0,-.1,.12),.3,.02),('head',.5,(0,.1,.1),.12,.012)],eyes=[dict(b='head',p=[.103,1.885,.975],r=.034,y=1.25,x=-.05)],edit={'^front_leg_upper':(1.25,1.25,1.25)}),
 dragon=dict(src='dragon/model.glb',style='shield',mats=m_dragon,fibre=.09,depth=.6,parts_nosub=(),flip=r'^(spine|head|mouth|horn|hips$|root|stomach)',hip=1.4,size=lambda c:np.clip(.045-.022*c['head']-.02*c['foot']-.014*c['limb']+.02*np.clip(c['dors'],0,1)-.026*sm(.45,.0,c['t'])-.01*c['wing'],.013,.08),
   edit={'^hips$':(1.3,1.18,1.),'^spine_2$':(1,1,1.22),'^head$':(.98,1.2,1.12),'^(back|front)_leg(_hip|_collar)_':(1.12,1.38,1.18),'^shoulder_':(.77,.95,.9),'^tail_1$':(1.05,1.1,.8),'^tail_4$':(.85,.85,1.)},
   bulge=[('back_leg_hip_$',.7,(.06,0,0),.24,.05),('front_leg_collar_$',.8,(.05,.02,0),.22,.05),('spine_1',.4,(0,-.18,0),.4,.05)],eyes=[dict(b='head',p=[.112,.862,1.722],r=.03,y=1.05,x=-.15)]),
 wolf=dict(src='fox/model.glb',drop=lambda m:(m['col'].sum(1)<.6)&(np.abs(m['P'][:,0])>.07)&(m['P'][:,1]>1.3)&(m['P'][:,1]<1.42)&(m['P'][:,2]>1.15)&(m['P'][:,2]<1.27),style='fur',mats=m_fox,fibre=.03,depth=.62,size=lambda c:np.clip(.05-.028*c['head']-.022*c['limb']-.012*c['foot'],.014,.06),hip=1.05,wrinkle=.15,scutes=False,inflate={'^spine_[345]$':.045,'^(spine_[12]|chest)$':.02},
   edit={'^head$':(1.18,1.02,1.03),'^nose$':(1.1,1.12,.98),'^ear_1':(.85,.78,.85),'^(front|back)_leg_upper':(1.4,1.06,1.3),'^(front|back)_leg_lower':(1.08,1,1.05),'^spine_1$':(1.16,1.04,1.),'^tail_1$':(.72,.8,.86)},eyes=[dict(b='head',p=[.098,1.365,1.205],r=.036,y=.95,x=-.08)],bulge=[('front_leg_shoulder_$',.7,(.04,0,0),.2,.03),('back_leg_pelvis_$',.8,(.04,0,0),.22,.03)],
   spikes=TEETH(1.)+CLAWS(.16,.034,.075,.013)),
 lion=dict(src='fox/model.glb',drop=lambda m:(m['col'].sum(1)<.6)&(np.abs(m['P'][:,0])>.07)&(m['P'][:,1]>1.3)&(m['P'][:,1]<1.42)&(m['P'][:,2]>1.15)&(m['P'][:,2]<1.27),style='fur',mats=m_fox,fibre=.05,depth=.2,size=lambda c:np.clip(.03-.013*c['head']-.01*c['limb'],.011,.034),hip=1.0,wrinkle=.35,scutes=False,inflate={'^spine_[345]$':.05,'^(spine_[12]|chest)$':.03},warp=w_lion,
   edit={'^(front|back)_leg_upper':(1.9,1.0,1.6),'^(front|back)_leg_lower':(.95,1,.95),'^(front|back)_leg_foot':(1.25,1.15,1.15),'^spine_1$':(1.3,1.1,1.02),'^hips$':(1.12,1.03,1.04),'^tail_1$':(.3,.3,1.1),'^head$':(.9,.98,1.)},bulge=[('front_leg_shoulder_$',.7,(.07,0,0),.24,.06),('back_leg_pelvis_$',.8,(.07,0,0),.26,.055)],eyes=[dict(b='head',p=[.098,1.365,1.21],r=.036,y=.62,x=-.1)],
   spikes=TEETH(1.3)+CLAWS(.16,.04,.09,.014)),
 bear=dict(src='fox/variations/panda.glb',style='fur',mats=m_panda,sub=1,fibre=.03,depth=.5,size=lambda c:np.clip(.05-.026*c['head']-.018*c['limb'],.016,.06),wrinkle=.1,scutes=False,edit={'^nose$':(1.0,1.0,1.25)},eyes=[dict(b='nose',p=[.105,1.185,1.135],r=.03,y=.55,x=-.1)],
   spikes=[dict(b='nose',a=(.055,.985,1.2),z=(.055,.985,1.2),d=(0,-1,.05),len=.085,r=.016),dict(b='mouth',a=(.05,.94,1.19),z=(.05,.94,1.19),d=(0,1,.1),len=.07,r=.014)]+[dict(b=b,a=(x-.07,.05,z),z=(x+.07,.05,z),n=5,d=(0,-.4,1),len=.12,r=.017,curve=(0,-.4,0)) for b,x,z in(('front_leg_foot_l',.27,.42),('back_leg_toe_l',.27,-.55))]),
 horse=dict(src='horse/model.glb',style='fur',mats=m_horse,fibre=.055,depth=.16,size=lambda c:np.clip(.026-.01*c['head']-.008*c['limb'],.012,.03),wrinkle=.45,scutes=False,flip=r'^(spine|head|mouth|nose|hips$|root|ribcage)',edit={'^spine_1$':(1.12,1.05,1.)},bulge=[('front_humerus_$',.3,(.05,.05,0),.2,.04),('back_leg_pelvis_$',.8,(.08,.02,-.05),.27,.045),('spine_4',.5,(0,-.3,.25),.2,.03)],eyes=[dict(b='head',p=[.088,1.757,1.352],r=.026,y=1.2,x=0)]),
 bull=dict(src='horse/model.glb',style='fur',mats=m_horse,fibre=.07,depth=.24,size=lambda c:np.clip(.03-.012*c['head']-.008*c['limb'],.013,.035),wrinkle=.7,scutes=False,flip=r'^(spine|head|mouth|nose|hips$|root|ribcage)',hip=.8,edit={'^hips$':(1.35,1.06,1.02),'^spine_4$':(1.12,.84,.72),'^head$':(1.3,1.0,1.18),'^nose$':(1.35,1.05,1.),'^ear_1':(1.6,.7,1.2),'^(front_humerus|back_leg_upper)':(1.35,.84,1.35),'^tail_1$':(.5,.5,.9)},inflate={'spine_[456]|front_scapula|ribcage_front':.06},bulge=[('spine_4',.6,(0,.22,-.05),.32,.16),('front_scapula_$',.4,(.1,0,0),.26,.06),('back_leg_pelvis_$',.8,(.1,.02,-.05),.27,.05)],eyes=[dict(b='head',p=[.088,1.757,1.352],r=.026,y=1.2,x=0)]),
 eagle=dict(src='bird/variations/eagle.glb',style='feather',mats=m_eagle,sub=1,fibre=0,depth=.42,size=lambda c:np.clip(.034-.016*c['head']+.03*c['wing']-.012*c['limb'],.012,.07),wrinkle=0,scutes=False,flip=r'^(spine|head|mouth|hips$|root)',edit={'^hips$':(1.15,1.1,1.05),'^head$':(1.1,1.1,1.1)},eyes=[dict(b='head',p=[.078,.585,.79],r=.022,y=1.0,x=-.05)]),
 snake=dict(src='snake/model.glb',lift=0,style='shield',mats=m_snake,sub=1,fibre=0,depth=.55,size=lambda c:np.clip(.034-.015*c['head'],.012,.034),wrinkle=.1,flip=r'^(root|head|mouth)',hip=1,edit={'^head$':(1.75,1.7,1.5),'^neck$':(1.12,1.15,.6)},eyes=[dict(b='head',p=[.072,.133,.125],r=.017,y=1.0,x=-.15)],
   spikes=[dict(b='head',a=(.035,.075,.215),z=(.035,.075,.215),d=(0,-1,-.1),len=.075,r=.008,curve=(0,0,-.2))]),
 spider=dict(src='spider/model.glb',style='pebble',mats=m_spider,sub=1,fibre=0,depth=.5,size=lambda c:np.clip(.03-.008*c['head'],.012,.03),wrinkle=.5,scutes=False,edit={'^leg_._1':(1.15,1.0,1.15)},eyes=[dict(b='head',p=[.045,.19,.36],r=.022,y=.35,x=-.3),dict(b='head',p=[.085,.18,.32],r=.016,y=.8,x=-.3),dict(b='head',p=[.03,.23,.33],r=.013,y=.3,x=-.7)]))
c=dict(C[which]);src=c.pop('src');forge(which,src,tex=T,**c)
