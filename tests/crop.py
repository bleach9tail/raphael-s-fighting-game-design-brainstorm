# python3 crop.py x0 y0 x1 y1 a.jpg b.jpg ... : the same piece of several pictures under each other (shots/m.jpg)
import sys;from PIL import Image
b=tuple(map(int,sys.argv[1:5]));L=sys.argv[5:];w,h=b[2]-b[0],b[3]-b[1];k=1320/w;s=Image.new('RGB',(1320,int(h*k)*len(L)))
for i,f in enumerate(L):s.paste(Image.open('shots/'+f).convert('RGB').crop(b).resize((1320,int(h*k)),Image.LANCZOS),(0,i*int(h*k)))
s.save('shots/m.jpg',quality=86)
