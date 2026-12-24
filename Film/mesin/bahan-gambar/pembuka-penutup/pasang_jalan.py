# Adegan gang penutup: latar SATU gambar diam (tidak mungkin bergoyang), Bu Yati dan Alin dipotong dari video lalu ditempel di atasnya beserta bayangannya.
# Video dari Flow bergeser sampai 1 titik bolak-balik; tiap bingkai diluruskan dulu ke gambar diam itu.
#   python pasang_jalan.py uji 24 60 ...      periksa beberapa bingkai (h60-b)
#   python pasang_jalan.py semua 0 4          semua bingkai, bagian 0 dari 4
import sys,os,glob,numpy as np
from PIL import Image
from scipy import ndimage as nd
W,H=1920,1080;B='D:/Animasi 2D/Film/latar-anime/penutup-gang-kosong-baru.jpg'
muat=lambda p:np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
LATAR=np.asarray(Image.open(B).convert('RGB').resize((W,H),Image.LANCZOS)).astype(np.float32);LL=LATAR.mean(2)
KOTAK=[(0,0,512,256),(640,100,512,256),(1400,0,512,256),(60,650,400,300)]
def geser(a,b):
    w=np.outer(np.hanning(a.shape[0]),np.hanning(a.shape[1]));A=np.fft.rfft2((a-a.mean())*w);Z=np.fft.rfft2((b-b.mean())*w);C=A*np.conj(Z);r=np.fft.irfft2(C/(abs(C)+1e-3*abs(C).max()),a.shape);y,x=np.unravel_index(r.argmax(),r.shape);h,k=a.shape;p=lambda u,v:r[u%h,v%k]
    dy=(p(y+1,x)-p(y-1,x))/(2*(2*p(y,x)-p(y+1,x)-p(y-1,x))+1e-9);dx=(p(y,x+1)-p(y,x-1))/(2*(2*p(y,x)-p(y,x+1)-p(y,x-1))+1e-9);return (x if x<k/2 else x-k)+dx,(y if y<h/2 else y-h)+dy
def lurus(F):
    l=F.mean(2);g=np.array([geser(l[y:y+h,x:x+w],LL[y:y+h,x:x+w]) for x,y,w,h in KOTAK]);dx,dy=np.clip(np.median(g,0),-3,3);return np.stack([nd.shift(F[...,i],(-dy,-dx),order=3,mode='nearest') for i in range(3)],2),(dx,dy)
VP=np.median(np.stack([lurus(muat(f'flow/g4/{i:04d}.jpg'))[0] for i in range(161,168)]),0)
LUAR=np.asarray(Image.open(B.replace('kosong-baru','alin-tinggi')).convert('RGB').resize((W,H),Image.LANCZOS)).astype(np.float32)
_m=(np.abs(LUAR-LATAR).max(2)>7);_m[:, :480]=False;_m[:,1330:]=False;_m[:300]=False;_m=nd.binary_dilation(nd.binary_opening(_m,iterations=2)[::4,::4],iterations=9);_m=np.clip(nd.zoom(nd.gaussian_filter(_m.astype(np.float32),2.5),4,order=1,grid_mode=True,mode='nearest'),0,1)[...,None]
LATAR=LATAR*(1-_m)+VP*_m;LL=LATAR.mean(2)
def tajam(F):   # dipertajam, tetapi tidak boleh lebih terang atau lebih gelap daripada tetangganya, jadi tidak muncul garis putih
    lo=nd.minimum_filter(F,(3,3,1));hi=nd.maximum_filter(F,(3,3,1));return np.clip(F+.9*(F-nd.gaussian_filter(F,(1.2,1.2,0))),lo,hi)
def amplop(*A):   # batas bawah dan atas warna latar di sekitar tiap titik, supaya tepi benda yang bergeser setitik tidak dianggap orang
    return np.min([nd.minimum_filter(a,(5,5,1)) for a in A],0),np.max([nd.maximum_filter(a,(5,5,1)) for a in A],0)
LO,HI=amplop(LATAR,VP)
ling=lambda r:np.hypot(*np.mgrid[-r:r+1,-r:r+1])<=r+.3
LING7,LING4=ling(9),ling(4)
def pasang(F,batas=13):
    # Orang dan bayangannya diambil dengan tepi longgar dari video yang sudah lurus, jadi badan tidak pernah berlubang; di luar itu semuanya gambar diam
    F,g=lurus(F);d=np.maximum(np.maximum(LO-F,F-HI),0).max(2);d=nd.gaussian_filter(d,1.5);d[:360]=0
    p=(d[:1080,:1920].reshape(270,4,480,4).max((1,3))>batas);p=nd.binary_opening(p,iterations=1);q=np.pad(p,30,mode='edge');q=nd.binary_dilation(q,LING7);q=nd.binary_erosion(q,LING7)[30:-30,30:-30];q=nd.binary_fill_holes(q);L,n=nd.label(q)
    if n:
        s=nd.sum(q,L,range(1,n+1));k=nd.find_objects(L);q=np.isin(L,[i+1 for i in range(n) if s[i]>450 and (k[i][0].stop-k[i][0].start>45 or k[i][1].stop>474)])
    if not q.any():return np.clip(LATAR+.5,0,255).astype(np.uint8),np.zeros((H,W),bool),g
    q=np.pad(q,12,mode='edge');a=nd.gaussian_filter(nd.binary_dilation(q,LING4).astype(np.float32),1.6)[12:-12,12:-12];a=np.clip(nd.zoom(a,4,order=1,grid_mode=True,mode='nearest'),0,1)[...,None]
    F=tajam(F);return np.clip(LATAR*(1-a)+F*a+.5,0,255).astype(np.uint8),a[...,0]>.5,g
if __name__=='__main__':
    if sys.argv[1]=='latar':Image.fromarray(np.clip(LATAR+.5,0,255).astype(np.uint8)).save('D:/Animasi 2D/Film/bahan/gerak/penutup-gang-jalan-kosong.jpg',quality=96,subsampling=0);Image.fromarray((_m[...,0]*255).astype(np.uint8)).save('lihat-daerah.jpg');sys.exit()
    if sys.argv[1]=='uji':
        for i in map(int,sys.argv[2:]):
            O,M,g=pasang(muat(f'h60-b/{i:04d}.jpg'));q=np.where(M);x0=max(0,min(W-960,(q[1].min()+q[1].max())//2-480)) if len(q[0]) else 0
            Image.fromarray(np.concatenate([O[300:1080,x0:x0+960],(M[300:1080,x0:x0+960,None]*np.uint8([[255]*3]))],1).astype(np.uint8)).save(f'lihat-pasang-{i:03d}.jpg',quality=92);print(i,len(q[0]),np.round(g[0],2),np.round(g[1],2))
    else:
        k,n=int(sys.argv[2]),int(sys.argv[3]);D='D:/Animasi 2D/Film/bahan/gerak/penutup-gang-jalan';os.makedirs(D,exist_ok=True)
        for p in sorted(glob.glob('h60-b/*.jpg'))[k::n]:Image.fromarray(pasang(muat(p))[0]).save(os.path.join(D,os.path.basename(p)),quality=94,subsampling=0)
        print('bagian',k,'selesai')
