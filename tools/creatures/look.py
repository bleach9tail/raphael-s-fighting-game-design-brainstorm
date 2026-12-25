import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import glb,numpy as np
A=(__import__('os').environ.get('WORK','work')+'/')+'mesh2motion/mesh2motion-app/static/assets/'
for f in ['kaiju/variations/trex.glb','dragon/model.glb','fox/variations/dog.glb','bird/variations/eagle.glb','horse/model.glb']:
    m=glb.load(A+f);u=np.unique(np.round(m['P'],5),axis=0);print(f,len(m['P']),'welded',len(u),'parts',np.unique(m['part'],return_counts=True)[1],'uv',m['U'].min(0).round(2),m['U'].max(0).round(2))
    if 'trex' in f or 'dragon/' in f:
        for n,b in zip(m['names'],m['bind']): print('  ',n,'<-',m['parent'][n],b[:3,3].round(2),'y',b[:3,1].round(2))
    if m['img'] is not None:
        from PIL import Image;Image.fromarray((m['img']*255).astype('uint8')).resize((512,512)).save((__import__('os').environ.get('WORK','work')+'/')+'forge/tex_'+f.split('/')[-1][:-4]+'_'+f.split('/')[0]+'.png')
