# Badan utuh dengan kedua lengan sudah digambar (pose tangan), dipotong dari lembar hijau dan disejajarkan ke badan rangka.
# Pakai: python lengan_utuh.py [BuYati ...]    Hasil: potongan/<rangka>/pose-<nama>.png + pose.json
import sys,os,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
from potong import baca,kunci,komponen,AKAR
B=lambda s:AKAR+'/'+s
# rangka: (tokoh, folder) -> daftar (lembar, urutan nama kiri ke kanan)
LEMBAR={
 'BuYati':('BuYati','rangka',[('BuYati/gambar-asli/lengan/1.jpg',['pangku','lihat','tiga','mana']),('BuYati/gambar-asli/lengan/2.jpg',['silang','kibas','dada','kaget']),('BuYati/gambar-asli/lengan/3.jpg',['sapu','tunjuk','aku','pinggang'])]),
 'Sutradara':('Sutradara','rangka',[('Sutradara/gambar-asli/lengan/1.jpg',['tulis','dengar','acung','satu']),('Sutradara/gambar-asli/lengan/2.jpg',['lepas','catat','sana','jelas'])]),
 'Joko':('Joko','rangka-kurir-helm',[('Joko/gambar-asli/lengan-kurir/1.jpg',['pangku','tepuk','bayar','saya'])]),
 # Menit 2 (audisi). Tokoh yang sudah punya pose kartu memakai kunci berakhiran -2.
 'MpokOneng-2':('MpokOneng','rangka',[('MpokOneng/gambar-asli/lengan/1.jpg',['sapa','izin','tiga'])]),
 'PakDarmo-2':('PakDarmo','rangka',[('PakDarmo/gambar-asli/lengan/1.jpg',['kopi','seruput','permisi'])]),
 'Alin-2':('Alin','rangka',[('Alin/gambar-asli/lengan/1.jpg',['tas','dada','kibas','peluk'])]),
 'Joni-2':('Joni','rangka',[('Joni/gambar-asli/lengan/1.jpg',['sini','masadepan','bangga','kuping'])]),
 'Samsul-2':('Samsul','rangka',[('Samsul/gambar-asli/lengan/1.jpg',['baca','perut','pasrah','tanya'])]),
}
for f,nn in(('kartu-1',['PakDarmo','Romi','Alin','Samsul']),('kartu-2',['BuMaya','BangUsman','MpokOneng','Joni'])):
    for i,n in enumerate(nn):LEMBAR[n]=(n,'rangka',[('_lembar-bersama/'+f+'.jpg',[None]*i+['kartu']+[None]*(3-i))])
_gudang={}
def lembar(p,n=4):
    if p in _gudang:return _gudang[p]
    w,al=kunci(baca(B(p)));lb,besar,sisa=komponen(al,9000);besar=sorted(sorted(besar,key=lambda k:-k['luas'])[:n],key=lambda k:k['x0']);assert len(besar)==n,(p,len(besar))
    milik={k['id']:i for i,k in enumerate(besar)}
    for s in sisa:
        x,y=(s['x0']+s['x1'])/2,(s['y0']+s['y1'])/2;d=[max(k['x0']-x,x-k['x1'],0)+max(k['y0']-y,y-k['y1'],0) for k in besar];i=int(np.argmin(d))
        if d[i]<30:milik[s['id']]=i
    peta=np.full(lb.max()+1,-1)
    for a,i in milik.items():peta[a]=i
    L=peta[lb];L[lb==0]=-1;T=nd.grey_dilation(L,size=7);out=[]
    for i,k in enumerate(besar):
        m=10;s=np.s_[max(0,k['y0']-m):k['y1']+m,max(0,k['x0']-m):k['x1']+m];out.append((w[s],al[s]*(T[s]==i)))
    _gudang[p]=out;return out
def kecil(w,al,f,luar):
    "Perkecil f kali, bagian luar diisi warna penanda."
    from PIL import Image as I
    v=w*al[...,None]+luar*(1-al[...,None]);n=(max(4,round(w.shape[1]*f)),max(4,round(w.shape[0]*f)))
    return np.dstack([np.asarray(I.fromarray(v[...,k].astype(np.float32)).resize(n,I.BOX)) for k in range(3)])
def cocokkan(w,al,bd,skala,f=1/5):
    "Cari s,dx,dy sehingga gambar pose (s kali) menutup badan rangka. Hasil dalam titik gambar badan."
    ba=bd[...,3].astype(np.float32)/255;bw=bd[...,:3].astype(np.float32)
    # Lubang lengan yang gelap di badan rangka tidak ikut dihitung.
    A=np.asarray(Image.fromarray(ba).resize((round(ba.shape[1]*f),round(ba.shape[0]*f)),Image.BOX));Q=kecil(bw,ba,f,0.);baik=None
    A=np.where(A>.9,1.,0.);A=nd.binary_erosion(A>0,iterations=2).astype(np.float32)
    for s in skala:
        V=kecil(w,al,f*s,np.array([-160.,420.,-160.]));V=np.dstack([nd.gaussian_filter(V[...,k],1) for k in range(3)])
        F=(V.shape[0]+A.shape[0],V.shape[1]+A.shape[1]);r=lambda z:np.fft.rfft2(z,F);cA=np.conj(r(A));c=np.zeros(F)
        for k in range(3):
            q=nd.gaussian_filter(Q[...,k],1);c+=(np.fft.irfft2(r(V[...,k]**2)*cA-2*r(V[...,k])*np.conj(r(A*q)),F)+(A*q*q).sum())
        c/=A.sum();i=np.unravel_index(c.argmin(),c.shape);dy=i[0]-(F[0] if i[0]>V.shape[0] else 0);dx=i[1]-(F[1] if i[1]>V.shape[1] else 0)
        if baik is None or c[i]<baik[0]:baik=(float(c[i]),s,-dx/f,-dy/f)
    return baik
# Arah hadap (1 = gambar dicerminkan) dan rentang skala tiap tokoh, sudah dicek dengan mata.
BALIK={'BuYati':{'tiga','mana','dada','kaget','aku','pinggang'},'Sutradara':'semua','Joni':'semua','MpokOneng':'semua'}
SKALA={'BuYati':(.94,1.0),'Sutradara':(.82,.88),'Joko':(.86,.92),'MpokOneng-2':(.86,.90),'PakDarmo-2':(.66,.72),'Alin-2':(.75,.80),'Joni-2':(.98,1.05),'Samsul-2':(1.04,1.11)}
# Tokoh yang tasnya menggantung di badan rangka: hanya bagian atas badan yang dicocokkan.
ATAS={'MpokOneng-2':.40}
def satu(q):
    n,p,i,x=q;nama,rk,_=LEMBAR[n];d=B(f'{nama}/potongan/{rk}/');bd=np.asarray(Image.open(d+'badan.png').convert('RGBA'));bd=bd.copy();bd[int(bd.shape[0]*ATAS.get(n,1)):,:,3]=0;w,al=lembar(p,len(next(nn for q,nn in LEMBAR[n][2] if q==p)))[i]
    a,b=SKALA.get(n,(.60,1.02));R=np.arange(a,b+.001,.01 if n in SKALA else .02);cermin=lambda:(w[:,::-1],al[:,::-1])
    if n.endswith('-2') and n not in BALIK: # arah hadap dipilih dari yang paling cocok dengan badan rangka
        u,v=cermin();p1=cocokkan(w,al,bd,R[::2],1/8);p2=cocokkan(u,v,bd,R[::2],1/8);print(n,x,'lurus %.0f skala %.2f, cermin %.0f skala %.2f'%(p1[0],p1[1],p2[0],p2[1]),flush=True)
        if p2[0]<p1[0]:w,al=u,v
    elif BALIK.get(n)=='semua' or x in BALIK.get(n,()):w,al=cermin()
    k,s,dx,dy=cocokkan(w,al,bd,R,1/4)
    Image.fromarray(np.dstack([w,al*255]).clip(0,255).round().astype(np.uint8)).save(d+f'pose-{x}.png',compress_level=3)
    return n,x,dict(s=round(float(s),4),dx=float(dx),dy=float(dy),cocok=round(k)),al.shape
if __name__=='__main__':
    from multiprocessing import Pool
    T=[(n,p,i,x) for n in sys.argv[1:] or list(LEMBAR) for p,nn in LEMBAR[n][2] for i,x in enumerate(nn) if x]
    for n,x,q,u in Pool(3).imap(satu,T,chunksize=2):
        print(n,x,q,u,flush=True);nama,rk,_=LEMBAR[n];f=B(f'{nama}/potongan/{rk}/pose.json');J=json.load(open(f)) if os.path.exists(f) else {}
        J[x]={**J.get(x,{}),**q,'w':u[1],'h':u[0]};json.dump(J,open(f,'w'),indent=1)
