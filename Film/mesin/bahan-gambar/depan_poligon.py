# Bagian pose yang harus digambar di depan kepala atau tongsis: gelas yang diminum, tangan yang menutup kuping.
#   python depan_poligon.py        Hasil: pose-<nama>-depan.png dan "depan" di pose.json (titik gambar pose-<nama>.png)
import json,os,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from potong import AKAR
DEPAN={
 ('PakDarmo','duduk-seruput'):[
  [(290,20),(330,2),(395,0),(415,20),(420,120),(400,140),(370,150),(330,130),(312,110)],
  [(262,150),(285,120),(312,112),(345,138),(385,128),(418,130),(405,165),(360,220),(300,275),(250,300),(236,240)],
  [(400,20),(440,8),(480,22),(500,60),(500,205),(440,196),(415,150),(408,110)]],
 ('Joni','duduk-kuping'):[[(196,0),(262,0),(290,65),(290,127),(276,157),(246,183),(218,149),(200,95)]],
}
# Pantulan latar hijau pada kaca bening dinetralkan.
KACA=[('PakDarmo',n) for n in('berdirikopi','duduk-kopi','duduk-seruput','duduk-permisi')]
for n,x in KACA:
    p=f'{AKAR}/{n}/potongan/rangka/pose-{x}.png'
    for f in(p,p[:-4]+'-badan.png'):
        if os.path.exists(f):a=np.asarray(Image.open(f)).copy();a[...,1]=np.minimum(a[...,1],np.maximum(a[...,0],a[...,2]));Image.fromarray(a).save(f,compress_level=3)
for (n,x),L in DEPAN.items():
    d=f'{AKAR}/{n}/potongan/rangka/';a=np.asarray(Image.open(d+f'pose-{x}.png')).copy();m=Image.new('L',(a.shape[1],a.shape[0]),0)
    for p in L:ImageDraw.Draw(m).polygon(p,fill=255)
    a[...,3]=(a[...,3]*nd.gaussian_filter((np.asarray(m)>0).astype(np.float32),.7)).round();Image.fromarray(a).save(d+f'pose-{x}-depan.png',compress_level=3)
    J=json.load(open(d+'pose.json'));J[x]['depan']=True;json.dump(J,open(d+'pose.json','w'),indent=1);print(n,x)
