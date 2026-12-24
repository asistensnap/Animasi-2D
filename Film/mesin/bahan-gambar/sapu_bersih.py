# Sapu yang bersih dan sama ukurannya untuk semua penyapu scene 5. Gambar sapu dari video selalu bergelombang dan berbayang di antara dua gambar asli, dan panjangnya tidak sama
# (Bu Yati 51 cm, Adit 62 cm di bawah ikatan). Di sini sapunya diganti SATU gambar, bahan/properti/sapu.png, yang mengikuti letak, arah dan lengkung sapu di setiap bingkai. Tangan dan gagangnya tetap.
# Jalankan dari folder kerja yang berisi dari-video/<nama> (salinan hasil sapu_scene5.py kunci):
#   python sapu_bersih.py lacak <nama>     cari letak, arah dan lengkung sapu tiap bingkai -> lacak-<nama>.json
#   python sapu_bersih.py pasang <nama>    ganti sapunya, simpan Film/bahan/gerak/<nama>/NNN.webp dan data.json
import json,os,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from scipy import ndimage as nd,optimize as op
import tangan_yati # tangan kiri Bu Yati berkacak pinggang (jalankan tangan_yati.py lacak dulu)
SINI=os.path.dirname(os.path.abspath(__file__));FILM=os.path.abspath(os.path.join(SINI,'..','..'))+'/';GERAK=FILM+'bahan/gerak/';N=1120
PANJANG,LEBAR=54,.88 # cm dari ikatan bawah sampai ujung lidi, dan lebar kipasnya, untuk semua sapu. Seluruh sapunya 79 cm.
IKAT,DASAR=332,1042 # titik di sapu.png: tepi bawah ikatan, ujung lidi
# awal: [x, y ikatan bawah, arah sapu (derajat dari bawah, ke kanan +)] di bingkai acuan; leher = lebar ikatan (titik gambar)
ATUR={'yati-sapu':dict(acuan=5,awal=[643,595,31],leher=41,mulai=-12,putar=True),'yati-henti':dict(acuan=0,awal=[600,640,25],leher=41,mulai=-12,putar=False),'adit-sapu':dict(acuan=0,awal=[672,642,-16],leher=35,mulai=-21,putar=True)}
def penuh(nama,i,D):
    b=D['bingkai'][i];C=np.zeros((N,N,4),np.float32);A=np.asarray(Image.open(f'dari-video/{nama}/{i:03d}.webp').convert('RGBA')).astype(np.float32);x,y=int(b[0]),int(b[1]);C[y:y+A.shape[0],x:x+A.shape[1]]=A;return C
def cokelat(C): # sapu saja: bukan kulit, bukan celana, bukan rok
    r,g,b,a=(nd.gaussian_filter(C[...,k],1.6) for k in range(4));return ((r-b)*1.0>.22*r+3)&(r<158)&(r>42)&(a>90)
def lokal(q,X,Y): # titik gambar -> s sepanjang sapu dari ikatan, w ke samping (lengkungnya diluruskan)
    x,y,t,k=q;c,s=np.cos(t),np.sin(t);dx,dy=X-x,Y-y;S=dx*s+dy*c;W=dx*c-dy*s;return S,W-k*1e-4*np.clip(S,0,None)**2
S0,W0=[v.ravel() for v in np.meshgrid(np.arange(16,400,4.),np.arange(-140,141,4.),indexing='ij')]
def balik(q,S,W): # kebalikan lokal
    x,y,t,k=q;c,s=np.cos(t),np.sin(t);W=W+k*1e-4*np.clip(S,0,None)**2;return x+S*s+W*c,y+S*c-W*s
S1,W1=[v.ravel() for v in np.meshgrid(np.arange(-72,18,2.5),np.arange(-38,39,2.5),indexing='ij')]
def peta(q): # siluet sapu untuk arah dan lengkungnya, gambar tangan untuk letak ikatannya
    nama,i=q;D=json.load(open(f'dari-video/{nama}/data.json'));C=penuh(nama,i,D);m=cokelat(C)
    if 'yati' in nama:m[600:,:472]=False # rok dan sepatunya
    a=C[...,3:]/255;P=C[...,:3]*a/255;T=np.stack([nd.gaussian_filter(v,1.6) for v in (P.mean(2)*2,(P[...,0]-P[...,2])*3,a[...,0])]);return nd.gaussian_filter(m.astype(np.float32),3).astype(np.float16),T.astype(np.float16)
def lacak(nama):
    J=ATUR[nama];n=len(json.load(open(f'dari-video/{nama}/data.json'))['bingkai']);a=J['acuan'];x,y,t=J['awal'];q0=np.array([x,y,np.radians(t),0.]);urut=list(range(a+1,n)),list(range(a-1,-1,-1))
    ambil=lambda m,q,S=S0,W=W0:(lambda X,Y:nd.map_coordinates(m,[Y,X],order=1))(*balik(q,S,W));halus=lambda Q,g:nd.gaussian_filter1d(nd.median_filter(Q,(5,1),mode='wrap' if J['putar'] else 'nearest'),g,axis=0,mode='wrap' if J['putar'] else 'nearest')
    with ProcessPoolExecutor(4) as ex:H=[(m.astype(np.float32),T.astype(np.float32)) for m,T in ex.map(peta,[(nama,i) for i in range(n)],chunksize=8)]
    M=[h[0] for h in H];G=[h[1] for h in H];T=ambil(M[a],q0)
    # sumbu sapunya dirapikan dulu dari bentuk acuannya sendiri: tengah siluet di dekat ikatan dan di dekat ujung harus di w = 0
    for _ in range(4):
        w=lambda lo,hi:(lambda k:(T[k]*W0[k]).sum()/T[k].sum())((S0>=lo)&(S0<hi));p,r=w(20,60),w(220,280);q0[2]+=np.arctan((r-p)/210);q0[0]+=p*np.cos(q0[2]);q0[1]-=p*np.sin(q0[2]);T=ambil(M[a],q0)
    # 1. letak ikatan: tangan, gagang dan ikatannya dicocokkan sebagai satu gambar
    tangan=lambda g,q:np.concatenate([ambil(v,[*q[:3],0],S1,W1) for v in g]);TT=tangan(G[a],q0);skl=np.array([1,1,.01]);Q=np.zeros((n,4));E=np.zeros((n,2));Q[a]=q0
    for L in urut:
        q=q0[:3].copy();v=np.zeros(3)
        for i in L:
            r=op.least_squares(lambda z:tangan(G[i],q+v+z*skl)-TT,np.zeros(3),method='lm',max_nfev=50);b=q+v+r.x*skl;v=.6*(b-q);q=b;Q[i,:3]=b;E[i,0]=np.sqrt((r.fun**2).mean())
    A=halus(Q[:,:2],1.6);goyang=np.abs(A-Q[:,:2]).max()
    # 2. arah dan lengkung sapunya dari siluetnya, berporos di ikatan itu
    s2=np.array([.01,1.])
    for L in urut:
        k=q0[2:].copy()
        for i in L:
            f=lambda z:np.r_[ambil(M[i],[*A[i],*(k+z*s2)])-T,.02*(k+z*s2)[1]];r=op.least_squares(f,np.zeros(2),method='lm',max_nfev=40);k=k+r.x*s2;Q[i,2:]=k;E[i,1]=np.sqrt((r.fun**2).mean())
    R=np.c_[A,halus(Q[:,2:],2.4)];json.dump(dict(q=R.tolist(),mentah=Q.tolist(),acuan=a,q0=q0.tolist()),open(f'lacak-{nama}.json','w'))
    print(nama,n,'tangan beda',E[:,0].mean().round(3),E[:,0].max().round(3),int(E[:,0].argmax()),'siluet',E[:,1].mean().round(3),E[:,1].max().round(3),int(E[:,1].argmax()),'| dihaluskan',goyang.round(2),'titik',np.degrees(np.abs(Q-R)[:,2].max()).round(2),'derajat')
    print('  x',R[::12,0].round().astype(int).tolist(),'y',R[::12,1].round().astype(int).tolist(),'arah',np.degrees(R[::12,2]).round().astype(int).tolist(),'lengkung',R[::12,3].round(1).tolist(),'loncat terbesar',np.abs(np.diff(R[:,:2],axis=0)).max().round(1),flush=True)
TENGAH=221 # sapu baru dimulai di tengah ikatan (ATUR mulai), jadi jari dan gagangnya tetap dari videonya; TENGAH = sumbu sapu.png
def kipas(q,X,Y,mulai,lebih=16): # daerah sapu lama: dari ikatan sampai lewat ujungnya
    S,W=lokal(q,X,Y);return (S>mulai)&(S<470)&(np.abs(W)<34+.36*np.clip(S,0,None)+lebih)
def mulus(C,jaga,g=1.3): # tepi potongan dari video bergerigi: bentuknya diratakan, warna tepinya rata-rata garis di sebelahnya. Bagian dalam dan daerah jaga tidak disentuh. C sudah dikali alfa.
    y,x=np.where(C[...,3]>5);b=np.s_[max(0,y.min()-6):y.max()+7,max(0,x.min()-6):x.max()+7];K=C[b];a=K[...,3]/255;u=np.clip((nd.gaussian_filter(a,g)-.5)/.62+.5,0,1)
    p=np.where(a>.85,1.,0.);lebar=nd.gaussian_filter(p,1.);W=np.stack([nd.gaussian_filter(K[...,c]/np.maximum(a,1e-3)*p,1.) for c in range(3)],-1)/np.maximum(lebar,1e-3)[...,None]
    asli=K[...,:3]/np.maximum(a,1e-3)[...,None];_,(yy,xx)=nd.distance_transform_edt(lebar<.12,return_indices=True);W=W[yy,xx];W=np.minimum(W,W.min(2,keepdims=True)+60);t=np.clip((.97-a)/.2,0,1)[...,None];W=asli*(1-t)+W*t
    tepi=nd.gaussian_filter((nd.maximum_filter(a,3)>nd.minimum_filter(a,3)+.05).astype(np.float32),.7)[...,None];V=np.dstack([W*u[...,None],u*255]);w=tepi*(1-nd.gaussian_filter(nd.binary_dilation(jaga[b],iterations=5).astype(np.float32),1.5)[...,None]);C=C.copy();C[b]=K*(1-w)+V*w;return C
def alas(q): # satu bingkai tanpa sapu lamanya; kaki Adit yang tadinya tertutup sapu diambil dari bingkai yang sapunya jauh
    nama,i=q;D=json.load(open(f'dari-video/{nama}/data.json'));L=json.load(open(f'lacak-{nama}.json'));Y,X=np.mgrid[:N,:N].astype(np.float32);C=penuh(nama,i,D);C[...,:3]*=C[...,3:]/255;mulai=ATUR[nama]['mulai'];K=kipas(L['q'][i],X,Y,mulai)
    if 'yati' in nama:C=tangan_yati.tempel(C,nama,i);K&=(X>470)|(Y<600);C[K]=0;b,_=nd.label(C[...,3]>60);u=np.bincount(b.ravel());u[0]=0;C[(b>0)&(b!=u.argmax())]=0;return mulus(C,K) # sisa lidi yang lepas ikut dibuang
    R=getattr(alas,'kaki',None)
    if R is None:R=penuh(nama,68,D);R[...,:3]*=R[...,3:]/255;R[kipas(L['q'][68],X,Y,mulai)]=0;R[:880,:662]=0;R[:,:600]=0;alas.kaki=R
    # Kaki kiri dari ikatan ke bawah memakai kaki yang bersih sampai tengah celana, jadi sambungannya jatuh di bidang polos dan garis tepinya utuh. Lidi yang lepas dibuang.
    # Kakinya ikut goyang sedikit, jadi kaki bersih itu digeser sama dengan kaki aslinya di dekat tangan, lalu makin ke bawah makin diam.
    S,_=lokal(L['q'][i],X,Y);g=(X[0]>655)&(X[0]<735);yb=int(np.where((S[:,g]>mulai).any(1))[0][0]);d=L['kaki'][i]*(1-(lambda u:u*u*(3-2*u))(np.clip((Y-yb-20)/190,0,1)));R=np.stack([nd.map_coordinates(R[...,k],[Y,X-d],order=1) for k in range(4)],-1)
    K=(S>mulai)&(X<np.interp(Y,[600,760,900,1000],[712,722,716,704]));w=nd.gaussian_filter(K.astype(np.float32),1.4)[...,None];C=C*(1-w)+R*w
    b,_=nd.label(C[...,3]>60);u=np.bincount(b.ravel());u[0]=0;C[nd.binary_dilation((b>0)&(b!=u.argmax()),iterations=2)&(b!=u.argmax())]=0;return C # tepi Adit sudah halus dari videonya
def tepi(q): # letak tepi kiri celana Adit di dekat tangannya, None kalau tertutup tangan atau sapu
    nama,i,y0=q;D=json.load(open(f'dari-video/{nama}/data.json'));C=penuh(nama,i,D);H=[]
    for y in range(y0,y0+14):
        x=715
        while x>600 and C[y,x,3]>128 and abs(C[y,x,0]-C[y,x,2])<16:x-=1
        H.append(x if C[y,x,3]<=128 else np.nan)
    return H
def kaki(nama): # geseran tepi celana tiap bingkai terhadap bingkai 68
    L=json.load(open(f'lacak-{nama}.json'));n=len(L['q']);y0=628
    with ProcessPoolExecutor(4) as ex:H=np.array(list(ex.map(tepi,[(nama,i,y0) for i in range(n)],chunksize=8)),float)
    d=np.nanmedian(np.where(np.isfinite(H-H[68]),H-H[68],np.nan),axis=1);ok=np.isfinite(d);t=np.arange(n);j=t[ok];d=np.interp(t,np.r_[j-n,j,j+n],np.tile(d[ok],3));d=nd.gaussian_filter1d(nd.median_filter(d,5,mode='wrap'),3,mode='wrap');L['kaki']=d.round(2).tolist();json.dump(L,open(f'lacak-{nama}.json','w'));print(nama,'celana terlihat di',int(ok.sum()),'bingkai, geser',d[::9].round(1).tolist())
def satu(q):
    nama,i,gain=q[:3];J=ATUR[nama];D=json.load(open(f'dari-video/{nama}/data.json'));L=json.load(open(f'lacak-{nama}.json'));cm=D['cm'];k=PANJANG*cm/(DASAR-IKAT);C=alas((nama,i))
    P=getattr(satu,'sapu',None)
    if P is None:P=np.asarray(Image.open(FILM+'bahan/properti/sapu.png').convert('RGBA')).astype(np.float32);P=np.pad(P,((4,60),(4,4),(0,0)));P[...,:3]*=P[...,3:]/255*np.array(gain);P=nd.gaussian_filter(P,(.5/k*.55,.5/k*.55,0));satu.sapu=P
    z=np.array(L['q'][i]);px,py=balik(z,np.array([-30.,PANJANG*cm+30,PANJANG*cm+30,-30]),np.array([-60.,-140,140,60]));x0,x1,y0,y1=int(px.min()),int(px.max())+1,max(0,int(py.min())),min(N,int(py.max())+1)
    Y,X=np.mgrid[y0*2:y1*2,x0*2:x1*2].astype(np.float32);X,Y=X/2+.25-.5,Y/2+.25-.5;S,W=lokal(z,X,Y);f0=J['leher']/(88*k);u=np.clip(S/(.34*PANJANG*cm),0,1);f=f0+(LEBAR-f0)*u*u*(3-2*u)
    sy=IKAT+S/k+4;sx=TENGAH+W/(k*f)+4;A=np.stack([nd.map_coordinates(P[...,c],[sy,sx],order=1) for c in range(4)],-1)*np.clip((S-J['mulai'])/2+.5,0,1)[...,None];A=A.reshape(y1-y0,2,x1-x0,2,4).mean((1,3))
    b=C[y0:y1,x0:x1];C[y0:y1,x0:x1]=b*(1-A[...,3:]/255)+A;a=C[...,3];w=C[...,:3]/np.maximum(a[...,None]/255,1e-3);y,x=np.where(a>5);a0,a1,b0,b1=max(0,x.min()-1),x.max()+2,max(0,y.min()-1),y.max()+2
    Image.fromarray(np.dstack([w,a]).clip(0,255).round().astype(np.uint8)[b0:b1,a0:a1]).save((q[3] if len(q)>3 else GERAK+nama)+f'/{i:03d}.webp',quality=95,alpha_quality=100,method=4)
    kx=D['kaki'][0];m=a>153;m[:,slice(0,kx+150) if 'yati' in nama else slice(kx-160,None)]=False;yy=np.where(m.any(1))[0][-1];xx=np.where(m[yy-30:yy+1].any(0))[0];return [int(a0),int(b0),round(float(xx.mean()),1),int(yy)]
def warna(nama): # sapu.png disamakan warnanya dengan gagang dan sapu di bingkai acuan
    D=json.load(open(f'dari-video/{nama}/data.json'));L=json.load(open(f'lacak-{nama}.json'));i=ATUR[nama]['acuan'];C=penuh(nama,i,D);Y,X=np.mgrid[:N,:N];S,W=lokal(L['q'][i],X,Y);m=(S>10)&(S<260)&(np.abs(W)<14+.2*S)&(C[...,3]>250)
    P=np.asarray(Image.open(FILM+'bahan/properti/sapu.png').convert('RGBA')).astype(float);p=P[IKAT:900][P[IKAT:900][...,3]>250][:,:3];return (C[m][:,:3].mean(0)/p.mean(0)).round(3).tolist()
def pasang(nama,pilih=None,ke=None):
    n=len(json.load(open(f'dari-video/{nama}/data.json'))['bingkai']);g=warna(nama);'adit' in nama and 'kaki' not in json.load(open(f'lacak-{nama}.json')) and kaki(nama);print(nama,'warna',g,flush=True)
    with ProcessPoolExecutor(4) as ex:B=list(ex.map(satu,[(nama,i,g)+((ke,) if ke else ()) for i in (pilih or range(n))],chunksize=1 if pilih else 6))
    if pilih:return B
    D=json.load(open(f'dari-video/{nama}/data.json'));D['bingkai']=B;json.dump(D,open(GERAK+nama+'/data.json','w'));B=np.array(B);print(nama,n,'ujung sapu x',B[::12,2].astype(int).tolist(),'y',B[::12,3].astype(int).tolist())
if __name__=='__main__':
    if len(sys.argv)<3 or sys.argv[1] not in('lacak','pasang') or sys.argv[2] not in ATUR:sys.exit('Pilih: lacak atau pasang, lalu yati-sapu, yati-henti atau adit-sapu')
    {'lacak':lacak,'pasang':pasang}[sys.argv[1]](sys.argv[2])
