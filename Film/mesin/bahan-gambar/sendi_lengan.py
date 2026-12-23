# Titik bahu, siku, pergelangan, ujung tangan tiap pose lengan utuh (titik gambar pose-<nama>.png), lalu topeng tangan
# yang harus digambar di atas meja atau paket. Pakai: python sendi_lengan.py
import json,numpy as np
from PIL import Image
from scipy import ndimage as nd
from potong import AKAR
Y0=lambda n,y=0:(n-165,125+y);Y1=lambda n,y=0:(n+150,130+y)
# bebas: seberapa bebas lengan itu bergerak kecil (0 = menempel di badan atau pangkuan)
SENDI={
 ('BuYati','rangka',.97):{
  'pangku':([Y0(252),(70,345),(250,455),(330,500)],[Y1(252),(455,355),(350,440),(300,510)],0,0),
  'lihat':([Y0(254),(55,335),(185,220),(250,150)],[Y1(254),(465,320),(505,215),(510,130)],1,1),
  'tiga':([Y0(246,25),(60,345),(225,470),(290,530)],[Y1(246,25),(485,320),(510,185),(520,60)],0,1),
  'mana':([Y0(287),(100,285),(88,320),(40,380)],[Y1(287),(485,320),(560,320),(640,360)],1,1),
  'silang':(None,None,0,0),
  'kibas':([Y0(315),(85,325),(85,190),(50,60)],[Y1(315),(535,320),(430,450),(385,520)],1,0),
  'dada':([Y0(247),(60,345),(225,460),(290,520)],[Y1(247),(505,310),(375,200),(290,160)],0,.35),
  'kaget':([Y0(256),(50,335),(130,250),(150,150)],[Y1(256),(480,320),(505,225),(530,120)],1,1),
  'sapu':([Y0(267),(50,350),(170,370),(215,370)],[Y1(267),(480,340),(400,440),(350,510)],.3,0),
  'tunjuk':([Y0(388),(170,335),(115,200),(40,110)],[Y1(388),(605,330),(510,440),(460,510)],1,0),
  'aku':([Y0(252),(60,345),(225,460),(290,520)],[Y1(252),(505,310),(380,215),(330,190)],0,.35),
  'pinggang':(None,None,0,0)},
 ('Sutradara','rangka',.845):{n:([(80,160),(50,400),(235,440),(350,460)],[(430,165),*k],0,b) for n,k,b in[
  ('tulis',[(455,370),(520,410),(560,420)],.6),('dengar',[(490,380),(520,250),(545,150)],1),('acung',[(490,310),(565,240),(640,180)],1),('satu',[(500,380),(535,240),(535,100)],1),
  ('lepas',[(485,400),(540,270),(560,170)],1),('catat',[(450,380),(490,410),(530,430)],.6),('sana',[(480,330),(590,410),(620,510)],1),('jelas',[(500,385),(540,250),(580,150)],1)]},
 ('Joko','rangka-kurir-helm',.865):{
  'pangku':([(75,145),(45,400),(190,520),(300,570)],[(390,140),(440,360),(455,490),(520,570)],0,0),
  'tepuk':([(85,145),(40,400),(220,440),(350,460)],[(400,140),(450,370),(465,490),(540,570)],1,0),
  'bayar':([(72,145),(45,400),(185,515),(310,570)],[(388,140),(420,350),(505,365),(630,385)],0,1),
  'saya':([(68,145),(40,380),(215,310),(310,240)],[(385,140),(435,360),(455,480),(530,570)],.35,0)},
}
from PIL import ImageDraw
# Bagian yang ikut digambar di depan barang: lengan jaket jauh Joko di atas paket, kepalan Bu Yati di depan gagang sapu.
TAMBAH={'Joko':[(396,385),(470,385),(512,470),(505,500),(450,520),(420,500),(396,440)]}
KEPAL=[(120,322),(160,334),(196,312),(238,318),(252,344),(238,384),(232,404),(196,414),(120,412)]
def poli(u,p):
    m=Image.new('L',(u[1],u[0]),0);ImageDraw.Draw(m).polygon(p,fill=255);return np.asarray(m)>0
def tangan(p,atas):
    "Kulit tangan dan lengan bawah, pulpen, dan garis tepinya. Leher tidak ikut."
    a=np.asarray(Image.open(p)).astype(int);r,g,b,A=[a[...,k] for k in range(4)]
    kulit=(A>120)&(r>150)&(r-g>38)&(r-g<92)&(g-b>8)&(g-b<75)&(g>95)&(r-b>45);biru=(A>120)&(b>r+18)&(b>85)
    kulit[:atas]&=~(np.abs(np.arange(a.shape[1])-253)<85)[None,:]
    m=nd.binary_opening(kulit,iterations=2)|biru;lb,n=nd.label(nd.binary_dilation(m,iterations=2));uk=np.bincount(lb.ravel());m=(uk>1500)[lb]&(lb>0)
    m=nd.binary_fill_holes(nd.binary_closing(m,iterations=5));gelap=(A>90)&(r+g+b<175)&(np.maximum(np.maximum(r,g),b)-np.minimum(np.minimum(r,g),b)<42);m=m|(nd.binary_dilation(m,iterations=3)&gelap)|(nd.binary_dilation(m,iterations=1)&(A>0))
    return nd.gaussian_filter(m.astype(np.float32),.8).clip(0,1),a
for (n,rk,s),D in SENDI.items():
    d=f'{AKAR}/{n}/potongan/{rk}/';J=json.load(open(d+'pose.json'))
    for x,(a,b,fa,fb) in D.items():
        J[x].update(s=s,sendi=[a,b],bebas=[fa,fb])
        if (n,x)==('BuYati','sapu'):
            m,u=tangan(d+'pose-sapu.png',0);m=nd.gaussian_filter((nd.binary_fill_holes((m>.5)&poli(u.shape,KEPAL))).astype(np.float32),.8);u[...,3]=(u[...,3]*m).round();Image.fromarray(u.astype(np.uint8)).save(d+'pose-sapu-depan.png');J[x]['depan']=True
        if n!='BuYati':
            m,u=tangan(d+f'pose-{x}.png',170 if n=='Sutradara' else 130);m=np.maximum(m,nd.gaussian_filter(poli(u.shape,TAMBAH[n]).astype(np.float32),.8)) if n in TAMBAH and x!='bayar' else m;u[...,3]=(u[...,3]*m).round();Image.fromarray(u.astype(np.uint8)).save(d+f'pose-{x}-depan.png',compress_level=3);J[x]['depan']=True
    json.dump(J,open(d+'pose.json','w'),indent=1);print(n,len(D))
