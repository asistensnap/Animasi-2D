# Vespa Joni dan Samsul untuk penutup: satu gambar tajam di latar hijau (latar-anime/penutup-vespa-hijau.jpg) menjadi bahan/gerak/penutup-vespa.png.
# Latar hijau dibuang, baut rodanya dihapus (digambar ulang sambil berputar oleh pembuka-penutup.mjs), warnanya dihangatkan, lalu dikecilkan sekali saja ke 612 titik.
import os,numpy as np
from PIL import Image
from scipy import ndimage as nd
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..')
a=np.asarray(Image.open(os.path.join(F,'latar-anime','penutup-vespa-hijau.jpg')).convert('RGB')).astype(np.float32)/255
bg=np.median(a[:200,:200].reshape(-1,3),0);g=a[...,1]-np.maximum(a[...,0],a[...,2]);A=1-np.clip((g-.12)/.50,0,1)
L,n=nd.label(A>.5);s=nd.sum(A>.5,L,range(1,n+1));A=np.where(np.isin(L,[i+1 for i in range(n) if s[i]>3000])|nd.binary_dilation(L==(s.argmax()+1),iterations=3),A,0)
C=np.clip((a-(1-A[...,None])*bg)/np.maximum(A[...,None],.15),0,1);C[...,1]=np.minimum(C[...,1],np.maximum(C[...,0],C[...,2])+.02+.20*(A>.99))   # pantulan hijau di tepi
ys,xs=np.where(A>.5);q=np.s_[ys.min()-12:ys.max()+12,xs.min()-12:xs.max()+12];I=np.dstack([np.where(A[...,None]>0,C,0),A])[q]*255;H,W=I.shape[:2];Y,X=np.mgrid[0:H,0:W].astype(np.float32)
# velg yang terlihat (roda belakang sebagian tertutup sepatu)
V=np.zeros((H,W),np.float32);B=I[...,:3];pudar=B.max(2)-B.min(2)<26
for n,(cx,cy,rx,ry) in {'depan':(200,1249,102,111),'belakang':(1114,1235,85,98)}.items():
    d=np.hypot((X-cx)/rx,(Y-cy)/ry)<1
    if n=='belakang':m=nd.binary_opening(d&pudar,iterations=1);L,k=nd.label(m);s=nd.sum(m,L,range(1,k+1));d&=nd.binary_fill_holes(nd.binary_closing(L==(s.argmax()+1),iterations=5))&(Y>1202)
    V=np.maximum(V,d*255.)
BAUT=[(194,1246.8,75.2,84.4,[(493,206),(624,260),(676,398),(616,558),(489,628),(354,582),(297,406),(361,263)],0,1080),(1107.6,1231.2,62,74.4,[(624,403),(581,530),(469,589),(357,551)],920,1070)]
for cx,cy,rx,ry,N,ox,oy in BAUT:
    for bx,by in N:
        x,y=ox+bx/2.5,oy+by/2.5;d=np.hypot((X-x)/9.0,(Y-y)/10.2);yy,xx=np.where(d<1.25);r=np.hypot((xx-cx)/rx,(yy-cy)/ry);t=np.arctan2((yy-cy)/ry,(xx-cx)/rx);t0=np.arctan2((y-cy)/ry,(x-cx)/rx);e=.20
        z=[np.stack([nd.map_coordinates(I[...,i],[cy+ry*r*np.sin(p),cx+rx*r*np.cos(p)],order=1) for i in range(3)],1) for p in (t0-e+(t-t0)*.15,t0+e+(t-t0)*.15)]
        w=np.clip((t-t0)/(2*e)+.5,0,1)[:,None];k=np.clip((1.25-d[yy,xx])/.25,0,1)[:,None]*(V[yy,xx]>0)[:,None];I[yy,xx,:3]=I[yy,xx,:3]*(1-k)+(z[0]*(1-w)+z[1]*w)*k
C=I[...,:3]*np.array([1.0,.955,.875],np.float32);A=I[...,3:]/255;h=612;w=round(W*h/H);K=[np.asarray(Image.fromarray(p).resize((w,h),Image.LANCZOS)) for p in [*(C*A).transpose(2,0,1),I[...,3],V]];a=np.clip(K[3],0,255)
D=os.path.join(F,'bahan','gerak');Image.fromarray((np.stack([np.clip(K[i]/np.maximum(a/255,.004),0,255) for i in range(3)]+[a],2)+.5).astype(np.uint8),'RGBA').save(os.path.join(D,'penutup-vespa.png'))
Image.fromarray(np.dstack([np.full((h,w,3),255,np.uint8),np.clip(K[4],0,255).astype(np.uint8)]),'RGBA').save(os.path.join(D,'penutup-vespa-velg.png'));print(w,h)
