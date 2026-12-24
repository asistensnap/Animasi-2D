# Bunga di kaus Nara selalu di dada kirinya dan selalu terlihat, ke mana pun ia menghadap.
#   python bunga_nara.py      Hasil: potongan/rangka/pose-<nama>-bunga.png atau -cermin.png, pose.json. Sesudahnya jalankan leher_menyatu.py Nara
# -cermin dipakai untuk arah:-1: gambarnya dibalik mesin, jadi bunganya ditaruh di sisi sebaliknya supaya di layar tetap di dada kiri.
import json,numpy as np
from PIL import Image
from scipy import ndimage as nd
from potong import AKAR
D=AKAR+'/Nara/potongan/rangka/';J=json.load(open(D+'pose.json',encoding='utf8'));R=26
baca=lambda n:np.asarray(Image.open(D+f'pose-{n}.png').convert('RGBA')).astype(np.float64)
def rata(a,x,y,r=21): # warna kaus tanpa bunga: diisi halus dari kain di sekelilingnya
    a=a.copy();Y,X=np.mgrid[:a.shape[0],:a.shape[1]];m=np.hypot(X-x,Y-y)<r;k=(slice(y-r-6,y+r+7),slice(x-r-6,x+r+7));q=a[k][...,:3];mk=m[k]
    i=nd.distance_transform_edt(mk,return_distances=False,return_indices=True);q=np.where(mk[...,None],q[i[0],i[1]],q)
    for _ in range(600):q=np.where(mk[...,None],np.stack([nd.uniform_filter(q[...,c],3) for c in range(3)],-1),q)
    a[k][...,:3]=q;return a
# bunga asli diambil dari pose naskah-turun, tembus pandang di luar garisnya
P=baca('naskah-turun');bx,by=304,183
c=P[by-R:by+R+1,bx-R:bx+R+1,:3];kain=rata(P,bx,by)[by-R:by+R+1,bx-R:bx+R+1,:3];beda=np.abs(c-kain).sum(-1);isi=nd.binary_fill_holes(nd.binary_closing(beda>60,iterations=1));l,n=nd.label(isi);isi=l==np.argmax(nd.sum(isi,l,range(n+1)))
cy,cx=nd.center_of_mass(isi);print('pusat bunga',round(bx-R+cx,1),round(by-R+cy,1),'lebar',int(isi.any(0).sum()));al=nd.gaussian_filter(isi.astype(float),.7)[...,None]
def tempel(a,x,y):a=a.copy();k=(slice(y-R,y+R+1),slice(x-R,x+R+1));a[k][...,:3]=a[k][...,:3]*(1-al)+c*al;return a
def simpan(asal,nama,a):Image.fromarray(a.clip(0,255).round().astype(np.uint8)).save(D+f'pose-{nama}.png',compress_level=3);J[nama]=dict(J[asal]);print(nama)
simpan('naskah','naskah-bunga',tempel(baca('naskah'),244,163))           # menghadap kanan: tepat di samping kertas
simpan('naskah','naskah-cermin',tempel(baca('naskah'),152,170))
simpan('naskah-turun','naskah-turun-cermin',tempel(rata(P,bx,by),166,180))
simpan('naskah-tawa','naskah-tawa-cermin',tempel(rata(baca('naskah-tawa'),333,196),222,184))
json.dump(J,open(D+'pose.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
