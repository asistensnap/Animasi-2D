# Cek ukuran kecil: tampilan daftar video di HP dan saran samping, lengkap dengan kotak durasi
import sys
from PIL import Image,ImageDraw,ImageFont
F=sys.argv[2:];L=Image.new('RGB',(1500,980),'#0f0f0f');f=lambda n:ImageFont.truetype('arialbd.ttf',n)
for i,p in enumerate(F):
    m=Image.open(p).convert('RGB');x=20+(i%2)*740;y=20+(i//2)*480
    for w,X,Y,fs in ((480,x,y,17),(168,x+500,y,11),(120,x+500,y+110,9)):
        h=round(w*9/16);q=m.resize((w,h),Image.LANCZOS);d=ImageDraw.Draw(q);b=w*.105,h*.095;d.rounded_rectangle((w-b[0]-w*.018,h-b[1]-h*.03,w-w*.018,h-h*.03),3,fill='#111');d.text((w-b[0]/2-w*.018,h-b[1]/2-h*.03),'6:10',font=f(max(8,round(w*.036))),fill='white',anchor='mm');L.paste(q,(X,Y))
L.save(sys.argv[1],quality=93)
