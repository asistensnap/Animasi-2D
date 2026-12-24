# python v4/buat.py bagian dari keluar [nomor ...] : gambar pembuka 60 per detik dari lapisan v4/lapis.npz. Semua gerak dihitung dengan kurva halus, tidak ada yang diputar bolak-balik dari video
import sys;sys.path.insert(0,'.')
from antara import *
from scipy.interpolate import PchipInterpolator as Pc
from scipy.ndimage import gaussian_filter1d
_,k,n,O,*no=sys.argv;k,n=int(k),int(n);Z=np.load('v4/lapis.npz');H,W=1080,1920;PI=np.pi
D=Z['D'].astype(np.float32);kosong=Z['kosong'];badan,tangan,bapak=Z['badan'],Z['tangan'],Z['bapak'];kain=Z['kain'];sat=lambda x:np.clip(x,0,1);ha=lambda a,b,x:(lambda u:u*u*(3-2*u))(sat((x-a)/(b-a)))
def tempel(L,im,al,x0,y0,peta):   # im dan al dibaca di peta (balik), ditaruh di L mulai x0,y0
    mx,my=peta;h,w=mx.shape;a=cv2.remap(al,mx,my,cv2.INTER_LINEAR)[...,None];c=cv2.remap(im,mx,my,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE);L[y0:y0+h,x0:x0+w]=L[y0:y0+h,x0:x0+w]*(1-a)+c*a
def balik(maju,x0,y0,w,h,kali=14):   # cari titik asal p dari titik hasil x: maju(p) = x
    Y,X=np.mgrid[y0:y0+h+4:4,x0:x0+w+4:4].astype(np.float32);px,py=X.copy(),Y.copy()
    for _ in range(kali):
        qx,qy=maju(px,py);px+=X-qx;py+=Y-qy
    b=lambda a:cv2.warpAffine(a,np.float32([[4,0,0],[0,4,0]]),(w,h),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return b(px),b(py)
def putar(x,y,cx,cy,a):c,s=np.cos(a),np.sin(a);dx,dy=x-cx,y-cy;return cx+dx*c-dy*s,cy+dx*s+dy*c
rad=PI/180;Yy,Xx=np.mgrid[0:H,0:W].astype(np.float32)
# --- bapak
def tubuh(x,y,t):   # napas dan kepala miring pelan; sarung dan kaki diam
    q=ha(690,470,y);y2=y-1.7*q*(.5-.5*np.cos(2*PI*t/2.7));x2=x
    e=np.hypot((x-955)/128,(y-350)/158);w=1-ha(.98,1.34,e);a=1.35*rad*np.sin(2*PI*t/2.5-.5);return putar(x2,y2,955,492,a*w)
T=1.2;E=(690.,458.);PG=(668.,338.);ax=(-.25,-.97);tg=(.97,-.25)
def lengan(x,y,t):
    f=2*PI*t/T;th=(8.5-11.5*np.cos(f))*rad;tl=-6.5*np.cos(f-.75)*rad;jr=-4*np.cos(f-1.35)*rad
    s=((x-E[0])*ax[0]+(y-E[1])*ax[1])/95;l=(x-E[0])*tg[0]+(y-E[1])*tg[1];w=ha(.12,1.05,s)*(1-(1-ha(.5,.95,s))*ha(48,108,l))
    v=((x-PG[0])*ax[0]+(y-PG[1])*ax[1]);u=ha(-22,38,v);j=ha(34,95,v)
    x,y=putar(x,y,PG[0]-9,PG[1]-52,jr*j);x,y=putar(x,y,*PG,tl*u);return putar(x,y,*E,th*w)
bd=np.where(Yy>446,np.maximum(badan,tangan),badan);bd=np.maximum(bd,0)
# --- jemuran: y tali, tinggi, ayunan, fase
AY=[(545,280,5.5,0),(525,205,5,.9),(490,165,4.5,1.7),(377,112,2.6,2.3),(357,190,3.6,2.9),(315,140,3.2,3.5),(250,145,3.2,4.1)]
KT=[]
for m in kain:
    y,x=np.where(m>.004);KT.append((max(0,x.min()-10),max(0,y.min()-6),min(W,x.max()+11),min(H,y.max()+10)))
# --- mata bapak: kelopak dari gambar 119-128, didudukkan ke wajah gambar dasar
B=lambda q,d='k2':cv2.imdecode(np.fromfile(f'flow3/{d}/{q:03d}.jpg',np.uint8),1)
mm=np.zeros((H,W),np.float32)
for c in ((917,351),(993,355)):cv2.ellipse(mm,c,(36,27),0,0,360,1,-1)
mm=cv2.GaussianBlur(mm,(0,0),2.5);wj=(slice(300,470),slice(860,1060));rg=mm[wj]>.02;cin=cv2.dilate(rg.astype(np.uint8),np.ones((13,13)))>0;cin&=~rg
def kelopak(q):
    I=B(q);F=arus(D[wj].astype(np.uint8),cv2.warpAffine(I,np.float32([[1,0,GS[0]],[0,1,GS[1]]]),(W,H))[wj]);Y,X=np.mgrid[0:170,0:200].astype(np.float32);u=~cv2.dilate(rg.astype(np.uint8),np.ones((9,9))).astype(bool);cc=lambda *z:np.ascontiguousarray(np.stack(z,1)[::7].astype(np.float32)).reshape(-1,1,2);A,_=cv2.estimateAffinePartial2D(cc(X[u],Y[u]),cc(X[u]+F[u][:,0],Y[u]+F[u][:,1]),ransacReprojThreshold=1.0)
    M=np.vstack([A,[0,0,1]]);M=np.float32([[1,0,860-GS[0]],[0,1,300-GS[1]],[0,0,1]])@M@np.float32([[1,0,-860],[0,1,-300],[0,0,1]]);J=cv2.warpAffine(I.astype(np.float32),M[:2].astype(np.float32),(W,H),flags=cv2.INTER_LANCZOS4|cv2.WARP_INVERSE_MAP);return J+(D[wj][cin].mean(0)-J[wj][cin].mean(0))
gg=lambda im:cv2.cvtColor(im[300:470,820:1100],cv2.COLOR_BGR2GRAY).astype(np.float32);GS=tuple(-v for v in cv2.phaseCorrelate(gg(D.astype(np.uint8)),gg(B(118)),cv2.createHanningWindow((280,170),cv2.CV_32F))[0])
KD=[119,120,121,122,122,123,124,124,125,126,127,128];KEDIP=[round(60*x) for x in (.98+1.15,4.02)];MATA={}
def wajah(i):
    for a in KEDIP:
        if a<=i<a+len(KD):
            q=KD[i-a]
            if q not in MATA:MATA[q]=kelopak(q)
            return D*(1-mm[...,None])+MATA[q]*mm[...,None]
    return D
# --- kucing: kepala dari video (gerak bibir dipaskan ke suara), badan satu gambar, ekor diayun
VO,CEPAT=.30,1.232;tt=np.arange(300)/60
K=[(0,32),(.40,32)]+[(VO+a/CEPAT,b) for a,b in [(.19,34),(.24,35.2),(.33,38),(.37,39.6),(.42,41),(.60,42.5),(.68,43.6),(.80,45.6),(.88,47.2),(1.30,50.6),(1.52,52.2),(1.58,53),(1.68,54),(1.72,55.3),(1.80,57.4),(1.87,58.7),(1.96,59.6)]]+[(2.12,62),(2.72,62),(3.28,79),(5.05,79)]   # saat diam satu gambar tetap (gambar video aslinya bergetar 1 titik)
nk=gaussian_filter1d(Pc(*map(np.array,zip(*K)))(tt),1.2,mode='nearest');X0,Y0=1400,560;warna=Z['warna'].astype(np.float32);bk=Z['badanK'].astype(np.float32);kk=Z['kucing'].astype(np.float32);ek=Z['ekor']
def pt(t,l,s=(400,420)):m=np.zeros(s,np.uint8);cv2.fillPoly(m,[np.array(t,np.int32)],255);return cv2.GaussianBlur(m,(0,0),l).astype(np.float32)[...,None]/255
mkep=pt([(-20,-20),(225,-20),(225,404),(-20,404)],1.2);mkep[:, :200]=1;mkep[:200]=np.maximum(mkep[:200],pt([(-20,-20),(262,-20),(262,150),(226,180),(226,204),(-20,204)],3)[:200]);mkuc=pt([(12,25),(245,25),(245,165),(385,180),(392,360),(62,365),(12,240)],4)
Yk,Xk=np.mgrid[0:400,0:420].astype(np.float32);C3=lambda q:B(q,'k3')[Y0:Y0+400,X0:X0+420]
def baca(q):
    p=f'flow3/k3b/{q:03d}.jpg';return cv2.imdecode(np.fromfile(p,np.uint8),1)[Y0:Y0+400,X0:X0+420]
PK={}
def kepala(v):
    a=int(v);u=float(v-a)
    if a not in PK:p,q=baca(a),baca(a+1);PK.clear();PK[a]=(p,q,arus(p,q),arus(q,p))
    p,q,f,g=PK[a]
    if u<.02:return p.astype(np.float32)
    A,Bb=geser(p,f,u).astype(np.float32),geser(q,g,1-u).astype(np.float32);b=np.abs(A-Bb).max(2);b=cv2.GaussianBlur(b,(0,0),1.5);r=ha(14,40,b)[...,None];c=u*(1-r)+ha(.35,.65,u)*r;return A*(1-c)+Bb*c
def ekor(L,t):
    th=(13-15*np.cos(2*PI*t/2.1))*rad;ux=2*PI*t/2.1;dx,dy=Xk-226,Yk-318;r=np.hypot(dx,dy);w=ha(8,120,r)*.9+.1*sat(r/130);a=-(th*w+7*rad*ha(60,140,r)*-np.cos(ux-.9));c,s=np.cos(a),np.sin(a);mx,my=(226+dx*c-dy*s).astype(np.float32),(318+dx*s+dy*c).astype(np.float32)
    a=cv2.remap(ek,mx,my,cv2.INTER_LINEAR)[...,None];return L*(1-a)+cv2.remap(kk,mx,my,cv2.INTER_LANCZOS4)*a
import os
AG=np.load('v4/angguk.npy').astype(np.float32) if os.path.exists('v4/angguk.npy') else np.zeros((300,2),np.float32)
ew=np.hypot((Xk-128)/112,(Yk-150)/132);wA=(1-ha(.92,1.28,ew))*ha(325,235,Yk)*(1-ha(205,226,Xk)*ha(180,215,Yk))   # koreksi anggukan: penuh di kepala, nol di kaki dan di tepi
def halusAngguk(h,i):
    d=AG[i];mx,my=Xk-d[0]*wA,Yk-d[1]*wA;return cv2.remap(h,mx,my,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
if O=='-':   # hanya kucing, untuk mengukur anggukannya
    AG[:]=0;np.save('v4/kucing-kepala.npy',np.stack([kepala(nk[i]).astype(np.uint8) for i in range(300*k//n,300*(k+1)//n)]) if n==1 else 0);sys.exit()
daftar=[int(x) for x in no] or range(300*k//n,300*(k+1)//n)
for i in daftar:
    t=i/60;L=kosong.copy()
    for m,(yt,tg_,am,fs),(x0,y0,x1,y1) in zip(kain,AY,KT):
        Y,X=Yy[y0:y1,x0:x1],Xx[y0:y1,x0:x1];w=sat((Y-yt)/tg_)**1.35;dx=am*w*np.sin(2*PI*t/3.3+fs-.9*w);tempel(L,D,m,x0,y0,(X-dx,Y+.12*np.abs(dx)*w))
    c=bk.copy();c=ekor(c,t);h=halusAngguk(kepala(nk[i]).astype(np.float32),i);c=c*(1-mkep)+h*mkep;q=(slice(Y0,Y0+400),slice(X0,X0+420));L[q]=L[q]*(1-mkuc)+(c+warna)*mkuc
    S=wajah(i);x0,y0,w,h=560,170,700,840;tempel(L,S,bd,x0,y0,balik(lambda x,y:tubuh(x,y,t),x0,y0,w,h,6))
    x0,y0,w,h=560,150,300,440;tempel(L,D,tangan,x0,y0,balik(lambda x,y:tubuh(*lengan(x,y,t),t),x0,y0,w,h,22))
    cv2.imencode('.jpg',np.clip(L+.5,0,255).astype(np.uint8),[1,95,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])[1].tofile(f'{O}/{i+1:04d}.jpg')
print('selesai',k,flush=True)
