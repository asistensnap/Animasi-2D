# Menyiapkan gambar bagian tubuh dan data sendi untuk rangka gerak. Hasil: potongan/rangka/ dan rangka.json
import sys,os,json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from data_rangka import RANGKA
from data_kepala import WAJAH
from data_hapus import HAPUS
FILM=__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..')).replace('\\','/')  # folder Film, di mana pun proyek ini disimpan
AKAR=FILM+'/tokoh-anime'
def tengah(a,y):
    "Titik tengah siluet pada baris y."
    o=[]
    for r in range(int(y)-3,int(y)+4):
        c=np.flatnonzero(a[r]>128)
        if len(c):o.append((c[0]+c[-1])/2)
    return float(np.mean(o))
def bulatkan(im,sx,sy,al,dalam):
    "Pangkal lengan di sisi dalam dibulatkan dan dilembutkan supaya bahu tidak menonjol saat lengan bergerak."
    a=np.asarray(im).copy();yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]].astype(float);c=np.flatnonzero(al[int(sy)]>128);R=(c[-1]-c[0])/2
    b=(xx-sx)*dalam;t=yy-sy;j=np.where(t<0,np.hypot(b,t),np.maximum(b-t*.25,0));f=1-np.clip((j-R*.80)/(R*.20),0,1);f=np.where((b>0),f,1)
    pinggir=np.clip((-b)/(R*.35),0,1);f=np.where((b<=0),1,f)
    a[...,3]=(a[...,3]*f).astype(np.uint8);return Image.fromarray(a)
def siapkan(kunci):
    # 'Joko:kurir' = tokoh Joko dengan gambar dari potongan/kurir, hasilnya di potongan/rangka-kurir.
    n,_,baju=kunci.partition(':');d=RANGKA[kunci];pk=f'{AKAR}/{n}/potongan/';p=pk+(baju+'/' if baju else '');o=pk+('rangka-'+baju if baju else 'rangka')+'/';hapus=kunci;os.makedirs(o,exist_ok=True);bal=d.get('balik',False);s=d['s'];W=json.load(open(pk+'cocok.json'))
    fw=W['lebar'];F=(lambda x:fw-x) if bal else (lambda x:x);putar=lambda im:im.transpose(Image.FLIP_LEFT_RIGHT) if bal else im
    kotak=lambda pos,im,sk:[F(pos[0]+im.width*sk) if bal else pos[0],pos[1]]
    # Badan
    im=Image.open(p+'badan.png');sb=d.get('skalaBadan',s)
    if hapus in HAPUS:
        m=Image.new('L',im.size,255);g=ImageDraw.Draw(m)
        for poli in HAPUS[hapus]['buang']:g.polygon(poli,fill=0)
        m=m.filter(ImageFilter.GaussianBlur(.8));a=np.asarray(im).copy();a[...,3]=(a[...,3]*(np.asarray(m)/255)).astype(np.uint8);im=Image.fromarray(a)
        g=ImageDraw.Draw(im)
        for poli,w in HAPUS[hapus].get('isi',[]):
            t=Image.new('L',im.size,0);ImageDraw.Draw(t).polygon(poli,fill=255);t=t.filter(ImageFilter.GaussianBlur(1.2));u=np.asarray(im).copy().astype(float);f=(np.asarray(t)/255)[...,None];u[...,:3]=u[...,:3]*(1-f)+np.array(w)*f;im=Image.fromarray(u.astype(np.uint8));g=ImageDraw.Draw(im)
        for garis in HAPUS[hapus].get('garis',[]):g.line(garis,fill=(28,24,24,255),width=3,joint='curve')
    putar(im).save(o+'badan.png');J=dict(nama=n,cm=d['cm'],tinggi=W['tinggi'],lebar=fw,badan=dict(pos=kotak(d['badan'],im,sb),s=sb))
    if d.get('bahuDepan'):
        # Tepi rompi yang harus menimpa pangkal lengan dekat, misalnya rompi Sutradara.
        m=Image.new('L',im.size,0);ImageDraw.Draw(m).polygon(d['bahuDepan'],fill=255);m=m.filter(ImageFilter.GaussianBlur(1.2));a=np.asarray(im).copy();a[...,3]=(a[...,3]*(np.asarray(m)/255)).astype(np.uint8);putar(Image.fromarray(a)).save(o+'bahu.png')
    # Lengan: empat gambar tangan disejajarkan ke gambar lengan santai
    sl=d.get('skalaLengan',s);V={v:Image.open(p+'lengan-'+v+'.png') for v in('lemas','buka','kepal','tunjuk')};A={v:np.asarray(i)[...,3] for v,i in V.items()}
    tepi=lambda a:np.array([np.flatnonzero(a[y]>128)[[0,-1]] for y in range(40,int(d['L'][1])-20,4)]).astype(float)
    t0=tepi(A['lemas']);G={v:np.median((tepi(A[v])-t0)) for v in V};kiri=int(max(0,max(G.values())));kw=int(max(V[v].width+kiri-G[v] for v in V))+2;kh=max(i.height for i in V.values())
    for v,i in V.items():
        c=Image.new('RGBA',(kw,kh));c.paste(i,(int(round(kiri-G[v])),0));c=bulatkan(c,tengah(A['lemas'],d['L'][0])+kiri,d['L'][0],A['lemas'],-1 if bal else 1);putar(c).save(o+'lengan-'+v+'.png')
    fx=(lambda x:kw-x) if bal else (lambda x:x)
    T=[[fx(tengah(A['lemas'],y)+kiri),y] for y in d['L']]
    bahu=[F(d['lengan'][0]+tengah(A['lemas'],d['L'][0])*sl),d['lengan'][1]+d['L'][0]*sl]
    J['lengan']=dict(s=sl,titik=T,dekat=bahu,jauh=[F(d['jauh'][0]),d['jauh'][1]],h=kh)
    # Kaki
    k=Image.open(p+d['kaki']+'.png');a=np.asarray(k)[...,3];sk=d.get('skalaKaki',s);putar(k).save(o+'kaki.png');gx=(lambda x:k.width-x) if bal else (lambda x:x)
    J['kaki']=dict(s=sk,titik=[[gx(tengah(a,y)),y] for y in d['K'][:3]],telapak=d['K'][3],h=k.height,dekatP=[F(d['dekatP'][0]),d['dekatP'][1]],jauhP=[F(d['jauhP'][0]),d['jauhP'][1]],dekatT=[F(d['dekatT'][0]),d['dekatT'][1]],jauhT=[F(d['jauhT'][0]),d['jauhT'][1]])
    # Panggul atau rok. Tepi bawah panggul dipudarkan supaya menyatu dengan paha.
    b=Image.open(p+'bawah.png');sw=d.get('skalaBawah',s)
    if not d.get('rok'):
        a=np.asarray(b).copy();y1=d['selangkang']+16;xx=np.abs(np.linspace(-1,1,b.width))[None,:]**2.2;lb=52-40*np.clip(xx*1.6,0,1);f=1-np.clip((np.arange(b.height)[:,None]+xx*70-(y1-lb))/lb,0,1);a[...,3]=(a[...,3]*f).astype(np.uint8);b=Image.fromarray(a)
    putar(b).save(o+'bawah.png');J['bawah']=dict(pos=kotak(d['bawah'],b,sw),s=sw,rok=d.get('rok',False),h=b.height,w=b.width)
    # Kepala
    c,hs,hx,hy=W['letak']['kepala'];q=WAJAH[n];K=json.load(open(pk+'kepala.json'))['ukuran'];hs,hx,hy=d.get('kepala',(hs,hx,hy))
    bx=(lambda x:K[0]-x) if bal else (lambda x:x);r=lambda v:[min(bx(v[0]),bx(v[2])),v[1],max(bx(v[0]),bx(v[2])),v[3]]
    J['kepala']=dict(s=hs,pos=[F(hx+K[0]*hs) if bal else hx,hy],ukuran=K,balik=bal,poros=[bx(q['poros'][0]),q['poros'][1]],dagu=[bx(q['dagu'][0]),q['dagu'][1]],mulut=[bx(q['mulut'][0]),*q['mulut'][1:]],mata=r(q['mata']),leher=[*sorted([bx(q['leher'][0]),bx(q['leher'][1])]),*q['leher'][2:]])
    J['pinggang']=[F(d['pinggang'][0]),d['pinggang'][1]];J['lehery']=d['lehery'];J['rambutDepan']=d.get('rambutDepan',False);J['kepala']['leherKulit']=q.get('leherKulit',False)
    tl=topeng_leher(d,W,J,Image.open(o+'badan.png'),n,pk)
    if tl is not None:tl.save(o+'leher.png')
    json.dump(J,open(o+'rangka.json','w'),indent=1);return kunci
def topeng_leher(d,W,J,badan,n,pk):
    from scipy import ndimage as nd
    K=J['kepala'];B=J['badan'];w,h=K['ukuran'];x0,x1,y0,y1=[int(v) for v in K['leher']];b=np.asarray(badan).astype(np.float32);uu=np.arange(w);M=np.ones((h,w),np.float32);M[y1:,x0:x1+1]=0
    bx=np.clip(((K['pos'][0]+uu*K['s']-B['pos'][0])/B['s']).round().astype(int),0,b.shape[1]-1);wy=np.arange(h);by=np.clip(((K['pos'][1]+wy*K['s']-B['pos'][1])/B['s']).round().astype(int),-1,b.shape[0]-1)
    kulit=lambda c:c[0]>120 and 14<c[0]-c[1]<110 and c[1]-c[2]>5 and c[1]>75
    tepi=np.full(w,np.nan);jenis=np.zeros(w)
    for u in range(max(0,x0),min(w,x1+1)):
        a=np.where(by>=0,b[np.maximum(by,0),bx[u],3],0)
        r=np.flatnonzero((a>128)&(wy>y0-150))
        if len(r)==0:continue
        e=r[0]
        # Di dalam bukaan kerah, leher berada di depan kerah belakang, jadi batasnya mulai dari kulit dada.
        z=[v for v in r if v<e+190 and kulit(b[max(by[v],0),bx[u],:3])]
        if len(z)>12 and z[0]>e+8:e=z[0]
        c=b[np.clip(by[min(h-1,e+16):min(h,e+46)],0,None),bx[u],:3];t=np.median(c,0) if len(c) else np.zeros(3);tepi[u]=e;jenis[u]=1. if kulit(t) else 0.
    ok=~np.isnan(tepi)
    if ok.sum()<10:return None
    tepi=np.interp(uu,uu[ok],tepi[ok]);tepi=nd.gaussian_filter1d(tepi,3);jenis=nd.gaussian_filter1d(nd.median_filter(jenis,41,mode='nearest'),4)
    for u in range(max(0,x0),min(w,x1+1)):
        a=max(tepi[u]+4,y0-12);q=lambda a,z:1-np.clip((wy-a)/(z-a),0,1);k=q(a,max(a+30,min(y1+10,a+60)));t=max(tepi[u]-1,y0-30);v=q(t,t+6);M[:,u]=k*jenis[u]+v*(1-jenis[u])
    return Image.fromarray((np.clip(M,0,1)*255).astype(np.uint8))
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(3) as P:print(P.map(siapkan,sys.argv[1:] or list(RANGKA)))
