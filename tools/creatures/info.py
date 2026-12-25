import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import glb,numpy as np
A=(__import__('os').environ.get('WORK','work')+'/')+'mesh2motion/mesh2motion-app/static/assets/'
for f in ['fox/variations/dog.glb','bird/variations/eagle.glb','horse/model.glb','snake/model.glb','spider/model.glb']:
    m=glb.load(A+f);print('##',f,'P',m['P'].min(0).round(2),m['P'].max(0).round(2))
    print(' '.join(f"{n}<{m['parent'][n]}{tuple(b[:3,3].round(2))}" for n,b in zip(m['names'],m['bind']) if not n.endswith(('_r','_R'))))
    # palette
    c=np.round(m['col']*8)/8;u,k=np.unique(c,axis=0,return_counts=True);o=np.argsort(-k)[:12];print('  colours',[(tuple(u[i].round(2)),int(k[i])) for i in o])
m=glb.load(A+'kaiju/variations/trex.glb');hd=m['W']@np.array([n in('head','nose') for n in m['names']]);r,g,b=m['col'].T
for lab,s in {'yellow':(hd>.4)&(r>.5)&(b<.4),'dark':(hd>.4)&(r+g+b<.3)}.items(): print(lab,s.sum(),m['P'][s].min(0).round(3) if s.any() else '',m['P'][s].max(0).round(3) if s.any() else '',m['P'][s].mean(0).round(3) if s.any() else '')
