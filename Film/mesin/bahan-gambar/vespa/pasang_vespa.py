# Contoh dari adegan gang penutup. Jalankan dari folder kerja; gambar asli 24 per detik ada di flow/g3/0001.jpg dan seterusnya. Untuk video lain, ganti angka letak dan ukurannya. Lihat Film/CARA-KERJA.md.
# Gambar antara (60 per detik) untuk bagian Vespa lewat: Vespa utuh dari gambar asli terdekat, digeser halus di atas latar yang sudah dibersihkan
import numpy as np,json,os,sys
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,shift as geser,binary_dilation,binary_closing,binary_fill_holes,label
from concurrent.futures import ThreadPoolExecutor
import topeng_vespa as T
X,Y,G=T.X,T.Y,T.G;P=list(range(14,58));os.makedirs('h60b',exist_ok=True)
D={n:np.load(f'topeng/{n:03d}.npz') for n in P};h,w=D[14]['m'].shape;y0=int(D[14]['y0']);x0={n:int(D[n]['x0']) for n in P}
def dalam(n):q=np.arange(w)+x0[n];return (q>=0)&(q<1920)
M={}
for n in P:   # suara terbanyak dari tetangganya, dalam letak Vespa yang sama
    a=np.zeros((h,w),np.float32);b=np.zeros((h,w),np.float32)
    for k in range(-4,5):
        if n+k in D:
            d=dalam(n+k)[None,:];g=1 if k else 1.6;a+=D[n+k]['m']*d*g;b+=d*g
    m=np.where(b>0,a/np.maximum(b,1),0)>.36;m=binary_closing(m,iterations=3);H=binary_fill_holes(m)&~m;L,c=label(H)
    for i in range(1,c+1):
        z=L==i
        if z.sum()<700:m|=z
    L,c=label(m);u=np.bincount(L.ravel());u[0]=0;M[n]=m&(L==u.argmax())
    M[n][578:674,22:628]=True   # bayangan di jalan di antara dan di bawah roda ikut bergerak bersama Vespa
    M[n]|=binary_fill_holes(M[n]&(np.arange(h)[:,None]>560))
def penuh(n,tebal):
    o=np.zeros((1080,1920),bool)
    if n in M:
        l=max(0,-x0[n]);r=min(w,1920-x0[n])
        if r>l:o[y0:y0+h,x0[n]+l:x0[n]+r]=M[n][:,l:r]
    return binary_dilation(o,iterations=tebal)
LUAR={n:penuh(n,7) for n in P}
# Wajah: video dari Flow melelehkan wajah di beberapa gambar. Wajah diambil dari gambar yang bersih, dipaskan ke letak kepala di gambar itu.
V={}
for n in P:
    l=max(0,-x0[n]);r=min(w,1920-x0[n]);V[n]=np.zeros((h,w,3),np.float32)
    if r>l:
        V[n][:,l:r]=G[n][y0:y0+h,x0[n]+l:x0[n]+r]
        if l:V[n][:,:l]=V[n][:,l:l+1]
KUNCI={'joni':([(24,20),(34,28),(41,36),(99,46)],(262,392),(30,192),(166,188)),'samsul':([(24,20),(32,28),(44,36),(99,49)],(398,556),(56,206),(178,202))}
V0={n:v.copy() for n,v in V.items()};M0={n:m.copy() for n,m in M.items()}
def rapikan(k,xa,xb,ya,yb):
    m=np.zeros((h,w),bool);m[ya:yb,xa:xb]=M0[k][ya:yb,xa:xb]
    if k<40:gelap=(V0[k].max(2)<62)&binary_dilation(m,iterations=13);gelap[:ya]=0;gelap[:, :xa]=0;gelap[:,xb:]=0;gelap[ya+75:]=0;m|=gelap
    z=np.pad(m,20);z=binary_closing(z,iterations=9)[20:-20,20:-20];m|=z&(np.arange(h)[:,None]<ya+80);m=binary_fill_holes(m);L,c=label(m);u=np.bincount(L.ravel());u[0]=0;m=L==u.argmax();return gf(m.astype(np.float32),2.0)>.5
for nama,(daftar,(xa,xb),(ya,yb),(fa,fb)) in KUNCI.items():
    K={n:next(k for b,k in daftar if n<b) for n in P};O={};MK={k:rapikan(k,xa,xb,ya,yb) for _,k in daftar}
    for n in P:
        k=K[n];l=max(0,-x0[n])
        if l>xa+30:continue
        a=V0[k][ya:yb,xa:xb];m=M0[k][ya:yb,xa:xb];best=(1e9,0,0)
        for oy in range(-9,10):
            for ox in range(-14,15):
                b=V0[n][ya+oy:yb+oy,xa+ox:xb+ox];e=np.minimum(np.abs(a-b).mean(2),60)[m].mean()+.05*(abs(ox)+abs(oy));best=min(best,(e,ox,oy))
        O[n]=best
    N=sorted(O);print(nama,[(n,O[n][1],O[n][2]) for n in N])
    for n in N:   # letaknya diratakan di dalam satu wajah kunci supaya kepala tidak bergetar
        t=[q for q in N if K[q]==K[n] and abs(q-n)<=2];ox=float(np.mean([O[q][1] for q in t]));oy=float(np.mean([O[q][2] for q in t]));k=K[n]
        mk=np.zeros((h,w),np.float32);mk[MK[k]]=1;mk=geser(mk,(oy,ox),order=1);I=np.stack([geser(V0[k][...,c],(oy,ox),order=3,mode='nearest') for c in range(3)],2)
        W=np.zeros((h,w),np.float32);W[max(0,ya-14):yb+9,xa-(8 if nama=='joni' else 5):xb+(5 if nama=='joni' else 8)]=1;W*=np.clip((fb+oy-np.arange(h))/(fb-fa),0,1)[:,None]
        V[n]=V[n]*(1-W[...,None])+I*W[...,None];M[n]=np.where(W>.5,mk>.5,M[n])
# bayangan di jalan ikut disapu dari latar: jalur aspal di bawah roda
SELA={}
for n in P:
    L,c=label(M[n]);u=np.bincount(L.ravel());u[0]=0;M[n]=np.isin(L,[i for i in range(1,c+1) if u[i]>400])
    q=M[n];kiri=np.maximum.accumulate(q,1);kanan=np.maximum.accumulate(q[:,::-1],1)[:,::-1];z=kiri&kanan&~q;z[:20]=0
    o=np.zeros((1080,1920),bool);l=max(0,-x0[n]);r=min(w,1920-x0[n])
    if r>l:o[y0:y0+h,x0[n]+l:x0[n]+r]=z[:,l:r]
    SELA[n]=o;LUAR[n]=LUAR[n]|penuh(n,7)
TUTUP={n:LUAR[n]|SELA[n] for n in P}
def latar(n):   # gambar n tanpa Vespa; bagian yang tertutup diambil dari gambar terdekat yang di situ sudah atau belum dilewati
    o=G[n].copy();sisa=LUAR[n].copy()
    s2=SELA[n]|(LUAR[n]&binary_dilation(SELA[n],iterations=16))
    for m in list(range(n+1,58))+[58,59]:
        z=s2&~TUTUP[m] if m in TUTUP else s2.copy()
        if z.any():o[z]=G[m][z];s2&=~z;sisa&=~z
        if not s2.any():break
    for k in range(1,45):
        for m in (n+k,n-k):
            if m<0 or m not in G or (m in range(10,14)) :continue
            z=sisa&~TUTUP[m] if m in LUAR else (sisa if m>57 else np.zeros_like(sisa))
            if z.any():o[z]=G[m][z];sisa&=~z
        if not sisa.any():break
    return o,int(sisa.sum())
LT={}
def HALUS(m):   # tepi benda tajam, tepi bayangan lembut
    a=gf(binary_dilation(m,iterations=1).astype(np.float32),1.1);b=gf(m.astype(np.float32),9);k=np.clip((np.arange(h)[:,None]-640)/20,0,1);x=np.arange(w)[None,:];k=np.maximum(k,((x<40)|(x>560))*np.clip((np.arange(h)[:,None]-590)/12,0,1));return a*(1-k)+np.clip(b*1.6-.45,0,1)*k
def buat(j):
    p=j*.4;n=int(np.floor(p)) if p>36 else int(round(p));n=min(max(n,14),57);dx=float(np.interp(p,P,[X[k] for k in P])-X[n]);dy=float(np.interp(p,P,[Y[k] for k in P])-Y[n])
    B=LT[n][0];l=max(0,-x0[n]);r=min(w,1920-x0[n]);O=B.copy()
    if r>l:
        pad=V[n]
        a=HALUS(M[n])
        a=geser(a,(dy,dx),order=1,mode='nearest');I=np.stack([geser(pad[...,c],(dy,dx),order=3,mode='nearest') for c in range(3)],2)
        a=np.clip(a,0,1)[...,None][:,l:r];q=(slice(y0,y0+h),slice(x0[n]+l,x0[n]+r));O[q]=O[q]*(1-a)+I[:,l:r]*a
    # di luar daerah Vespa tetap memakai hasil halus yang lama
    A=np.asarray(Image.open(f'h60/{j+1:04d}.jpg').convert('RGB')).astype(np.float32);k0=x0[n]-70;k1=x0[n]+w+70;kx=np.arange(1920);b=np.clip((kx-k0)/40,0,1)*np.clip((k1-kx)/40,0,1);ky=np.arange(1080);b=b[None,:]*np.clip((ky-(y0-40))/40,0,1)[:,None];O=A*(1-b[...,None])+O*b[...,None]
    Image.fromarray(np.clip(O,0,255).astype(np.uint8)).save(f'h60b/{j+1:04d}.jpg',quality=95,subsampling=0);return j
if __name__=='__main__':
    J=list(range(36,143));J=[j for j in J if len(sys.argv)<2 or j in map(int,sys.argv[1:])];N=sorted({min(max(int(np.floor(j*.4)) if j*.4>36 else int(round(j*.4)),14),57) for j in J})
    with ThreadPoolExecutor(4) as p:LT.update(zip(N,p.map(latar,N)));print('sisa tak terisi',{n:LT[n][1] for n in N if LT[n][1]});print(len(list(p.map(buat,J))),'gambar')
