# Siapkan lapisan pembuka: latar diam, jemuran satu-satu, bapak (badan+kepala, tangan), kucing (badan, ekor). Hasil v4/lapis.npz
import sys;sys.path.insert(0,'.')
from antara import *
from concurrent.futures import ThreadPoolExecutor as T
B=lambda n,d='k2':cv2.imdecode(np.fromfile(f'flow3/{d}/{n:03d}.jpg',np.uint8),1)
H,W=1080,1920;k=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def poli(t,l=0):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array(t,np.int32)],255);return cv2.GaussianBlur(m,(0,0),l).astype(np.float32)/255 if l else m
def satu(m):   # hanya bagian terbesar, lubangnya ditutup
    c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);o=m*0;cv2.drawContours(o,[max(c,key=cv2.contourArea)],-1,255,-1);return o
def grab(im,t,luar,dalam,it=5,pasti=None):
    m=poli(t);y,x=np.where(cv2.dilate(m,k(luar+12))>0);R=(slice(max(0,y.min()),y.max()+1),slice(max(0,x.min()),x.max()+1));g=np.zeros((H,W),np.uint8);g[cv2.dilate(m,k(luar))>0]=2;g[m>0]=3;g[cv2.erode(m,k(dalam))>0]=1
    if pasti is not None:g[pasti>0]=1
    g=g[R].copy();cv2.grabCut(im[R],g,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK);o=np.zeros((H,W),np.uint8);o[R]=np.where((g==1)|(g==3),255,0);return satu(cv2.morphologyEx(o,cv2.MORPH_OPEN,k(1)))
halus=lambda m,s=.8:cv2.GaussianBlur(m,(0,0),s).astype(np.float32)/255
D=B(10);P=cv2.imread('v4/pelat-tangan.png')
# --- tangan
R,G,Bl=[D[...,i].astype(int) for i in (2,1,0)];kulit=((R-Bl>45)&(R>135)&(G*100>R*62)).astype(np.uint8)*255
kulit&=poli([(560,190),(760,190),(770,370),(800,395),(812,430),(812,560),(720,560),(560,440)]);kulit=satu(cv2.morphologyEx(kulit,cv2.MORPH_OPEN,k(1)));d=np.zeros((H,W),np.uint8);d[:660,520:900]=(cv2.absdiff(D[:660,520:900],P).max(2)>20)*255
gelap=(D.max(2)<120).astype(np.uint8)*255;tangan=cv2.dilate(kulit,k(5))&(gelap|cv2.dilate(kulit,k(2)))&(d|kulit);tangan=satu(cv2.morphologyEx(tangan|kulit,cv2.MORPH_CLOSE,k(2)))
# --- badan dan kepala
g=[(745,400),(800,418),(838,420),(836,385),(830,350),(833,322),(852,312),(868,290),(880,250),(930,215),(1000,200),(1050,240),(1066,320),(1072,370),(1062,430),(1110,450),(1180,500),(1210,560),(1195,640),(1172,680),(1172,900),(1180,960),(1050,965),(1035,985),(1005,945),(780,900),(770,970),(670,985),(665,960),(715,900),(700,700),(705,640),(735,545),(700,510),(700,430)]
genteng=((R>120)&(G*100<R*58)&(R-Bl>60)).astype(np.uint8)*255&poli([(755,325),(824,325),(824,400),(838,436),(755,436)])
E=D.copy();E[cv2.dilate(genteng,k(2))>0]=(140,140,140);badan=grab(E,g,16,18,pasti=poli([(838,328),(858,322),(868,300),(880,300),(880,400),(845,392)]))&~genteng;badan=satu(cv2.morphologyEx(badan,cv2.MORPH_OPEN,k(2)));bapak=satu(badan|tangan)
# --- latar: bapak dan jemuran dibuang
latar=D.copy();pt=latar[:660,520:900];mt=poli([(530,180),(796,180),(796,425),(790,432),(700,436),(530,436)],3)[:660,520:900,None];pt[:]=(P*mt+pt*(1-mt)).astype(np.uint8)
KAIN=[[(0,547),(143,543),(160,805),(0,836)],[(196,535),(352,512),(386,700),(205,737)],[(490,482),(686,502),(696,652),(600,668),(472,640)],[(1133,376),(1216,378),(1220,490),(1170,500),(1125,480)],[(1242,367),(1335,347),(1348,545),(1300,545),(1290,500),(1275,500),(1265,548),(1235,545)],[(1368,333),(1472,296),(1477,440),(1440,447),(1410,425),(1400,460),(1365,455)],[(1500,271),(1606,232),(1618,372),(1580,360),(1520,380),(1512,402),(1498,398)]]
kain=[cv2.dilate(grab(D,t,9,9),k(3)) for t in KAIN];kain[3]&=~cv2.dilate(bapak,k(2))
b=B(1,'k3').astype(np.float32);q=(slice(640,900),slice(1240,1400));q2=(slice(440,600),slice(1660,1910));warna=((D[q]-b[q]).mean((0,1))+(D[q2]-b[q2]).mean((0,1)))/2;print('beda warna',warna.round(2))
lub=poli([(1362,474),(1420,464),(1640,464),(1860,560),(1860,934),(1420,934),(1330,800),(1330,590),(1362,560)],5)[...,None]
isi=lambda im,m,r=5:cv2.inpaint(im,m,r,cv2.INPAINT_TELEA)
sisa=np.zeros((H,W),np.uint8)
for m in kain:sisa|=cv2.dilate(m,k(4))
sb=cv2.dilate(bapak,k(5));sb[:436,520:842]&=cv2.dilate(badan,k(5))[:436,520:842];y,x=np.where(sb>0);r=(slice(y.min()-20,y.max()+20),slice(x.min()-20,x.max()+20));dalam=cv2.erode(bapak,k(18));sb2=sb&~dalam;sb2[700:]=0
kosong=latar.copy();kosong[r]=isi(latar[r],sb2[r])
pinggir=sisa&~np.zeros((H,W),np.uint8);dk=np.zeros((H,W),np.uint8)
for m in kain:dk|=cv2.erode(m,k(14))
kosong=isi(kosong,pinggir&~dk)
kosong=kosong*(1-lub)+(b+warna)*lub;p=cv2.imdecode(np.fromfile('flow3/tiang.png',np.uint8),cv2.IMREAD_UNCHANGED).astype(np.float32);a=p[...,3:]/255;kosong=kosong*(1-a)+p[...,:3]*a
# --- kucing: badan dari gambar 64, ekornya dilepas
with T(3) as e:S=np.stack(list(e.map(lambda n:B(n,'k3')[560:960,1400:1820],range(1,145,5))));K=B(64,'k3')[560:960,1400:1820]
o=S[...,2].astype(np.int16)-S[...,0];i=np.argsort(o,0)[:9];med=np.take_along_axis(S,i[...,None],0).mean(0).astype(np.uint8)   # tanpa ekor: nilai yang paling tidak oranye
def pk(t,l=0,s=8):   # poligon halus di potongan kucing 420x400
    m=np.zeros((400*s,420*s),np.uint8);cv2.fillPoly(m,[np.round(np.array(t,float)*s).astype(np.int32)],255);m=cv2.resize(m,(420,400),interpolation=cv2.INTER_AREA);return (cv2.GaussianBlur(m,(0,0),l) if l else m).astype(np.float32)/255
from scipy.interpolate import splprep,splev
tp=np.array([(222,303),(236,299),(244,293),(249,285),(251.3,275),(250,262),(246,250),(241,238),(236.3,226),(235.3,214),(239,204),(246,198.3),(254,198.3),(260,203),(262,213),(262.6,225),(265.5,240),(270.5,258),(272.6,272),(270.6,287),(264.6,300),(255.6,311),(246,319),(236,323.6),(222,324.8)],float)
ek=pk(np.stack(splev(np.linspace(0,1,400),splprep(tp.T,s=2)[0]),1),.5)
hantu=pk([(218,276),(268,270),(268,300),(262,322),(246,321),(238,316),(218,300)],3)[...,None];daun=np.roll(med,(-6,-52),(0,1));badanK=(med*(1-hantu)+daun*hantu).astype(np.uint8)
np.savez('v4/lapis.npz',D=D,kosong=kosong.astype(np.float32),badan=halus(badan),tangan=halus(tangan),bapak=halus(bapak),kain=np.stack([halus(m) for m in kain]),badanK=badanK,ekor=ek,kucing=K,warna=warna)
def lihat(m):
    v=D.copy();v[m<128]=(255,0,255);return v
A=lihat(bapak);C=lihat(tangan);J=np.maximum.reduce(kain);V=np.vstack([np.hstack([A[180:700,560:1220],C[180:700,560:900]]),]);cv2.imencode('.jpg',V,[1,92])[1].tofile('v4/l1.jpg')
cv2.imencode('.jpg',lihat(J)[220:850,:1640],[1,88])[1].tofile('v4/l2.jpg');cv2.imencode('.jpg',np.clip(kosong,0,255).astype(np.uint8),[1,90])[1].tofile('v4/l3.jpg');cv2.imencode('.jpg',np.hstack([med,badanK,(K*ek[...,None]+np.array((255,0,255))*(1-ek[...,None])).astype(np.uint8)]),[1,92])[1].tofile('v4/l4.jpg')
