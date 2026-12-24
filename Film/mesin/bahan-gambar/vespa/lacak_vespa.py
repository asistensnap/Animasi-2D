# Contoh dari adegan gang penutup. Jalankan dari folder kerja; gambar asli 24 per detik ada di flow/g3/0001.jpg dan seterusnya. Untuk video lain, ganti angka letak dan ukurannya. Lihat Film/CARA-KERJA.md.
# Letak Vespa di tiap gambar asli (24 per detik), diukur dari gambar ke gambar
import numpy as np,json
from PIL import Image
G=[np.asarray(Image.open(f'flow/g3/{i:04d}.jpg').convert('RGB')).astype(np.float32)[:, :, :] for i in range(1,62)]
# jendela badan Vespa dan kedua pengendara di gambar ke-25 (indeks 24, 1.0 detik)
def cocok(a,b,x0,x1,y0,y1,dx0,r=16,ry=3):
    T=a[y0:y1:2,x0:x1];best={}
    for dy in range(-ry,ry+1):
        for dx in range(dx0-r,dx0+r+1):
            u0,u1=x0+dx,x1+dx;l=max(0,-u0);h=max(0,u1-1920)
            if (x1-x0)-l-h<60:continue
            d=np.abs(T[:,l:(x1-x0)-h]-b[y0+dy:y1+dy:2,u0+l:u1-h]).mean();best[dx,dy]=d
    (dx,dy)=min(best,key=best.get);e=best[dx,dy]
    def sub(p,q):
        if p is None or q is None:return 0
        return .5*(p-q)/max(1e-6,p-2*e+q)
    return dx+sub(best.get((dx-1,dy)),best.get((dx+1,dy))),dy+sub(best.get((dx,dy-1)),best.get((dx,dy+1))),e
X={24:0.};Y={24:0.};E={}
A=(780,1200,600,985)   # kiri, kanan, atas, bawah di gambar indeks 24
for arah in (1,-1):
    v=-24 if arah==1 else 22;i=24
    while 0<=i+arah<len(G):
        x0=int(round(A[0]+X[i]));x1=int(round(A[1]+X[i]));l=max(0,x0);h=min(1920,x1)
        if h-l<110:break
        dx,dy,e=cocok(G[i],G[i+arah],l,h,A[2],A[3],int(round(v)));X[i+arah]=X[i]+dx;Y[i+arah]=Y[i]+dy;E[i+arah]=e;v=dx;i+=arah
K=sorted(X);print([(k,round(X[k],1),round(Y[k],1),round(float(E.get(k,0)),1)) for k in K]);json.dump({'X':{k:float(X[k]) for k in K},'Y':{k:float(Y[k]) for k in K}},open('vespa.json','w'))
