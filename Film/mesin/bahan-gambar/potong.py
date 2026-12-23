# Memotong lembar gambar Google Flow (latar hijau) menjadi bagian tubuh dan kepala yang siap digerakkan.
# Pakai: python potong.py Raka Nara ...   Hasil: Film/tokoh-anime/<Nama>/potongan/
import sys,os,json,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
AKAR=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','tokoh-anime'))
def baca(p): return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
def kunci(a):
    "Hijau murni jadi tembus pandang. Tepi garis dipisahkan dari hijau supaya tidak berpinggir hijau."
    r,g,b=a[...,0],a[...,1],a[...,2];m=np.maximum(r,b);d=g-m
    al=1-np.clip((d-34)/(212-34),0,1)
    al[al<.06]=0;al[al>.97]=1
    q=np.maximum(al,.12)[...,None]
    w=(a-(1-al[...,None])*np.array([0,255,0],np.float32))/q
    w=np.clip(w,0,255);batas=np.maximum(w[...,0],w[...,2])
    w[...,1]=np.where(al<1,np.minimum(w[...,1],batas),w[...,1])
    return w,al
def komponen(al,kecil=2500):
    lb,n=nd.label(al>.35);uk=np.bincount(lb.ravel());kot=nd.find_objects(lb);h=[]
    for i in range(1,n+1):
        s=kot[i-1];h.append(dict(id=i,luas=int(uk[i]),y0=s[0].start,y1=s[0].stop,x0=s[1].start,x1=s[1].stop))
    besar=[k for k in h if k['luas']>=kecil];sisa=[k for k in h if 12<=k['luas']<kecil]
    return lb,besar,sisa
def simpan(p,w,al,kali=1.0,tajam=0):
    im=np.dstack([w,al*255]).clip(0,255).astype(np.uint8);pm=im.astype(np.float32);pm[...,:3]*=pm[...,3:]/255
    if kali!=1:
        n=(round(im.shape[1]*kali),round(im.shape[0]*kali))
        ch=[Image.fromarray(pm[...,k]).resize(n,Image.LANCZOS) for k in range(4)];pm=np.dstack([np.asarray(c) for c in ch])
    if tajam:
        hal=np.dstack([nd.gaussian_filter(pm[...,k],1.6) for k in range(3)]);pm[...,:3]+=tajam*(pm[...,:3]-hal)
    A=pm[...,3].clip(0,255);pm[...,:3]=np.minimum(pm[...,:3].clip(0,255),A[...,None])
    q=np.maximum(A,1)[...,None]/255;out=np.dstack([(pm[...,:3]/q).clip(0,255),A]).round().astype(np.uint8)
    Image.fromarray(out).save(p,compress_level=3)
def halus(p,s): return nd.gaussian_filter(p.astype(np.float32),s)

def warna_kulit(w,al,kotak=None):
    "Warna kulit terang yang paling sering muncul."
    W=w if kotak is None else w[kotak];A=al if kotak is None else al[kotak]
    r,g,b=W[...,0],W[...,1],W[...,2]
    m=(A>.98)&(r>205)&(r>g+22)&(g>b+8)&(r-b>45)&(r-b<150)&(g>105)&(g-b<72)
    p=W[m]
    if len(p)<200:return None
    q=(p//6).astype(int);k=q[:,0]*10000+q[:,1]*100+q[:,2];u,c=np.unique(k,return_counts=True);t=u[c.argmax()]
    d=p[(np.abs(q[:,0]-t//10000)<=1)&(np.abs(q[:,1]-t//100%100)<=1)&(np.abs(q[:,2]-t%100)<=1)]
    return d.mean(0)
def sel_kepala(p):
    a=baca(p);w,al=kunci(a);lb,besar,sisa=komponen(al,9000)
    besar=sorted(besar,key=lambda k:-k['luas'])[:8]
    assert len(besar)==8,(p,len(besar))
    besar.sort(key=lambda k:(k['y0']+k['y1'])/2);besar=sorted(besar[:4],key=lambda k:k['x0'])+sorted(besar[4:],key=lambda k:k['x0'])
    milik={k['id']:i for i,k in enumerate(besar)}
    for s in sisa:   # air mata dan keringat yang terpisah ikut kepala terdekat
        x,y=(s['x0']+s['x1'])/2,(s['y0']+s['y1'])/2
        d=[max(k['x0']-x,x-k['x1'],0)+max(k['y0']-y,y-k['y1'],0) for k in besar];i=int(np.argmin(d))
        if d[i]<40:milik[s['id']]=i
    peta=np.full(lb.max()+1,-1);
    for a_,i in milik.items():peta[a_]=i
    L=peta[lb];L[lb==0]=-1;out=[]
    tebal=nd.grey_dilation(L,size=5)
    for i,k in enumerate(besar):
        m=14;y0,y1,x0,x1=max(0,k['y0']-m),min(al.shape[0],k['y1']+m),max(0,k['x0']-m),min(al.shape[1],k['x1']+m)
        s=np.s_[y0:y1,x0:x1];A=al[s]*(tebal[s]==i);out.append((w[s],A))
    return out,(w,al)
def sejajarkan(acu,A0,isi,A1):
    "Cari skala, geser dan arah hadap supaya rambut kepala ini tepat di atas rambut kepala acuan."
    from scipy.optimize import minimize
    def abu(w,al,n):
        g=(w.mean(2)*al+255*(1-al));h=g.shape[0]//n*n,g.shape[1]//n*n
        return nd.gaussian_filter(g[:h[0],:h[1]].reshape(h[0]//n,n,h[1]//n,n).mean((1,3)),.7)
    n=8;R=abu(acu,A0,n);baris=int(R.shape[0]*.58);Rb=255-R[:baris];sat=np.ones_like(Rb);terbaik=[]
    # Coba banyak skala, juga versi cermin; untuk tiap skala letak terbaik dicari sekaligus dengan FFT.
    for balik in (0,1):
        Q2=255-abu(isi[:,::-1] if balik else isi,A1[:,::-1] if balik else A1,n);F=(R.shape[0]+int(Q2.shape[0]*1.2)+8,R.shape[1]+int(Q2.shape[1]*1.2)+8)
        f=lambda z:np.fft.rfft2(z,F);fR=np.conj(f(Rb));fS=np.conj(f(sat));pilih=None
        for s in np.arange(.86,1.20,.02):
            h,wq=int(Q2.shape[0]/s),int(Q2.shape[1]/s);yy,xx=np.mgrid[0:h,0:wq].astype(np.float32)
            V=nd.map_coordinates(Q2,[yy*s,xx*s],order=1,cval=0)
            c=(np.fft.irfft2(f(V*V)*fS-2*f(V)*fR,F)+(Rb*Rb).sum())/Rb.size;i=np.unravel_index(c.argmin(),c.shape)
            dy=i[0]-(F[0] if i[0]>h else 0);dx=i[1]-(F[1] if i[1]>wq else 0)
            if pilih is None or c[i]<pilih[0]:pilih=(c[i],(s,dx*n*s,dy*n*s))
        terbaik.append(pilih)
    hasil=[]
    for balik in (0,1):
        if terbaik[balik][0]>1.6*min(terbaik[0][0],terbaik[1][0]):continue
        I,B=(isi[:,::-1],A1[:,::-1]) if balik else (isi,A1)
        n2=2;R,Q=abu(acu,A0,n2),abu(I,B,n2);baris=int(R.shape[0]*.58);yy,xx=np.mgrid[0:baris:2,0:R.shape[1]:2].astype(np.float32);Rb=R[:baris:2,::2]
        def biaya(p):
            s,tx,ty=p;v=nd.map_coordinates(Q,[(yy*n2*s+ty)/n2,(xx*n2*s+tx)/n2],order=1,cval=255);return float(np.abs(v-Rb).mean())
        t=terbaik[balik][1]
        r=minimize(biaya,t,method='Nelder-Mead',options=dict(initial_simplex=[t,(t[0]+.012,t[1],t[2]),(t[0],t[1]+6,t[2]),(t[0],t[1],t[2]+6)],xatol=.0008,fatol=.002,maxiter=130))
        hasil.append((r.fun,r.x,balik))
    c,x,balik=min(hasil,key=lambda h:h[0]);return x,c,balik
def petakan(w,al,p,H,W):
    s,tx,ty=p;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);k=[yy*s+ty,xx*s+tx];pm=w*al[...,None]
    A=nd.map_coordinates(al,k,order=1,cval=0);c=[nd.map_coordinates(pm[...,i],k,order=1,cval=0) for i in range(3)]
    return np.dstack(c)/np.maximum(A,1e-3)[...,None],A
SEL=['b%d'%i for i in range(1,9)]+['e%d'%i for i in range(1,9)]+['f%d'%i for i in range(1,9)]
def kepala(nama,kulitBadan):
    d=AKAR+'/'+nama+'/gambar-asli/';o=AKAR+'/'+nama+'/potongan/';os.makedirs(o,exist_ok=True)
    acu=None;hasil={};lapor=[];isi={}
    for lembar,h in (('bicara','b'),('emosi1','e'),('emosi2','f')):
        if not os.path.exists(d+lembar+'.jpg'):print(nama,'tanpa',lembar);continue
        sel,(w,al)=sel_kepala(d+lembar+'.jpg');k=warna_kulit(w,al);g=np.clip(kulitBadan/k,.8,1.25) if k is not None else np.ones(3)
        lapor.append(f'{lembar} kulit {None if k is None else k.round().astype(int).tolist()} gain {g.round(3).tolist()}')
        for i,(W,A) in enumerate(sel):
            W=np.clip(W*g,0,255)
            if acu is None:
                tepi=np.pad(A,((30,30),(40,40)));W0=np.pad(W,((30,30),(40,40),(0,0)));acu=(W0,tepi);isi['b1']=acu;continue
            p,c,balik=sejajarkan(acu[0],acu[1],W,A)
            if balik:W,A=W[:,::-1],A[:,::-1]
            isi[h+str(i+1)]=petakan(W,A,p,*acu[1].shape);lapor.append(f'{h}{i+1} skala {p[0]:.3f} beda {c:.1f}{" cermin" if balik else ""}')
    H,W=acu[1].shape
    beda=lambda a,b:np.abs(isi[a][0]*isi[a][1][...,None]-isi[b][0]*isi[b][1][...,None]).max(2)
    dm=np.max([beda('b1',q) for q in('b2','b3','b4')],0);de=beda('b1','b6')
    tengah=np.s_[int(H*.3):int(H*.9)]
    def pusat(x):
        y=nd.uniform_filter1d((x[tengah]>60).sum(1).astype(float),25);return int(y.argmax()+int(H*.3))
    ym=pusat(dm);ye=pusat(np.where(np.arange(H)[:,None]<ym-20,de,0));bagi=int(ye*.42+ym*.58)
    dm=np.max([beda('b1',q) for q in('b2','b3','b4','b5')],0)
    def topeng(x,atas,bawah,lebar,bulu):
        m=x>42;m[:atas]=0;m[bawah:]=0;m=nd.binary_opening(m,iterations=1);lb,n=nd.label(nd.binary_dilation(m,iterations=9))
        if n==0:return m.astype(np.float32),None
        u=np.bincount(lb[m],minlength=n+1);u[0]=0;m&=np.isin(lb,np.flatnonzero(u>.12*u.max()))
        y,xx=np.where(m);kotak=[int(xx.min()),int(y.min()),int(xx.max()),int(y.max())]
        return np.clip(halus(nd.binary_dilation(nd.binary_closing(m,iterations=14),iterations=lebar),bulu)*1.25-.12,0,1),kotak
    mm,km=topeng(dm,bagi,H-10,13,5);me,ke=topeng(de,int(ye-H*.12),bagi,11,5)
    for n,(w,al) in isi.items():simpan(o+'kepala-'+n+'.png',w,al,1,.35)
    Image.fromarray((mm*255).astype(np.uint8)).save(o+'topeng-mulut.png');Image.fromarray((me*255).astype(np.uint8)).save(o+'topeng-mata.png')
    json.dump(dict(ukuran=[W,H],mulut=km,mata=ke,bagi=bagi),open(o+'kepala.json','w'))
    print(nama,'\n '.join(lapor),'mulut',km,'mata',ke,flush=True)
def badan_kulit(nama):
    w,al=kunci(baca(AKAR+'/'+nama+'/gambar-asli/bagian.jpg'));H,W=al.shape
    return warna_kulit(w,al,np.s_[:int(H*.62),int(W*.38):])
if __name__=='__main__':
    for n in sys.argv[1:]:
        k=badan_kulit(n);print(n,'kulit badan',k.round().astype(int).tolist(),flush=True);kepala(n,k)
