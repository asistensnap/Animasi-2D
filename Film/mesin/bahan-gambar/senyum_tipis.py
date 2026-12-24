# Wajah "s1": wajah b1 dengan bibir tersenyum tipis dari f7. Dipakai saat tokoh diam dan senang tanpa bicara.
#   python senyum_tipis.py Nara 343 416 440 476      kotak bibir f7 di kepala-f7.png
import sys,json,os,shutil,numpy as np
from PIL import Image,ImageFilter
from potong import AKAR
n,kotak=sys.argv[1],list(map(int,sys.argv[2:6]));D=AKAR+'/'+n+'/potongan/'
for f in('','menyatu/'):
    b=Image.open(D+f+'kepala-b1-tanpa.png').convert('RGBA');s=Image.open(D+f+'kepala-f7.png').convert('RGBA');a=np.asarray(b).astype(float);c=np.asarray(s).astype(float)
    m=Image.new('L',b.size,0);m.paste(255,kotak);m=np.asarray(m.filter(ImageFilter.GaussianBlur(4))).astype(float)/255
    x0,y0,x1,y1=kotak;t=[(x0-6,y0-6),(x1+4,y0-6)];d=np.mean([a[y-3:y+3,x-3:x+3,:3].mean((0,1))-c[y-3:y+3,x-3:x+3,:3].mean((0,1)) for x,y in t],0);print(f or 'biasa','beda warna kulit',d.round(1))
    c[...,:3]+=d;o=a.copy();o[...,:3]=a[...,:3]*(1-m[...,None])+c[...,:3]*m[...,None];Image.fromarray(o.clip(0,255).round().astype(np.uint8)).save(D+f+'kepala-s1.png')
p=D+'menyatu/dagu.json';J=json.load(open(p,encoding='utf8'));J['s1']=J['b1'];json.dump(J,open(p,'w',encoding='utf8'))
