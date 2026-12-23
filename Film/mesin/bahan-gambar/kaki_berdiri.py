# Badan bawah berdiri (celana dan sepatu, satu gambar) dari lembar pose asli tokoh. Dipakai seperti gambar kursi: badan atas ditaruh di atasnya,
# sehingga semua pose badan atas bisa dipakai duduk maupun berdiri.
#   python kaki_berdiri.py Samsul 2 868 [periksa.jpg]     tokoh ke-2 dari kiri, dipotong di baris 868 (tepat di bawah ujung jaket)
import sys,numpy as np
from PIL import Image
from potong import AKAR
from badan_utuh import potongan
nama,ke,baris=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);NAIK=110
import potong,badan_utuh
penuh=badan_utuh.kunci(badan_utuh.baca(AKAR+f'/{nama}/gambar-asli/pose.jpg'));w,al=penuh
from scipy import ndimage as nd
lb,n=nd.label(al>.5);uk=nd.sum(al>.5,lb,range(1,n+1));kot=nd.find_objects(lb);besar=sorted(sorted(range(n),key=lambda i:-uk[i])[:4],key=lambda i:kot[i][1].start);i=besar[ke-1]
T=nd.grey_dilation(np.where(lb==i+1,1,0),size=5);ys,xs=kot[i];a=al*(T>0);y1=ys.stop+6;x0,x1=max(0,xs.start-6),xs.stop+6
q=np.dstack([w,a*255])[baris:y1,x0:x1];k=np.where(q[...,3].max(0)>20)[0];q=q[:,max(0,k[0]-6):k[-1]+7]
# Bagian atas polos dan makin sempit ke atas (lengkung pinggul), jadi tersembunyi di balik ujung jaket pada semua pose.
u=np.where(q[0,:,3]>128)[0];lebar=q.shape[1];X=np.arange(lebar);warna=np.median(q[4:40][:,u[0]+40:u[-1]-40].reshape(-1,4),0)*[.90,.90,.92,1];atas=np.zeros((NAIK,lebar,4))
for r in range(NAIK):
    d=NAIK-r;t=46*(1-np.exp(-(d/26.)**1.5));e=np.minimum(X-(u[0]+t),(u[-1]-t)-X);tinta=np.clip((7.5-e)/2,0,1)[:,None];atas[r]=warna*(1-tinta)+np.array([16,20,24,255.])*tinta;atas[r,:,3]=255*np.clip(e+.5,0,1)
o=np.concatenate([atas,q]);O=Image.fromarray(o.clip(0,255).round().astype(np.uint8));O.save(AKAR+f'/../bahan/properti/berdiri-{nama}.png')
m=o[...,3]>128;t=np.where(m[NAIK])[0];s=np.where(m.any(1))[0];print(O.size,'ujung baju di baris',NAIK,'celana',t[0],t[-1],'tengah',round((t[0]+t[-1])/2),'sol',s[-1],'| tinggi tokoh',ys.stop-ys.start)
if len(sys.argv)>4:B=Image.new('RGB',O.size,(185,162,124));B.paste(O,(0,0),O);B.save(sys.argv[4],quality=90)
