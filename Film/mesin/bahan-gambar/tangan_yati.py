# Tangan kiri Bu Yati (yang tidak memegang sapu) di scene 5. Di videonya telapak tangan itu terbuka di punggung dan pergelangannya menekuk, jadi terlihat patah.
# Diganti tangan berkacak pinggang dari Flow (bahan/properti/yati-pinggang-sapu.jpg dan yati-pinggang-diam.jpg). Hanya lengan bawah dan tangannya yang diganti; tempelannya mengikuti badan di setiap bingkai.
# Jalankan dari folder kerja yang berisi dari-video/<nama>:   python tangan_yati.py lacak yati-sapu | yati-henti   -> tangan-<nama>.json, dipakai sapu_bersih.py pasang
import json,os,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import RBFInterpolator
SINI=os.path.dirname(os.path.abspath(__file__));FILM=os.path.abspath(os.path.join(SINI,'..','..'))+'/';N=1120;S=.781 # titik gambar asli -> titik bingkai
PASANGAN={'sapu':('yati-belakang-dekat.png','yati-pinggang-sapu.jpg'),'diam':('yati-belakang-diam.png','yati-pinggang-diam.jpg')};PAKAI={'yati-sapu':['sapu'],'yati-henti':['sapu','diam']}
PETA={'sapu':(1.6059,-.044,1.612,.723),'diam':(1.6097,-.032,1.603,1.146)} # diukur: skala dan geser gambar Flow terhadap aslinya
AWAL={'sapu':(90-9.6*S,36-10*S),'diam':(72-8*S,22-0*S)} # letak kiri atas gambar asli di bingkai
def acuan(p): # gambar lama dan baru di ukuran bingkai (RGBA dikali alfa), dan topeng daerah yang berubah
    lama,baru=[FILM+'bahan/properti/'+v for v in PASANGAN[p]];A=Image.open(lama).convert('RGBA');w,h=A.size;P=Image.new('RGBA',(w+240,h+120),(255,255,255,255));P.alpha_composite(A,(120,60));B=Image.open(baru).convert('RGB');kx,x0,ky,y0=PETA[p] # gambar lama (dengan pinggiran) -> gambar Flow
    k=ky;Y,X=np.mgrid[:h+120,:w+240];g=np.asarray(B).astype(np.float32);g=nd.gaussian_filter(g,(.45*k,.45*k,0));B1=np.stack([nd.map_coordinates(g[...,c],[Y*ky+y0,X*kx+x0],order=1,mode='nearest') for c in range(3)],-1)
    A1=np.asarray(P.convert('RGB')).astype(np.float32);d=nd.gaussian_filter(np.abs(A1-B1).max(2),1.5);K=np.zeros_like(d,bool);K[430:800,110:360]=True;M=(d>34)&K;b,_=nd.label(nd.binary_dilation(M,iterations=3));u=np.bincount(b.ravel());u[0]=0;M=b==u.argmax();M=nd.binary_fill_holes(nd.distance_transform_edt(nd.distance_transform_edt(~M)>34)<27) # seluruh lengan bawah ikut, dengan pinggiran 7 titik
    # alfa gambar baru: putih yang tersambung ke luar = kosong; titik tepinya campuran garis hitam dan putih
    putih=B1.min(2)>236;b,_=nd.label(putih);u=np.bincount(b.ravel());luar=np.isin(b,[i for i in range(1,len(u)) if u[i]>250]);j=nd.distance_transform_edt(~luar);t=B1.min(2)/255;dalam=nd.minimum_filter(np.where(j>1.5,t,1),7);a=np.where(luar,0,np.where(j<3.5,np.clip((1-t)/np.maximum(1-dalam,.2),0,1),1));C=np.where((a<.98)[...,None],np.clip((B1/255-(1-a[...,None]))/np.maximum(a[...,None],.05),0,1)*255,B1);C[(a>0)&(a<.98)]=np.minimum(C[(a>0)&(a<.98)],60)
    kecil=lambda Z:np.stack([nd.gaussian_filter(Z[...,c],.42/S) for c in range(Z.shape[2])],-1)
    o=np.zeros((h+120,w+240,4),np.float32);a0=np.asarray(A).astype(np.float32);o[60:60+h,120:120+w]=np.dstack([a0[...,:3]*a0[...,3:]/255,a0[...,3]]);return kecil(o),kecil(np.dstack([C*a[...,None],a*255])),nd.gaussian_filter(M.astype(np.float32),2.2)
def dasar(x,y):u,v=(x-240)/160,(y-620)/160;return np.stack([np.ones_like(u),u,v,u*u,u*v,v*v],-1)
def letak(q,p,x,y):B=dasar(x,y);q=np.asarray(q).reshape(2,6);x0,y0=AWAL[p];return x0-120*S+x*S+B@q[0],y0-60*S+y*S+B@q[1] # titik gambar (dengan pinggirannya) -> titik bingkai
def bingkai(nama,i):
    D=json.load(open(f'dari-video/{nama}/data.json'));b=D['bingkai'][i];C=np.zeros((N,N,4),np.float32);A=np.asarray(Image.open(f'dari-video/{nama}/{i:03d}.webp').convert('RGBA')).astype(np.float32);x,y=int(b[0]),int(b[1]);C[y:y+A.shape[0],x:x+A.shape[1]]=A;C[...,:3]*=C[...,3:]/255;return C
def cocok(q): # letak badan di satu bingkai: 12 angka, dicari dari kasar ke halus
    nama,p,i,mulai=q;R=getattr(cocok,p,None)
    if R is None:R=acuan(p);setattr(cocok,p,R)
    old,_,M=R;C=bingkai(nama,i);dekat=nd.binary_dilation(M>.5,iterations=60);dekat[:, 470:]=False;y,x=np.where(dekat);k=(x%4==0)&(y%4==0);x,y=x[k].astype(np.float32),y[k].astype(np.float32);B=dasar(x,y);z=np.zeros(12) if mulai is None else np.array(mulai,float);sat=lambda Z:np.stack([Z[...,0],Z[...,1],Z[...,2],Z[...,3]*.7],-1)
    KX,KY=30,200;C=C[KY:760,KX:520];tingkat=(9,5,2.5,1.2);R3=getattr(cocok,p+'halus',None)
    if R3 is None:R3=[[nd.gaussian_filter(old[...,c],g/S)[y.astype(int),x.astype(int)] for c in range(4)] for g in tingkat];setattr(cocok,p+'halus',R3)
    for g,h in zip(tingkat,R3):
        T=np.stack(h,-1);T=sat(T);F=np.stack([nd.gaussian_filter(C[...,c],g) for c in range(4)],-1);F=sat(F);G=[np.stack([nd.sobel(F[...,c],axis=e)/8 for c in range(4)],-1) for e in(1,0)]
        for _ in range(14):
            X,Y=letak(z,p,x,y);X=X-KX;Y=Y-KY;am=lambda Z:np.stack([nd.map_coordinates(Z[...,c],[Y,X],order=1) for c in range(4)],-1);V=am(F);gain=np.array([(V[:,c]*T[:,c]).sum()/(T[:,c]**2).sum() for c in range(4)]);r=V-T*gain;w=1/(1+(np.abs(r).max(1)/30)**2);gx,gy=am(G[0]),am(G[1]);H=np.zeros((12,12));b=np.zeros(12)
            for c in range(4):J=np.concatenate([B*gx[:,c:c+1],B*gy[:,c:c+1]],1);H+=J.T@(J*w[:,None]);b+=J.T@(r[:,c]*w)
            s=np.linalg.solve(H+np.diag(np.r_[[0]*3,[1]*3,[0]*3,[1]*3])*H.trace()*2e-4+np.eye(12)*1e-3,b+0);z=z-s
            if np.abs(s).max()<.02:break
    return z.tolist(),float(np.sqrt((r[:,:3]**2).mean())),gain[:3].tolist()
def lacak(nama):
    n=len(json.load(open(f'dari-video/{nama}/data.json'))['bingkai']);O={}
    with ProcessPoolExecutor(4) as ex:
        for p in PAKAI[nama]:
            U=list(range(n)) if nama=='yati-sapu' else (list(range(0,135)) if p=='sapu' else list(range(40,n)));H=list(ex.map(cocok,[(nama,p,i,None) for i in U],chunksize=6));Z=np.array([h[0] for h in H]);E=np.array([h[1] for h in H]);Zh=nd.gaussian_filter1d(nd.median_filter(Z,(3,1),mode='wrap' if nama=='yati-sapu' else 'nearest'),.9,axis=0,mode='wrap' if nama=='yati-sapu' else 'nearest')
            O[p]=dict(awal=U[0],z=Zh.tolist(),beda=E.round(2).tolist(),warna=np.median([h[2] for h in H],0).round(4).tolist());print(nama,p,'beda',E.min().round(1),np.median(E).round(1),E.max().round(1),'di',U[int(E.argmax())],'| dihaluskan paling jauh',np.abs(Z-Zh)[:,[0,6]].max().round(2),'titik | warna',O[p]['warna'],'\n  beda tiap 12:',E[::12].round(1).tolist(),flush=True)
    json.dump(O,open(f'tangan-{nama}.json','w'));warna(nama)
def warna(nama): # warna gambar asli -> warna di videonya (3 x 4 angka), dari badan yang sama di beberapa bingkai
    J=json.load(open(f'tangan-{nama}.json'))
    for p in PAKAI[nama]:
        old,_,M=acuan(p);n=len(J[p]['z']);y,x=np.where(nd.binary_dilation(M>.5,iterations=60)&(old[...,3]>253)&(np.arange(old.shape[1])[None,:]<470));y,x=y[::7],x[::7];A=[];B=[]
        for k in np.linspace(0,n-1,5).astype(int) if nama=='yati-sapu' else ([0,8,16] if p=='sapu' else [n-1,n-10,n-20]):
            C=bingkai(nama,J[p]['awal']+int(k));X,Y=letak(J[p]['z'][int(k)],p,x.astype(np.float32),y.astype(np.float32));V=np.stack([nd.map_coordinates(nd.gaussian_filter(C[...,c],1.2),[Y,X],order=1) for c in range(4)],-1);T=np.stack([nd.gaussian_filter(old[...,c],1.4)[y,x] for c in range(3)],-1);ok=V[:,3]>250;A.append(np.c_[T[ok],np.full(ok.sum(),255.)]);B.append(V[ok,:3])
        A,B=np.concatenate(A),np.concatenate(B);w=np.ones(len(A))
        for _ in range(8):m=np.linalg.lstsq(A*w[:,None],B*w[:,None],rcond=None)[0];r=np.abs(A@m-B).max(1);w=1/(1+(r/8)**2)
        J[p]['peta']=m.T.tolist();print(nama,p,'beda warna',np.median(r).round(1),np.round(m.T,3).tolist(),flush=True)
    json.dump(J,open(f'tangan-{nama}.json','w'))
# Titik yang sama di kedua gambar baru (sapu, diam): dipakai supaya tangan berpindah bentuk dengan mulus, tidak dobel
SAMA=[((196.5,525.8),(202.4,573.6)),((223.6,526.6),(224.4,569)),((260.3,609.2),(265,645.9)),((281.7,607),(290.2,634)),((273,613.6),(279.4,647.7)),((293.3,615),(300.5,646.4)),((312.7,615),(319.2,643.8)),((310,626.5),(316,655)),((298.5,631.7),(307,661.4)),((285.6,635.6),(295.4,666.6)),((270,648),(282.5,683.3)),((250,651.6),(263.6,689.8)),((272.7,671.2),(307,675.6)),((311.4,734.2),(347,746)),((320,669),(350.4,682)),((230.3,764.7),(264.4,777)),((282.5,550),(290.7,570)),((273,580),(283.8,600.7)),((283,600),(294,620)),((325.6,631.7),(345,648.5)),((303.6,679),(326.4,689.8))]
TEPI={'sapu':dict(siku=509,pergelangan=651,bawah=675,ujung=821,dalam=(532,606)),'diam':dict(siku=559,pergelangan=691,bawah=713,ujung=831,dalam=(575,642))} # baris batas garis luar lengan
def bagi(P,n): # n titik berjarak sama di sepanjang garis
    P=np.array(P,float);P=np.c_[nd.gaussian_filter1d(P[:,0],1.5,mode='nearest'),P[:,1]];d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];t=np.linspace(0,d[-1],n);return np.c_[np.interp(t,d,P[:,0]),np.interp(t,d,P[:,1])]
def titik(p):
    R=getattr(cocok,p)[1][...,3]>128;T=TEPI[p];kiri=lambda a,b:[(100+int(np.argmax(R[y,100:420])),y) for y in range(a,b+1)]
    def dalam(y):x=100+int(np.argmax(R[y,100:420]));return x+int(np.argmax(~R[y,x:420])),y # sisi kanan lengan bawah
    k=0 if p=='sapu' else 1;return np.concatenate([[v[k] for v in SAMA],bagi(kiri(T['siku'],T['pergelangan']),12),bagi(kiri(T['pergelangan'],T['bawah']),4)[1:],bagi(kiri(T['bawah'],T['ujung']),7)[1:],bagi([dalam(y) for y in range(*T['dalam'])],7)])
def tempel(C,nama,i,campur=None): # C dikali alfa
    J=getattr(tempel,nama,None)
    if J is None:J=json.load(open(f'tangan-{nama}.json'));setattr(tempel,nama,J)
    P=PAKAI[nama];a,b=campur or CAMPUR;u=0. if len(P)==1 else float(np.clip((i-a)/(b-a),0,1));u=u*u*(3-2*u);bobot=[1-u,u];U=np.zeros((N,N,4),np.float32);W=np.zeros((N,N),np.float32);Y,X=np.mgrid[:N,:N].astype(np.float32);G={}
    for p in P:
        if getattr(cocok,p,None) is None:setattr(cocok,p,acuan(p))
    if 0<u<1: # letak titik yang sama di bingkai ini, lalu titik tengahnya
        Q=[]
        for p in P:t=getattr(tempel,'titik-'+p,None);t=titik(p) if t is None else t;setattr(tempel,'titik-'+p,t);Q.append(np.stack(letak(J[p]['z'][i-J[p]['awal']],p,t[:,0],t[:,1]),-1))
        T=Q[0]*(1-u)+Q[1]*u;gx,gy=np.meshgrid(np.arange(0,N+1,8.),np.arange(0,N+1,8.));g=np.c_[gx.ravel(),gy.ravel()];jauh=np.array([(x,y) for x in range(20,460,40) for y in range(200,720,40) if np.hypot(T[:,0]-x,T[:,1]-y).min()>45],float)
        for p,q in zip(P,Q):h=RBFInterpolator(np.r_[T,jauh],np.r_[q-T,jauh*0],smoothing=1.)(g).reshape(gx.shape+(2,));G[p]=[nd.map_coordinates(h[...,c],[Y/8,X/8],order=1) for c in(0,1)]
    for k,(p,b) in enumerate(zip(P,bobot)):
        if b<=0:continue
        R=getattr(cocok,p);z=J[p]['z'][i-J[p]['awal']];x0,y0=AWAL[p];D=G.get(p,(0*X,0*Y));Tx,Ty=X+D[0],Y+D[1];x,y=(Tx-x0+120*S)/S,(Ty-y0+60*S)/S;f=(x>60)&(x<420)&(y>380)&(y<850);xx,yy=x[f],y[f];tx,ty=Tx[f],Ty[f]
        for _ in range(6):a,c=letak(z,p,xx,yy);xx=xx-(a-tx)/S;yy=yy-(c-ty)/S
        V=np.stack([nd.map_coordinates(R[1][...,c],[yy,xx],order=1) for c in range(4)],-1);V[:,:3]=(np.c_[V[:,:3],V[:,3]]@np.array(J[p]['peta']).T).clip(0,255);m=nd.map_coordinates(R[2],[yy,xx],order=1);U[f]+=b*V;W[f]=np.maximum(W[f],m*min(1,5*b))
    W=W[...,None];return C*(1-W)+U*W
CAMPUR=(55,115) # bingkai mulai dan selesai berpindah dari pose menyapu ke pose berdiri
if __name__=='__main__':
    if len(sys.argv)<3 or sys.argv[1]!='lacak' or sys.argv[2] not in PAKAI:sys.exit('Pilih: lacak yati-sapu atau lacak yati-henti')
    lacak(sys.argv[2])
