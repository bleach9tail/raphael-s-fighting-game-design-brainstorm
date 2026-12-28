# sheet.py out.jpg cols w h files... : several pictures on one sheet
import sys
from PIL import Image
o,c,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);f=sys.argv[5:]
s=Image.new('RGB',(c*w,((len(f)+c-1)//c)*h))
for i,x in enumerate(f):s.paste(Image.open(x).convert('RGB').resize((w,h),Image.LANCZOS),((i%c)*w,(i//c)*h))
s.save(o,quality=88)
