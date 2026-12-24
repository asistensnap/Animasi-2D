# Atur kecepatan, buang latar hijau, simpan bingkai 60 per detik dan data.json.
import json,os,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from scipy import ndimage as nd
TUJU=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..'))+'/bahan/gerak/adit-jalan/';J=json.load(open('kunci3.json'));AKHIR=1212.5+J['X'][-1]
def peta(): # waktu film (60/detik) -> bingkai 240/detik. Kecepatan 1,1; melambat di langkah terakhir supaya berhentinya halus
    r=lambda i:np.interp(i,[0,38,48,54,62],[1.1,1.1,.55,.95,1.0]);s=2.6;K=[]
    while s<61.5:K.append(int(round(s*10)));s+=24/60*r(s)
    return K
# Saat kaki berpapasan, penghalusan merobek sepatu yang mengayun. Di sana dipakai bingkai asli terdekat yang bersih,
# digeser mengikuti laju badan yang halus; dari pinggul ke bawah geserannya mengecil sampai nol, jadi telapak yang menapak tetap diam.
JENDELA=[(9.6,14.4,(10,11,12,14)),(23.4,28.6,(24,25,26,27,28)),(39.4,47.4,(40,41,43,44,45,46,47))]
def buka(p):return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
def pinggul(a):
    m=(a[...,1]-np.maximum(a[...,0],a[...,2]))[440:540]<60;return np.average(np.arange(a.shape[1]),weights=m.sum(0))
def kaki_bersih(n):
    C=buka(f'h240/{n:04d}.png');s=n/10
    for a,b,P in JENDELA:
        if a<=s<=b:
            k=min(P,key=lambda k:abs(k-s));A=buka(f'kunci24/{k:03d}.png');d=pinggul(C)-pinggul(A)
            for r in range(80,1010):
                g=d*np.clip((985-r)/(985-520),0,1);A[r]=nd.shift(A[r],(g,0),order=3,mode='nearest')
            return A
    return C
def satu(q):
    n,i=q;C=kaki_bersih(n);r,g,b=C[...,0],C[...,1],C[...,2];d=g-np.maximum(r,b)
    m=np.where((d<60).any(0))[0];x0=max(0,m[0]-30);x1=min(C.shape[1],m[-1]+30);C=C[:,x0:x1];d=d[:,x0:x1];OX=x0
    latar=np.median(C[d>170],0);D=latar[1]-max(latar[0],latar[2]);lurus=np.clip(1-d/D,0,1)
    al=np.clip((lurus-.42)/.40,0,1);al=al*al*(3-2*al);l,k=nd.label(al>.25);u=nd.sum(al,l,range(1,k+1));inti=l==1+int(np.argmax(u));al=al*nd.binary_dilation(inti,iterations=2)
    w=(C-(1-lurus[...,None])*latar)/np.maximum(lurus[...,None],.35)
    kulit=(w[...,0]>w[...,2]+25);batas=np.where(kulit,.32*w[...,2]+.68*w[...,0]-6,np.maximum(w[...,0],w[...,2])+2);w[...,1]=np.minimum(w[...,1],np.maximum(batas,0)) # kulit tidak boleh kehijauan
    y,x=np.where(al>.02);a0,a1,b0,b1=x.min()-1,x.max()+2,y.min()-1,y.max()+2
    Image.fromarray(np.dstack([w,al*255]).clip(0,255).round().astype(np.uint8)[b0:b1,a0:a1]).save(TUJU+f'{i:03d}.webp',quality=96,alpha_quality=100,method=4)
    kaki=np.where((al[y.max()-70:]>.5).any(0))[0];return i,[int(a0+OX),int(b0),float((kaki[0]+kaki[-1])/2+OX),float(kaki[-1]-kaki[0])],float(np.average(np.arange(al.shape[1]),weights=al[240:480].sum(0))+OX),int(y.max())
if __name__=='__main__':
    K=peta();print(len(K),'bingkai =',len(K)/60,'detik; akhir',AKHIR)
    if '--peta' in sys.argv:sys.exit()
    os.makedirs(TUJU,exist_ok=True)
    with ProcessPoolExecutor(5) as ex:R=list(ex.map(satu,[(n,i) for i,n in enumerate(K)],chunksize=6))
    B=np.array([r[1] for r in R],float);B[:,2:]=nd.gaussian_filter1d(B[:,2:],4,axis=0,mode='nearest')
    json.dump(dict(skala=2.36,x0=1010,y0=948,vx=round(AKHIR,1),vy=1000,sumber=K,bingkai=[[int(a),int(b),round(c,1),round(d,1)] for a,b,c,d in B]),open(TUJU+'data.json','w'))
    h=np.array([r[2] for r in R]);v=np.diff(h);print('laju badan',np.round(v[::3],1));print('lonjakan terbesar',np.abs(np.diff(v)).max().round(1));print('tapak bawah',[r[3] for r in R][::6])
