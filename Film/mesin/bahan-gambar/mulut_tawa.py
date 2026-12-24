# Wajah tertawa lepas (e1) dengan bukaan mulut bertingkat: e1-1 (terbuka penuh) sampai e1-6 (hampir rapat). Mulut aslinya dimampatkan ke arah bibir atas,
# kulit di bawahnya ikut naik, garis rahang tidak bergerak. Bibir bicara biasa tidak boleh ditempel di e1: mulut aslinya lebih besar, sisanya terlihat.
#   python mulut_tawa.py Nara 315 395 460 492      kotak mulut e1 di kepala-e1.png        lalu di adegan: tawa(o,t) di menit-3.mjs
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
from potong import AKAR
n,(x0,y0,x1,y1)=sys.argv[1],map(int,sys.argv[2:6]);D=AKAR+'/'+n+'/potongan/menyatu/';a=np.asarray(Image.open(D+'kepala-e1.png').convert('RGBA')).astype(np.float32);H,W=a.shape[:2]
kulit=np.median(a[y1+2:y1+12,(x0+x1)//2-25:(x0+x1)//2+25,:3].reshape(-1,3),0);beda=np.abs(a[...,:3]-kulit).sum(2);m=np.zeros((H,W),bool);m[y0:y1,x0:x1]=beda[y0:y1,x0:x1]>70;l,k=nd.label(nd.binary_closing(m,iterations=2));i=1+int(np.argmax(nd.sum(m,l,range(1,k+1))));m=nd.binary_fill_holes(l==i)
kol=np.where(m.any(0))[0];kx0,kx1=kol.min(),kol.max();atas=np.array([np.where(m[:,x])[0].min() for x in range(kx0,kx1+1)],float);bawah=np.array([np.where(m[:,x])[0].max() for x in range(kx0,kx1+1)],float);atas,bawah=nd.gaussian_filter1d(atas,2.5),nd.gaussian_filter1d(bawah,2.5)
print('mulut x',kx0,kx1,'y',atas.min().round(),bawah.max().round())
for no,buka in enumerate((1,.84,.68,.53,.40,.28),1):
    o=a.copy()
    for j,x in enumerate(range(kx0,kx1+1)):
        t,b=atas[j]+2,bawah[j]+2;c=np.arange(H,dtype=float)
        rahang=next((y for y in range(int(b)+6,H-1) if beda[y,x]>230 or a[y,x,3]<200),H-1)-7;lim=max(b+3,rahang)
        if b-t<3:continue
        q=t+(b-t)*buka;s=np.where(c<=t,c,np.where(c<=q,t+(c-t)/buka,np.where(c<lim,b+(c-q)*(lim-b)/max(1e-6,lim-q),c)))
        for ch in range(4):o[:,x,ch]=np.interp(s,c,a[:,x,ch])
    Image.fromarray(o.clip(0,255).round().astype(np.uint8)).save(D+'kepala-e1-%d.png'%no)
import json
J=json.load(open(D+'dagu.json',encoding='utf8'));J.update({'e1-%d'%i:J['e1'] for i in range(1,7)});json.dump(J,open(D+'dagu.json','w',encoding='utf8'))
