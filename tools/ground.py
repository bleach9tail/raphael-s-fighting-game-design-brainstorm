# Packs two scanned stones from Poly Haven (CC0): old flagstones for paths and squares, cracked cliff stone for rocks, peaks and rune floors.
# usage: python -I ground.py <folder with the 2k files> <assets folder>
# colour is set to the same average brightness as the stone the worlds were tinted for; the height of the flagstones travels in the see-through channel
import sys,numpy as np
from PIL import Image
S,O=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'
im=lambda f:np.asarray(Image.open(S+f).convert('RGB'),np.float32)/255
def colour(n,mean,sat,ao,con):
    c=im(n+'_Diffuse.jpg')*(1-ao+ao*im(n+'_AO.jpg'));g=c.mean(2,keepdims=True);c=g+(c-g)*sat;m=c.mean((0,1));c=np.array(mean)*np.power(np.clip(c/m.mean(),1e-3,9),con)
    return np.clip(c*np.array(mean).mean()/c.mean(),0,1)
def height(n):
    h=np.asarray(Image.open(S+n+'_Displacement.png'),np.float32);a,b=np.percentile(h,[1,99.5]);return np.clip((h-a)/(b-a),0,1)
u8=lambda a:(a*255+.5).astype(np.uint8)
M=(.404,.388,.346)
f=colour('monastery_stone_floor',M,.55,.55,1.05);h=height('monastery_stone_floor')
Image.fromarray(np.dstack([u8(f),u8(.25+.75*h)]),'RGBA').save(O+'g_flag.webp',quality=86,alpha_quality=92,method=6)
Image.open(S+'monastery_stone_floor_nor_gl.jpg').convert('RGB').save(O+'g_flag_n.webp',quality=88,method=6)
Image.fromarray(u8(colour('marble_cliff_05',M,.6,.6,1.15))).save(O+'g_slab.webp',quality=86,method=6)
Image.open(S+'marble_cliff_05_nor_gl.jpg').convert('RGB').save(O+'g_slab_n.webp',quality=88,method=6)
print('joints',(h<.35).mean(),'stone',(h>.6).mean())
