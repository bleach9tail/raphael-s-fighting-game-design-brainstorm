# steady.py tag : how far is each picture from the perfect one? Higher is better (dB); 'edges' looks only at fine detail
import sys
from PIL import Image,ImageFilter
import numpy as np
t=sys.argv[1]
import os
for k in ['still','run']:
    if not os.path.exists(f'shots/{t}_{k}_ref.png'):continue
    r=Image.open(f'shots/{t}_{k}_ref.png').convert('RGB')
    for m in ['old','new']:
        a=Image.open(f'shots/{t}_{k}_{m}.png').convert('RGB');q=r.resize(a.size,Image.BOX)
        A,Q=[np.asarray(x,float) for x in(a,q)];h=lambda x:np.asarray(x.convert('L'),float)-np.asarray(x.convert('L').filter(ImageFilter.GaussianBlur(2)),float)
        e=((A-Q)**2).mean();ha,hq=h(a),h(q)
        print(k,m,'PSNR %.2f'%(10*np.log10(255**2/e)),'detail match %.3f'%np.corrcoef(ha.ravel(),hq.ravel())[0,1],'detail amount %.2f'%(ha.std()/hq.std()))
