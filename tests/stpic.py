# stpic.py tag x y : old, new and perfect picture next to each other, still and running
import sys
from PIL import Image
t,x,y=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
s=Image.new('RGB',(1560,720))
for r,k in enumerate(['still','run']):
  for i,m in enumerate(['old','new','ref']):
    a=Image.open(f'shots/{t}_{k}_{m}.png').convert('RGB')
    if m=='ref':a=a.resize((640,360),Image.BOX)
    s.paste(a.crop((x,y,x+260,y+180)).resize((520,360),Image.NEAREST),(i*520,r*360))
s.save('shots/st.png')
