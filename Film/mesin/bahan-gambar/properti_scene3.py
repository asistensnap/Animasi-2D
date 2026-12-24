# Properti scene 3: tangan Adit memegang naskah terbalik (dilihat dari matanya sendiri), dan pintu yang diintip Bu Yati.
#   python properti_scene3.py      Hasil: bahan/properti/tangan-naskah.png, pintu-dekat.png, pintu-dekat-lebar.png
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
from potong import baca,kunci,AKAR
P=AKAR+'/../bahan/properti/';simpan=lambda w,al,p:Image.fromarray(np.dstack([w,al*255]).clip(0,255).round().astype(np.uint8)).save(P+p,compress_level=3)
w,al=kunci(baca(AKAR+'/_lembar-bersama/adit-kertas-dekat.jpg'))
# Naskah ditulis di kertas, lalu diputar setengah putaran. Jempol dan bayangannya tetap di atas tulisan.
putih=(w.min(2)>238)&(al>.95);l,k=nd.label(putih);besar=l==1+int(np.argmax(nd.sum(putih,l,range(1,k+1))));y,x=np.where(besar);x0,x1,y0,y1=x.min(),x.max(),y.min(),y.max();W,H=int(x1-x0),int(y1-y0)
t=Image.new('L',(W,H),255);g=ImageDraw.Draw(t);F=lambda n,b=False:ImageFont.truetype('courbd.ttf' if b else 'cour.ttf',n);m=78
g.text((W/2,92),'ADEGAN 3',255-225,font=F(66,1),anchor='mm');g.text((W/2,158),'KAMAR KONTRAKAN. MALAM',60,font=F(38,1),anchor='mm');g.line([(m,200),(W-m,200)],fill=90,width=3)
yy=262
for siapa,kal in(('TOKOH A',['Kalimat naskah.']),('TOKOH B',['(diam)','Kalimat lain.'])):
    g.text((W/2,yy),siapa,25,font=F(44,1),anchor='mm');yy+=52
    for b in kal:g.text((W/2,yy),b,50,font=F(41),anchor='mm');yy+=48
    yy+=30
print('tulisan sampai',yy,'dari',H);t=np.asarray(t.rotate(180),np.float32)/255
T=np.ones(al.shape,np.float32);T[y0:y1,x0:x1]=t;rata=w.max(2)-w.min(2)<14;kertas=nd.gaussian_filter((nd.binary_opening(rata&(w.min(2)>170)&(al>.95),iterations=2)).astype(np.float32),.8);T=1-(1-T)*kertas
simpan(w*T[...,None]*np.array([1,.995,.97]),al,'tangan-naskah.png')
# Pintu dari dekat: celah hijaunya dibuat bening, supaya Bu Yati bisa berdiri di belakang daun pintu.
a=np.asarray(Image.open(AKAR+'/_lembar-bersama/pintu-dekat-hijau.jpg').convert('RGB')).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2];hijau=np.clip((g-np.maximum(r,b)-25)/110,0,1);l,k=nd.label(hijau>.05);n=nd.sum(hijau,l,range(1,k+1));hijau*=l==1+int(np.argmax(n));dekat=nd.binary_dilation(hijau>.02,iterations=4)
a[...,1]=np.where(dekat,np.minimum(g,np.maximum(r,b)*1.0),g);simpan(a,1-hijau,'pintu-dekat.png');q=np.where(hijau>.9);print('celah',q[1].min(),q[1].max(),q[0].min(),q[0].max())
# Pintu yang terbuka lebih lebar, supaya Bu Yati dan sapu yang digenggamnya muat di celah: daun pintunya dirapatkan ke arah engsel, seperti pintu yang diputar.
KIRI,DAUN,ENGSEL,BARU,ATAS=1001,1142,1685,1382,243 # titik gambar 2688: tepi kiri celah, tepi daun lama, engsel, tepi daun baru, bawah kusen atas
q=np.dstack([a,(1-hijau)*255]).clip(0,255);daun=q[ATAS:,DAUN-6:ENGSEL].copy();daun[...,:3]*=daun[...,3:]/255;n=ENGSEL-BARU
kecil=np.dstack([np.asarray(Image.fromarray(daun[...,i].astype(np.float32)).resize((n,daun.shape[0]),Image.LANCZOS)) for i in range(4)]).clip(0,255);kecil[...,:3]=np.where(kecil[...,3:]>1,kecil[...,:3]/np.maximum(kecil[...,3:],1)*255,0)
q[ATAS:,KIRI+1:ENGSEL,3]=0;q[ATAS:,BARU:ENGSEL]=kecil;Image.fromarray(q.clip(0,255).round().astype(np.uint8)).save(P+'pintu-dekat-lebar.png',compress_level=3);print('celah lebar',KIRI,BARU)
