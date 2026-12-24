# Contoh dari adegan gang penutup. Jalankan dari folder kerja; gambar asli 24 per detik ada di flow/g3/0001.jpg dan seterusnya. Untuk video lain, ganti angka letak dan ukurannya. Lihat Film/CARA-KERJA.md.
# Pisahkan Vespa dan pengendaranya dari latar: titik yang tetap sama kalau gambarnya digeser mengikuti Vespa = Vespa; yang tetap sama tanpa digeser = latar
import numpy as np,json,os,sys
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,shift as geser,binary_closing,binary_opening,binary_fill_holes,label,binary_dilation
from concurrent.futures import ThreadPoolExecutor
J=json.load(open('vespa.json'));X={int(k):v for k,v in J['X'].items()};Y={int(k):v for k,v in J['Y'].items()}
for k in range(52,60):X[k]=2*X[k-1]-X[k-2]-.4;Y[k]=Y[51]
G={i:np.asarray(Image.open(f'flow/g3/{i+1:04d}.jpg').convert('RGB')).astype(np.float32) for i in list(range(0,62))+[176]}
KOTAK=(630,1290,400,1075);os.makedirs('topeng',exist_ok=True)
def potong(a,x0,x1,y0,y1):   # potongan dengan luar gambar = nan
    o=np.full((y1-y0,x1-x0,3),np.nan,np.float32);l=max(0,x0);h=min(1920,x1)
    if h>l:o[:,l-x0:h-x0]=a[y0:y1,l:h]
    return o
def beda(a,b):
    d=np.abs(a-b).mean(2);ok=np.isfinite(d);d=np.where(ok,d,0);w=gf(ok.astype(np.float32),2.2);return np.where(w>.35,gf(d,2.2)/np.maximum(w,1e-3),np.nan)
def satu(n):
    q=int(round(X[n]));x0,x1,y0,y1=KOTAK[0]+q,KOTAK[1]+q,*KOTAK[2:4];I=potong(G[n],x0,x1,y0,y1);V=[]
    for k in (-2,-1,1,2):
        m=n+k
        if m not in X or m not in G:continue
        dx=X[m]-X[n];r=int(np.floor(dx));f=dx-r;A=potong(G[m],x0+r,x1+r,y0,y1);B=potong(G[m],x0+r+1,x1+r+1,y0,y1);V.append(beda(I,A*(1-f)+B*f))
    ev=np.nanmean(np.stack(V),0);S=[beda(I,potong(G[m],x0,x1,y0,y1)) for m in [n+k for k in (-9,-7,-5,-4,-3,-2,2,3,4,5,7,9)]+[0,176,60] if m in G and m!=n]
    es=np.nanmin(np.stack(S),0);s=np.nan_to_num(es-.8*ev,nan=-9);m=s>2.5
    m=binary_closing(m,iterations=4);m=binary_opening(m,iterations=2);L,c=label(m)
    if c:u=np.bincount(L.ravel());u[0]=0;m=np.isin(L,[i for i in range(1,c+1) if u[i]>max(900,.02*u.max())])
    H=binary_fill_holes(m)&~m;L,c=label(H)
    for i in range(1,c+1):
        z=L==i
        if z.sum()<2600 or np.median(s[z])>-1.5:m|=z
    np.savez_compressed(f'topeng/{n:03d}.npz',m=m,x0=x0,y0=y0);o=np.nan_to_num(I).copy();o[~m]=o[~m]*.25+np.array([0,150,0])*.75;return n,o.astype(np.uint8)
if __name__=='__main__':
    P=[int(v) for v in sys.argv[1:]] or list(range(14,58))
    with ThreadPoolExecutor(4) as p:R=dict(p.map(satu,P))
    T=[n for n in P if n%4==2 or len(P)<16];T=T[:12];k=6;w,h=310,317;L=Image.new('RGB',(k*(w+2),-(-len(T)//k)*(h+2)))
    for i,n in enumerate(T):L.paste(Image.fromarray(R[n]).resize((w,h)),(i%k*(w+2),i//k*(h+2)))
    L.save('flow/cek-topeng.jpg',quality=90)
