# Tokoh utuh tanpa kepala (badan, lengan, kaki menyatu dalam satu gambar) dari lembar hijau, disejajarkan ke rangka lewat garis bahu.
# Pakai: python badan_utuh.py    Hasil: potongan/<rangka>/pose-<nama>.png + pose.json (utuh, tapak = titik sol terendah, kartu = sudut kartu)
import json,os,sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
from potong import baca,kunci,komponen,AKAR
B=lambda s:AKAR+'/'+s
# lembar: (nama pose, [(tokoh, rangka, pose acuan bahu, dicerminkan)]) urut kiri ke kanan
LEMBAR={
 'duduk-lorong':('duduk',[('Romi','rangka','kartu',0),('Alin','rangka','kartu',0),None,('Samsul','rangka','kartu',1)]),
 'berdiri-lorong':('berdiri',[('BangUsman','rangka','kartu',0),('PakDarmo','rangka','kartu',0),('BuMaya','rangka','kartu',0),('MpokOneng','rangka','kartu',0),('Joni','rangka','kartu',1)]),
 'joko-paket':('duduk',[('Joko','rangka-kurir-helm','pangku',0),'paket']),
 'kursi-m2':('berdirikopi',['kursi-MpokOneng','kursi-PakDarmo','kursi-Alin',('PakDarmo','rangka','kopi',0)]),
 'berdua-m2':('teriak',['kursi-berdua',('Samsul','rangka','pasrah',0)]),
}
# Pose yang bahunya miring jauh dari pose acuan: s, dx, dy dihitung dari lebar dan letak leher.
TETAP={('Samsul','teriak'):(.86,-148.,-151.)}
def potongan(p,n):
    w,al=kunci(baca(B('_lembar-bersama/'+p+'.jpg')));lb,besar,sisa=komponen(al,9000);besar=sorted(sorted(besar,key=lambda k:-k['luas'])[:n],key=lambda k:k['x0']);assert len(besar)==n,(p,len(besar))
    milik={k['id']:i for i,k in enumerate(besar)}
    for s in sisa:
        x,y=(s['x0']+s['x1'])/2,(s['y0']+s['y1'])/2;d=[max(k['x0']-x,x-k['x1'],0)+max(k['y0']-y,y-k['y1'],0) for k in besar];i=int(np.argmin(d))
        if d[i]<20:milik[s['id']]=i
    peta=np.full(lb.max()+1,-1)
    for a,i in milik.items():peta[a]=i
    L=peta[lb];L[lb==0]=-1;T=nd.grey_dilation(L,size=5);out=[]
    for i,k in enumerate(besar):
        m=8;s=np.s_[max(0,k['y0']-m):k['y1']+m,max(0,k['x0']-m):k['x1']+m];out.append((w[s],al[s]*(T[s]==i)))
    return out
def tepi(al):  # tepi kiri dan kanan tiap baris
    a=al>.5;y=np.where(a.any(1))[0];return y[0],np.array([[a[i].argmax(),a.shape[1]-1-a[i][::-1].argmax()] if a[i].any() else [np.nan]*2 for i in range(a.shape[0])],float)
def cocokkan(al,ref,rentang):
    "s,dx,dy supaya garis leher, bahu dan lengan atas sama dengan pose acuan (titik gambar acuan)."
    y0,E=tepi(al);r0,R=tepi(ref);H=ref.shape[0];ys=np.arange(r0+int(.03*H),r0+int(.44*H),2);baik=None
    for s in rentang:
        for dy in np.arange(-90,91,2):
            q=(ys-dy-(r0-y0*s))/s;q=q.round().astype(int);ok=(q>=0)&(q<len(E));ok[ok]&=~np.isnan(E[q[ok],0])
            if ok.mean()<.93:continue
            a=E[q[ok]]*s;b=R[ys[ok]];d=(b-a);dx=np.median(d);e=np.minimum(np.abs(d-dx),30).mean()
            if baik is None or e<baik[0]:baik=(e,s,dx,dy+r0-y0*s)
    return baik
def kartu(w,al):
    p=(w.min(2)>212)&(w.max(2)-w.min(2)<12)&(al>.9);p=nd.binary_opening(p,iterations=3);lb,n=nd.label(p);k=1+int(np.argmax(nd.sum(p,lb,range(1,n+1))));y,x=np.where(lb==k)
    return [[int(x[i]),int(y[i])] for i in((x+y).argmin(),(x-y).argmax(),(x+y).argmax(),(x-y).argmin())]
if __name__=='__main__':
    for p in sys.argv[1:] or list(LEMBAR):
        nama,isi=LEMBAR[p]
        for q,(w,al) in zip(isi,potongan(p,len(isi))):
            if q is None:continue
            if str(q).startswith('kursi-'):Image.fromarray(np.dstack([w,al*255]).clip(0,255).round().astype(np.uint8)).save(AKAR+f'/../bahan/properti/{q}.png');print(q,al.shape);continue
            if q=='paket':Image.fromarray(np.dstack([w,al*255]).clip(0,255).round().astype(np.uint8)).save(AKAR+'/../bahan/properti/paket-pipih.png');print('paket',al.shape);continue
            n,rk,acuan,balik=q;d=B(f'{n}/potongan/{rk}/');J=json.load(open(d+'pose.json'));A=J[acuan]
            if balik:w,al=w[:,::-1],al[:,::-1]
            ref=np.asarray(Image.open(d+f'pose-{acuan}.png'))[...,3]/255.;e,s,dx,dy=cocokkan(al,ref,np.arange(.55,1.35,.01))
            sol=np.where((al>.5).any(1))[0][-1];x=np.where((al[int(sol-.10*al.shape[0]):sol+1]>.5).any(0))[0]
            Image.fromarray(np.dstack([w,al*255]).clip(0,255).round().astype(np.uint8)).save(d+f'pose-{nama}.png',compress_level=3)
            J[nama]=dict(s=round(float(s*A['s']),4),dx=round(float(A['dx']+dx*A['s']),1),dy=round(float(A['dy']+dy*A['s']),1),w=al.shape[1],h=al.shape[0],utuh=True,tapak=[float((x[0]+x[-1])/2),float(sol)])
            if (n,nama) in TETAP:J[nama].update(zip(('s','dx','dy'),TETAP[n,nama]))
            if acuan=='kartu':J[nama]['kartu']=kartu(w,al)
            json.dump(J,open(d+'pose.json','w'),indent=1);print(n,nama,'selisih %.1f'%e,J[nama],flush=True)
