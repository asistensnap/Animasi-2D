# Mencocokkan bagian tubuh dengan gambar pose berdiri, supaya ukuran dan letaknya persis gambar aslinya.
import sys,os,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
from potong import *
from data_kepala import WAJAH
# Pada lembar Sutradara hanya pose, badan dan panggulnya yang menghadap kiri, jadi tiga itu dicerminkan.
CERMIN={'Sutradara':('pose','badan','bawah')}
def bagian(nama):
    w,al=kunci(baca(AKAR+'/'+nama+'/gambar-asli/bagian.jpg'));H,W=al.shape;lb,b,s=komponen(al,4000)
    atas=sorted([k for k in b if k['y0']<H*.42 and k['y1']-k['y0']>H*.15],key=lambda k:k['x0']+k['x1']);bawah=sorted([k for k in b if k['y0']>=H*.42],key=lambda k:k['x0']+k['x1'])
    nm=['kepala','badan','lengan-lemas','lengan-jauh','lengan-buka','lengan-kepal','lengan-tunjuk'];nb=['kaki-1','kaki-2','bawah']
    assert len(atas)==7 and len(bawah)==3,(nama,len(atas),len(bawah));h={}
    for n,k in list(zip(nm,atas))+list(zip(nb,bawah)):
        m=10;q=np.s_[max(0,k['y0']-m):k['y1']+m,max(0,k['x0']-m):k['x1']+m];A=al[q]*nd.binary_dilation(lb[q]==k['id'],iterations=4);h[n]=(w[q].copy(),A);
        if n in CERMIN.get(nama,()):h[n]=(h[n][0][:,::-1].copy(),A[:,::-1].copy())
    return h
def figur(nama):
    w,al=kunci(baca(AKAR+'/'+nama+'/gambar-asli/pose.jpg'));lb,b,s=komponen(al,40000);k=min(b,key=lambda k:k['x0']);m=30
    q=np.s_[max(0,k['y0']-m):k['y1']+m,max(0,k['x0']-m):k['x1']+m];A=al[q]*nd.binary_dilation(lb[q]==k['id'],iterations=4)
    if 'pose' in CERMIN.get(nama,()):return w[q][:,::-1].copy(),A[:,::-1].copy()
    return w[q],A
def kecil(w,al,s):
    "Perkecil gambar dengan rata rata, hasil sudah dikali alfa."
    im=np.dstack([w*al[...,None],al*255]).clip(0,255).astype(np.uint8);n=(max(2,round(im.shape[1]*s)),max(2,round(im.shape[0]*s)))
    return np.dstack([np.asarray(Image.fromarray(im[...,k]).resize(n,Image.BOX if s<1 else Image.BILINEAR)) for k in range(4)]).astype(np.float32)
def cocok(bag,fig,skala,q=1/7,daerah=None):
    "Letak terbaik bagian pada gambar pose. Mengembalikan skala, x, y (sudut kiri atas di gambar pose) dan nilai beda."
    I=kecil(*fig,q);hijau=np.array([0,255,0,0],np.float32);I=I+hijau*(1-I[...,3:]/255);I[...,3]=I[...,3];terbaik=None
    for s in skala:
        T=kecil(*bag,q*s);M=(T[...,3]/255>.6).astype(np.float32);t=T*M[...,None]
        F=(I.shape[0]+T.shape[0],I.shape[1]+T.shape[1]);f=lambda z:np.fft.rfft2(z,F);fM=np.conj(f(M));c=0
        for k in range(4):c=c+np.fft.irfft2(f(I[...,k]**2)*fM-2*f(I[...,k])*np.conj(f(t[...,k])),F)+(t[...,k]**2).sum()
        c=c[:I.shape[0],:I.shape[1]]/M.sum()/4
        if daerah is not None:
            y0,y1,x0,x1=[v*q for v in daerah];z=np.full_like(c,1e9);z[int(max(0,y0)):int(y1)+1,int(max(0,x0)):int(x1)+1]=0;c=c+z
        i=np.unravel_index(c.argmin(),c.shape)
        if terbaik is None or c[i]<terbaik[0]:terbaik=(float(c[i]),float(s),i[1]/q,i[0]/q)
    return terbaik
def kepala_siap(nama):
    d=WAJAH[nama];m=np.asarray(Image.open(AKAR+f'/{nama}/potongan/kepala-b1.png')).astype(np.float32);x0,x1,y0,y1=d['leher'];H,W=m.shape[:2]
    f=1-np.clip((np.arange(H)-y0)/(y1-y0),0,1);A=m[...,3]/255;A[:,x0:x1]*=f[:,None];return m[...,:3],A
if __name__=='__main__':
    for nama in sys.argv[1:]:
        b=bagian(nama);fig=figur(nama);H,W=fig[1].shape;hasil={}
        if nama=='Alin':
            # Lembar bagian Alin digambar lebih besar daripada posenya: cari satu skala untuk semua bagian.
            nilai=[(sum(cocok(b[n],fig,[s])[0] for n in ('lengan-lemas','bawah','badan')),s) for s in np.arange(.66,.86,.02)];s=min(nilai)[1]
        else:s=min((cocok(b['badan'],fig,[s])[0],s) for s in (.98,.99,1.0,1.01))[1]
        q=1/4
        for n in ('badan','lengan-lemas','lengan-jauh'):hasil[n]=cocok(b[n],fig,[s],q,(H*.1,H*.4,0,W))
        for n in ('kaki-1','kaki-2','bawah'):hasil[n]=cocok(b[n],fig,[s],q,(H*.36,H*.75,0,W))
        kep=kepala_siap(nama);r0=b['kepala'][1].shape[1]*s/kep[1].shape[1];hasil['kepala']=cocok(kep,fig,np.arange(r0*.8,r0*1.16,.0125),1/5,(0,H*.1,0,W))
        json.dump(dict(tinggi=H,lebar=W,letak=hasil),open(AKAR+f'/{nama}/potongan/cocok.json','w'))
        print(nama,{k:[round(v[0]),round(v[1],2),round(v[2]),round(v[3])] for k,v in hasil.items()},flush=True)

        # Rakitan di sebelah gambar pose untuk diperiksa mata.
        L=[('lengan-jauh',b),('kaki-2',b),('kaki-1',b),('bawah',b),('badan',b),('lengan-lemas',b),('kepala',{'kepala':kep})];K=Image.new('RGBA',(W+60,H+20),(120,150,190,255))
        for n,sumber in L:
            c,sk,x,y=hasil[n];w,A=sumber[n];im=Image.fromarray(np.dstack([w,A*255]).clip(0,255).astype(np.uint8));im=im.resize((round(im.width*sk),round(im.height*sk)),Image.LANCZOS);K.alpha_composite(im,(max(0,round(x)),max(0,round(y))))
        F=Image.fromarray(np.dstack([fig[0],fig[1]*255]).clip(0,255).astype(np.uint8));o=Image.new('RGBA',(2*W+90,H+20),(120,150,190,255));o.alpha_composite(F,(0,0));o.alpha_composite(K,(W+30,0));o.convert('RGB').resize((o.width//2,o.height//2),Image.LANCZOS).save(AKAR+f'/{nama}/potongan/cek-rakitan.jpg',quality=88)
