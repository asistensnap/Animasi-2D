import sys
from PIL import Image,ImageDraw,ImageFont
out,kol,w,h,*F=sys.argv[1:];kol,w,h=int(kol),int(w),int(h);import math
L=Image.new('RGB',(kol*w,math.ceil(len(F)/kol)*h),(60,120,90));d=ImageDraw.Draw(L);f=ImageFont.truetype('arial.ttf',20)
for i,p in enumerate(F):
    m=Image.open(p).convert('RGBA');s=m.size;m.thumbnail((w-6,h-28));x,y=i%kol*w,i//kol*h;L.paste(m,(x+3,y+25),m);d.text((x+4,y+2),'/'.join(p.replace('\\','/').split('/')[-3:])[-44:]+' '+str(s),fill='white',font=f)
L.save(out,quality=86)
