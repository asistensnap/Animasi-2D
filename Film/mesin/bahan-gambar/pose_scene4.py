# Pose dan benda untuk scene 4. Lengan, tangan dan benda yang dipegang selalu satu gambar dengan badannya.
#   python pose_scene4.py [periksa.jpg]      Hasil: potongan/<rangka>/pose-<nama>.png (+ -depan, -leher, -hapus), pose.json, bahan/properti/*.png
# Yang ditulis hanya pose dan wajah BARU. Pose dan kepala scene 1 sampai 3 tidak disentuh.
import json,os,sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
import pose_scene3 as P3,leher_menyatu as LM
from potong import AKAR,baca,kunci,komponen
from badan_utuh import potongan
P3.C=[];PROP=AKAR+'/../bahan/properti/'
def poligon(ukuran,P,s=.7):
    w,h=ukuran;m=Image.new('L',(w*4,h*4));ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in P],fill=255);return nd.gaussian_filter(np.asarray(m.resize((w,h),Image.BOX),np.float32)/255,s)
def simpan(p,w,al):Image.fromarray(np.dstack([w,al*255]).clip(0,255).round().astype(np.uint8)).save(p,compress_level=3);print(os.path.basename(p),al.shape[::-1],flush=True)
def pasang(n,rk,nama,w,al,s,tx,ty,depan=None):
    if rk=='rangka':P3.pasang(n,nama,w,al,s,tx,ty,depan);return
    d=f'{AKAR}/{n}/potongan/{rk}/';B=json.load(open(d+'rangka.json',encoding='utf8'))['badan'];J=json.load(open(d+'pose.json',encoding='utf8'));sol=np.where((al>.5).any(1))[0][-1];x=np.where((al[int(sol-.10*al.shape[0]):sol+1]>.5).any(0))[0]
    J[nama]=dict(s=round(s/B['s'],4),dx=round((tx-B['pos'][0])/B['s'],1),dy=round((ty-B['pos'][1])/B['s'],1),w=al.shape[1],h=al.shape[0],utuh=True,tapak=[float((x[0]+x[-1])/2),float(sol)])
    simpan(d+f'pose-{nama}.png',w,al);json.dump(J,open(d+'pose.json','w',encoding='utf8'),ensure_ascii=False,indent=1);P3.C.append((n,nama,w,al,s,tx,ty))
def leher(n,nama,contoh,**ubah): # sambungan leher pose baru memakai garis pose lama yang badannya sama
    q=LM.T[n];c=next(v for k,v in q['pose'].items() if contoh in k.split());LM.pose(n,{**q,'pose':{nama:{**c,**ubah}}});print('leher',n,nama,flush=True)
# --- Adit dan Nara: menghadap kanan. Pose -cermin dipakai untuk arah:-1, supaya saku dan bunganya tetap di sisi yang sama.
def adit():
    for nama,(w,al),s in zip(['set-santai','set-ulur','set-bunga'],potongan('adit-set',3),[1.005]*3):pasang('Raka','rangka',nama,w,al,s,20,235)
    leher('Raka','set-santai set-ulur set-bunga','naskah')
def nara():
    import bunga_nara as BN # menulis ulang pose bunga scene 3 dengan isi yang sama
    J=json.load(open(BN.D+'pose.json',encoding='utf8'));B=json.load(open(BN.D+'rangka.json',encoding='utf8'))['badan'];N=J['naskah'];titik=lambda x,y:(B['pos'][0]+(N['dx']+x*N['s'])*B['s'],B['pos'][1]+(N['dy']+y*N['s'])*B['s'])
    s,tx,ty=1.005,20,235
    for nama,(w,al) in zip(['set-santai','set-ulur','set-dada'],potongan('nara-set',3)):
        a=np.dstack([w,al*255]).astype(np.float64)
        for akhir,(px,py) in (('',(244,163)),('-cermin',(152,170))):
            if nama=='set-dada':px,py=((258,116) if not akhir else (138,122))
            x,y=titik(px,py);b=BN.tempel(a,round((x-tx)/s),round((y-ty)/s));pasang('Nara','rangka',nama+akhir,b[...,:3],b[...,3]/255,s,tx,ty)
        leher('Nara',f'{nama} {nama}-cermin','naskah')
def samsul():
    K=potongan('samsul-pisang-utuh',3)
    w,al=K[0];pasang('Samsul','rangka','pisang',w,al,1.0,22,220)
    w,al=K[2];pasang('Samsul','rangka','set-perut',w[:,::-1],al[:,::-1],1.0,12,222)
    w,al=K[1];r,g,b=w[...,0],w[...,1],w[...,2];ungu=np.clip((np.minimum(r,b)-g-60)/90,0,1)*(al>.3);m=nd.binary_closing(ungu>.5,iterations=2)
    k0=nd.binary_opening((r>215)&(g>172)&(b<150)&(r-b>90)&(al>.9),iterations=2);l,k=nd.label(k0);k0=l==1+int(np.argmax(nd.sum(k0,l,range(1,k+1))));pisang=nd.binary_dilation(k0,iterations=8) # pisang beserta garis tepinya tidak ikut terhapus
    lepas_muka(w,al,m,ungu,k0,pisang,'pisang-gigit',95)
def lepas_muka(w,al,m,ungu,k0,pisang,nama,turun,asli=False): # kepala pengganti magenta dibuang; pisang (k0 = isinya) selalu di depan muka
    w0=w.copy()
    r,g,b=w[...,0],w[...,1],w[...,2]
    tepi=nd.binary_dilation(m,iterations=8);gelap=(w.max(2)<115)|(ungu>.05);l,k=nd.label(tepi&(gelap|m)&~(pisang&~m));buang=np.isin(l,np.unique(l[m])[1:] if 0 in l[m] else np.unique(l[m]))
    al=al*(1-nd.gaussian_filter(nd.binary_dilation(buang,iterations=1).astype(np.float32),.6)*(1-(pisang&~m)));w=np.where((ungu>.03)[...,None],np.minimum(w,w[...,1:2]*1.05+6),w)
    o=np.minimum(w[...,0],w[...,2])-w[...,1];w=np.where(((o>4)&nd.binary_dilation(m,iterations=12))[...,None],w[...,1:2],w)
    bersih=nd.binary_dilation(buang,iterations=3)&~pisang&(al<.6)&(np.arange(al.shape[0])[:,None]<320);al=np.where(bersih,0,al) # garis tipis bekas kepala pengganti
    Y=np.where(m)[0].max();bawah=nd.binary_dilation(m,iterations=9)&(np.arange(al.shape[0])[:,None]>Y-96)&(np.arange(al.shape[1])[None]<np.where(k0)[1].min()+6)&(al<.99)&~pisang;kul=(r>170)&(r-b>45)&(r-b<130)&(al>.99)&(np.abs(np.arange(al.shape[0])[:,None]-Y-14)<8)&(np.abs(np.arange(al.shape[1])[None]-np.where(m)[1].mean())<70)
    warna=np.median(w[kul],0);print('kulit leher',warna,kul.sum());w=np.where(bawah[...,None],warna,w);al=np.where(bawah,1,al) # leher di belakang dagu diteruskan supaya tidak berlubang
    if asli: # garis tepi asli pisang dipakai: warna magenta di pinggirnya dijadikan tembus pandang
        zona=nd.binary_dilation(k0,iterations=9)&~k0&nd.binary_dilation(m,iterations=4);u=np.clip((np.minimum(w0[...,0],w0[...,2])-w0[...,1])/235,0,1);c=((w0-u[...,None]*np.array([255,0,255]))/np.maximum(1-u[...,None],.12)).clip(0,255);abu=np.minimum(c,c.min(2,keepdims=True)+14)
        w=np.where(zona[...,None],abu,w);al=np.where(zona,1-u,al)
    else:
        halus=nd.gaussian_filter(k0.astype(np.float32),3.2);inti=halus>.46;pita=nd.binary_dilation(inti,iterations=6)&~nd.binary_dilation(inti,iterations=1)&nd.binary_dilation(m,iterations=11) # garis tepi ujung pisang dilukis ulang supaya mulus
        g=nd.gaussian_filter(pita.astype(np.float32),.8)[...,None];buka=nd.binary_dilation(m,iterations=11)&nd.binary_dilation(pisang,iterations=3)&~nd.binary_dilation(inti,iterations=6);al=np.where(buka&(np.arange(al.shape[1])[None]>np.where(k0)[1].min()-14),0,al);w=w*(1-g)+np.array([24,17,13])*g;al=np.maximum(al,g[...,0])
    H,W=al.shape;y,x=np.where(pisang&(al>.5));x0,y0=x.min(),y.min();print('pisang mulai',x0,y0,x.max(),y.max())
    depan=al*np.clip(nd.gaussian_filter((pisang|((np.arange(H)[:,None]>y0+turun)&(np.arange(W)[None]>x0-10))).astype(np.float32),.6),0,1) # pisang selalu di depan muka, begitu juga tangannya
    pasang('Samsul','rangka',nama,w,al,.99,20,26,depan)
def kupas(): # pisang yang sudah dikupas: pisang-kupas (sudah digigit, dipegang) dan pisang-kupas-gigit (di mulut). Tutup muka magenta dibuang dengan warna, daging pisang tetap.
    K=potongan('samsul-pisang-kupas',3)
    for i,(w,al) in enumerate(K): # sisa warna ungu tipis di garis luar dijadikan abu-abu gelap
        luar=nd.binary_dilation(al<.5,iterations=3)&(np.minimum(w[...,0],w[...,2])-w[...,1]<60);K[i]=(np.where(luar[...,None],np.minimum(w,w[...,1:2]+4),w),al)
    w,al=K[0];pasang('Samsul','rangka','pisang-kupas',w,al,1.0,22,220)
    w,al=K[1];r,g,b=w[...,0],w[...,1],w[...,2];H,W=al.shape;yy,xx=np.mgrid[0:H,0:W]
    ungu=np.clip((np.minimum(r,b)-g-60)/90,0,1)*(al>.3);m=nd.binary_closing(ungu>.5,iterations=2);l,k=nd.label(m);m=l==1+int(np.argmax(nd.sum(m,l,range(1,k+1))));ys,xs=np.where(m)
    from PIL import ImageDraw
    P=Image.new('L',(W*2,H*2));ImageDraw.Draw(P).polygon([((174+x/3.018)*2,(13+y/3.018)*2) for x,y in [(530,615),(545,588),(575,575),(615,580),(655,598),(700,632),(740,685),(785,760),(735,835),(660,835),(645,770),(610,725),(560,665)]],fill=255);P=np.asarray(P.resize((W,H)))>127
    k0=P&(r>205)&(g>185)&(b>95)&(b<225)&(r-b>18)&(al>.9)&(ungu<.05);k0=nd.binary_fill_holes(nd.binary_closing(k0,iterations=2))&P;k0=nd.binary_opening(k0,iterations=2);l,k=nd.label(k0);k0=l==1+int(np.argmax(nd.sum(k0,l,range(1,k+1))));pisang=nd.binary_dilation(k0,iterations=5)
    lepas_muka(w,al,m,ungu,k0,pisang,'pisang-kupas-gigit',76,True)
def lahap(): # Samsul membuka mulut lebar lalu menggigit pisang: kepala, tangan dan pisang satu gambar utuh. Letaknya tidak dipotong supaya kakinya tetap di titik yang sama (lihat lahapSamsul di menit-4.mjs).
    for i,n in enumerate(['buka','gigit']): # gambar gigitan dari lembar kedua: ujung pisangnya sudah di dalam mulut
        a=baca(AKAR+f"/_lembar-bersama/samsul-lahap{['','-2'][i]}.jpg");w,al=kunci(a);W=al.shape[1]//2
        q,p=w[:,i*W:(i+1)*W],al[:,i*W:(i+1)*W];l,k=nd.label(p>.4);m=l==1+int(np.argmax(nd.sum(np.ones_like(l),l,range(1,k+1))));isi=nd.binary_fill_holes(m);p=p*nd.binary_dilation(m,iterations=2);dalam=nd.binary_erosion(np.pad(isi,((0,6),(0,0)),mode='edge'),iterations=3)[:-6]
        asli=a[:,i*W:(i+1)*W];hijau=asli[...,1]-np.maximum(asli[...,0],asli[...,2]);q=np.where((dalam&(hijau<60))[...,None],asli,q);kaca=dalam&((hijau>4)|(np.minimum(asli[...,0],asli[...,2])-asli[...,1]>4));q=np.where(kaca[...,None],q.mean(2,keepdims=True),q);p=np.where(dalam,1,p);simpan(PROP+f'samsul-lahap-{n}.png',q,p)
def ngintip(): # Bu Yati memegang sapu lidi, setengah badan, untuk mengintip dari balik pot: mata lurus dan mata melirik. Badan keduanya satu gambar, hanya daerah matanya yang ditukar.
    a=baca(AKAR+'/_lembar-bersama/yati-ngintip-sapu.jpg');w,al=kunci(a);k=al.shape[1]/1920;L=int(680*k);x0=int(250*k);d=int(round(824*k))
    l,n=nd.label(al[:,x0:x0+L]>.4);m=nd.binary_dilation(l==1+int(np.argmax(nd.sum(np.ones_like(l),l,range(1,n+1)))),iterations=2);p=al[:,x0:x0+L]*m;q=w[:,x0:x0+L].copy()
    S=q[:int(560*k),int(452*k):];p[:int(560*k),int(452*k):]*=np.clip(1-(S[...,1]-S[...,0])/40,0,1);S[...,1]=np.minimum(S[...,1],S[...,0]*.80+4) # sisa hijau di sela lidi
    y0,y1,xa,xb=[int(v*k) for v in (335,412,215,390)];best=min(((float(np.abs(w[y0-int(60*k):y0,x0+d+dx+xa:x0+d+dx+xb]-np.roll(q,-dy,0)[y0-int(60*k):y0,xa:xb]).mean()),dx,dy) for dx in range(-6,7) for dy in range(-6,7)));print('geser mata',best)
    _,dx,dy=best;r=np.roll(w,dy,0)[:,x0+d+dx:x0+d+dx+L];t=np.zeros(p.shape);t[y0:y1,xa:xb]=1;t=nd.gaussian_filter(t,3*k)[...,None]
    simpan(PROP+'yati-ngintip-lurus.png',q,p);simpan(PROP+'yati-ngintip-lirik.png',q*(1-t)+r*t,p)
    P=Image.open(PROP+'pot-berderet.png');m=Image.new('L',P.size,255);ImageDraw.Draw(m).polygon([(1424,370),(1522,370),(1522,447),(1463,447),(1462,456),(1454,456),(1454,444),(1444,434),(1424,426)],fill=0) # satu ranting yang menutupi mata dilepas
    a=np.array(P).astype(np.float32);a[...,3]*=nd.gaussian_filter(np.array(m)/255.,.8);Image.fromarray(a.round().astype(np.uint8)).save(PROP+'pot-berderet-celah.png',compress_level=3)
def joko():
    K=potongan('joko-berdiri',2);w,al=K[0];pasang('Joko','rangka-kurir-helm','set-paket',w,al,.97,-10,233);w,al=K[1];pasang('Joko','rangka-kurir-helm','set-pena',w[:,::-1],al[:,::-1],.97,-10,233)
def alin():
    for nama,(w,al) in zip(['set-hp','set-hp-cemong'],potongan('alin-hp',2)):pasang('Alin','rangka',nama,w,al,1.02,-36,85)
    leher('Alin','set-hp set-hp-cemong','duduk-tas')
def cemong(): # wajah Alin yang kena asap: warnanya dari lembar cemong, potongannya persis kepala menyatu yang sudah disetujui
    G=np.asarray(Image.open(AKAR+'/_lembar-bersama/alin-cemong.jpg').convert('RGB').resize((2720,1530),Image.LANCZOS)).astype(np.float32);d=AKAR+'/Alin/potongan/menyatu/'
    for i,n in enumerate(['b2','s3','e7','b1']):
        if n=='e7':continue
        a=np.asarray(Image.open(d+f'kepala-{n}.png').convert('RGBA')).astype(np.float32);u=np.asarray(Image.open(AKAR+f'/Alin/potongan/kepala-{n}.png').convert('RGBA')).astype(np.float32);X,Y=14+i*680,383;h,w=a.shape[:2];ref=u[...,:3].mean(2)*u[...,3]/255;best=(1e9,)
        for dx in range(-14,15):
            for dy in range(-14,15):
                q=G[Y+dy:Y+dy+h:3,X+dx:X+dx+w:3];k=u[::3,::3,3]>250;e=np.abs(q.mean(2)-ref[::3,::3])[k];e=np.minimum(e,60).mean()
                if e<best[0]:best=(e,dx,dy)
        e,dx,dy=best;q=G[Y+dy:Y+dy+h,X+dx:X+dx+w].copy();m=np.maximum(q[...,0],q[...,2]);hijau=q[...,1]>m+10;q=np.where(hijau[...,None],a[...,:3],q);tepi=nd.binary_erosion(a[...,3]>250,iterations=4)[...,None] # pinggiran rambut memakai gambar lama supaya tidak ada sisa hijau
        o=np.dstack([np.where(tepi,q,a[...,:3]),a[...,3]]);Image.fromarray(o.clip(0,255).round().astype(np.uint8)).save(d+f'kepala-c{n}.png');print('cemong',n,'geser',dx,dy,'beda %.1f'%e)
TINGGI=float(os.environ.get('TINGGI',182)) # letak ujung leher badan Sutradara di bawah kepala; makin besar, makin panjang lehernya
def sutradara(): # Sutradara menulis: badan lurus ke depan, papan jepit lurus di tengah, kedua siku sama tinggi. Lapisan depan (lengan bawah, tangan, pulpen, papan) digambar di atas meja.
    s=.505
    for nama,(w,al) in zip(['tulis-lurus','tulis-lurus-penuh'],potongan('sutradara-tulis-lurus',2)):
        H,W=al.shape;hitam=(w.max(2)<70)&(al>.8);y0=int(np.where((al>.5).any(1))[0][0]);b=al[y0+60]>.5;x=np.where(b)[0];leherX=(x[0]+x[-1])/2
        # garis bawah badan = garis hitam mendatar terpanjang; di bawahnya hanya lengan, tangan, pulpen dan papan
        baris=[(int((hitam[y,W//2-150:W//2+150]).sum()),y) for y in range(int(H*.6),int(H*.8))];Y=max(baris)[1];print(nama,'leher',leherX,'garis bawah badan',Y,'tinggi',H)
        depan=al*np.clip((np.arange(H)[:,None]-(Y+4))/2,0,1)
        w,al,depan=w[:,::-1],al[:,::-1],depan[:,::-1];X=W-1-leherX # disimpan terbalik karena Sutradara selalu digambar arah:-1; di layar pulpennya di tangan kanannya
        P3.pasang('Sutradara',nama,w,al,s,247-X*s,TINGGI-y0*s,depan)
        d=AKAR+'/Sutradara/potongan/rangka/pose.json';J=json.load(open(d,encoding='utf8'));J[nama]['meja']=round(Y-3.);J[nama].pop('utuh');json.dump(J,open(d,'w',encoding='utf8'),ensure_ascii=False,indent=1)
    leher('Sutradara','tulis-lurus tulis-lurus-penuh','dengar',rata=True,L=[(191,600),(191,520),(193,430)],R=[(433,600),(433,545),(430,450)])
def kru(): # pose berdiri yang dulu belum punya sambungan leher
    leher('Joni','berdiri','duduk-kartu',potong=[(150.1, 611.9), (200.1, 614.4), (250.1, 626.5), (289.6, 637.5), (321.9, 645.6)],R=[(308.8, 672.8), (309.8, 648.6), (309.0, 624.4), (307.0, 559.9), (305.7, 469.2)]);leher('MpokOneng','berdiri','duduk-izin');leher('PakDarmo','berdiri','duduk-permisi')
def benda():
    for n,(w,al) in zip(['klaper-buka','klaper-tutup'],potongan('klaper-tangan',2)):simpan(PROP+n+'.png',w,al)
    w,al=potongan('vespa-joni-samsul',1)[0];simpan(PROP+'vespa-dorong.png',w,al)
    a=baca(AKAR+'/_lembar-bersama/yati-pot-tanaman.jpg')[...,[0,2,1]];w,al=kunci(a);w=w[...,[0,2,1]];W=al.shape[1]//2 # latar biru
    simpan(PROP+'tanaman-yati.png',w[:,:W],al[:,:W])
    # Bersin: daun yang terbang dipisah satu-satu supaya bisa beterbangan. Letaknya disimpan di daun-bersin.json (titik gambar tanaman).
    w,al=w[:,W:],al[:,W:];l,k=nd.label(al>.35);u=nd.sum(np.ones_like(l),l,range(1,k+1));utama=int(np.argmax(u))+1;D=[];pokok=al*(nd.binary_dilation(l==utama,iterations=3));no=0
    for i in range(1,k+1):
        if i==utama or u[i-1]<900:continue
        o=nd.find_objects((l==i).astype(int))[0];o=tuple(slice(max(0,q.start-4),q.stop+4) for q in o);g=w[o];hijau=(g[...,1]>g[...,2]+12)&(al[o]>.9)
        if hijau.sum()<300:continue
        no+=1;simpan(PROP+f'daun-{no}.png',g,al[o]*nd.binary_dilation(l[o]==i,iterations=3));D.append([o[1].start,o[0].start,o[1].stop-o[1].start,o[0].stop-o[0].start])
    simpan(PROP+'tanaman-yati-bersin.png',w,pokok);json.dump(D,open(PROP+'daun-bersin.json','w'));print('daun',D)
def warung(): # sisi kiri dan kanan warung dekat masih putih: diisi gang yang sama, dikaburkan
    d=AKAR+'/../latar-anime/';a=Image.open(d+'warung-dekat.jpg').convert('RGB');w,h=a.size;g=Image.open(d+'set-gang.jpg').convert('RGB');A=np.asarray(a).astype(np.float32);putih=A.min(2)>236;l,k=nd.label(putih);tepi=set(np.unique(l[:,:3]))|set(np.unique(l[:,-3:]));tepi.discard(0)
    u=nd.sum(putih,l,range(1,k+1));besar=[i for i in range(1,k+1) if u[i-1]>1200];m=np.isin(l,sorted(tepi|set(besar)));m=nd.gaussian_filter(nd.binary_dilation(m,iterations=3).astype(np.float32),1.2)[...,None]
    s=3.05;bw,bh=w/s,h/s;cx,cy=w/2,(700/1080)*h-(.695-.5)*bh;q=g.crop((round(cx-bw/2),round(cy-bh/2),round(cx+bw/2),round(cy+bh/2))).resize((w,h),Image.LANCZOS)
    from PIL import ImageFilter
    q=np.asarray(q.filter(ImageFilter.GaussianBlur(9))).astype(np.float32);o=A*(1-m)+q*m;Image.fromarray(o.clip(0,255).round().astype(np.uint8)).save(d+'warung-dekat-penuh.jpg',quality=95);print('warung-dekat-penuh')
def tanda(): # tanda silang dipindah ke bawah kaki Adit (x 796) dan Nara (x 1124); lantai bekasnya diisi lantai di sebelahnya
    d=AKAR+'/../latar-anime/';A=np.asarray(Image.open(d+'set-gang.jpg').convert('RGB')).astype(np.float32);B=A.copy();tempel=[]
    for (x0,y0,x1,y1),geser,ke in (((905,1295,1066,1357),190,796),((1627,1295,1786,1357),-190,1124)):
        g=A[y0:y1,x0:x1];gelap=g.max(2)<105;terang=(g[...,0]>212)&(g[...,1]>184)&(g[...,2]>120)&(g[...,0]-g[...,2]>38);m=nd.binary_closing(gelap|terang,iterations=2);m=nd.binary_fill_holes(m);l,k=nd.label(m);u=nd.sum(m,l,range(1,k+1));m=l==int(np.argmax(u))+1
        al=nd.gaussian_filter(m.astype(np.float32),.6);tempel.append((g.copy(),al,ke))
        q=np.zeros(A.shape[:2],np.float32);q[y0:y1,x0:x1]=nd.binary_dilation(np.pad(m,0),iterations=6);q=nd.gaussian_filter(q,3.);q=np.clip(q*1.7,0,1)[...,None];sumber=np.roll(A,-geser,1);beda=nd.gaussian_filter(A,(0,0,0))*0
        tepi=(q[...,0]>.02)&(q[...,0]<.5);beda=(A-sumber)[tepi].mean(0);B=B*(1-q)+(sumber+beda)*q
    for g,al,ke in tempel:
        h,w=al.shape;X=round(ke*1.4-w/2);Y=round(948*1.4-h/2)-11;a=al[...,None];B[Y:Y+h,X:X+w]=B[Y:Y+h,X:X+w]*(1-a)+g*a
    Image.fromarray(B.clip(0,255).round().astype(np.uint8)).save(d+'set-gang-tanda.jpg',quality=95);print('set-gang-tanda')
def gerbang(): # set depan Gang Holiwud: tanda silang dari set lama ditempel di bawah kaki Adit dan Nara, lalu deretan pot yang menjadi tempat Bu Yati bersembunyi
    d=AKAR+'/../latar-anime/';A=np.asarray(Image.open(d+'set-gang.jpg').convert('RGB')).astype(np.float32);B=np.asarray(Image.open(d+'set-gerbang.jpg').convert('RGB')).astype(np.float32).copy()
    for (x0,y0,x1,y1),ke in (((905,1295,1066,1357),796),((1627,1295,1786,1357),1124)):
        g=A[y0:y1,x0:x1];gelap=g.max(2)<105;terang=(g[...,0]>212)&(g[...,1]>184)&(g[...,2]>120)&(g[...,0]-g[...,2]>38);m=nd.binary_closing(gelap|terang,iterations=2);m=nd.binary_fill_holes(m);l,k=nd.label(m);m=l==int(np.argmax(nd.sum(m,l,range(1,k+1))))+1
        a=nd.gaussian_filter(m.astype(np.float32),.6)[...,None];h,w=m.shape;X=round(ke*1.4-w/2);Y=round(948*1.4-h/2)-11;B[Y:Y+h,X:X+w]=B[Y:Y+h,X:X+w]*(1-a)+g*a
    Image.fromarray(B.clip(0,255).round().astype(np.uint8)).save(d+'set-gerbang-tanda.jpg',quality=95);print('set-gerbang-tanda',B.shape)
    a=baca(AKAR+'/_lembar-bersama/pot-berderet.jpg')[...,[0,2,1]];w,al=kunci(a);w=w[...,[0,2,1]];l,k=nd.label(al>.3);u=nd.sum(np.ones_like(l),l,range(1,k+1));m=nd.binary_dilation(l==int(np.argmax(u))+1,iterations=3);simpan(PROP+'pot-berderet.png',w,al*m)
    k,X,Y=.135*1.4,349*1.4,682*1.4;p=Image.open(PROP+'pot-berderet.png').convert('RGBA');p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS);L=Image.fromarray(B.clip(0,255).round().astype(np.uint8)).convert('RGBA') # letak pot sama dengan POT di menit-4.mjs
    from PIL import ImageDraw,ImageFilter
    b=Image.new('L',L.size);ImageDraw.Draw(b).ellipse([392*1.4,853*1.4,672*1.4,872*1.4],fill=120);b=b.filter(ImageFilter.GaussianBlur(7));L.paste(Image.new('RGBA',L.size,(28,20,16,255)),(0,0),b);Image.Image.save(L.convert('RGB'),d+'set-gerbang-kosong.jpg',quality=95);L.alpha_composite(p,(round(X),round(Y)));L.convert('RGB').save(d+'set-gerbang-tanda.jpg',quality=95);print('pot terpasang')
def asap(): # gumpal asap knalpot: banyak bola kecil dilebur menjadi satu gumpal berlekuk, cahaya dari kiri atas, tepi lembut
    N=640;yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
    for no in range(1,6):
        R=np.random.default_rng(40+no);h=np.full((N,N),-1e3,np.float32);bola=[(N/2,N/2,N*.27,0)]
        for i in range(70):
            a=R.uniform(0,2*np.pi);d=N*.30*np.sqrt(R.uniform(.05,1));r=N*R.uniform(.055,.135)*(1.25-.5*d/(N*.30));bola.append((N/2+d*np.cos(a),N/2+d*np.sin(a)*.88,r,np.sqrt(max(0,(N*.31)**2-d*d))*.62))
        for x,y,r,z in bola:
            q=r*r-(xx-x)**2-(yy-y)**2;h=np.maximum(h,np.where(q>0,z+np.sqrt(np.maximum(q,0)),-1e3))
        ada=h>-500;al=nd.gaussian_filter(ada.astype(np.float32),5);al=np.clip((al-.30)/.62,0,1);H=np.where(ada,h,0);w=nd.gaussian_filter(ada.astype(np.float32),4)+1e-3;H=nd.gaussian_filter(H,4)/w
        gy,gx=np.gradient(H);n=np.sqrt(gx*gx+gy*gy+1);c=(gx*.52+gy*.66+.54)/n # terang dari kiri atas
        c=nd.gaussian_filter(c,1.6);c=c+.10*(1-yy/N)-.04;tepi=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1))
        W=[np.array(v,np.float32) for v in ((126,118,111),(160,152,144),(190,183,175),(214,208,201))];k=W[0]+(W[1]-W[0])*tepi(.02,.20,c)[...,None]+(W[2]-W[1])*tepi(.40,.58,c)[...,None]+(W[3]-W[2])*tepi(.80,.93,c)[...,None]
        simpan(PROP+f'asap-{no}.png',k,al)
def helm(): # kepala Joko berhelm tanpa leher (folder menyatu/), supaya lehernya hanya milik badan seperti tokoh lain
    d=AKAR+'/Joko/potongan/';os.makedirs(d+'menyatu',exist_ok=True);D={}
    for n in ['b1','b2','b3','b4','b5','b6','b7','b8','f1']:
        a=np.asarray(Image.open(d+f'helm/kepala-{n}.png').convert('RGBA')).astype(np.float32).copy();w,al=a[...,:3],a[...,3];H,W=al.shape;yy,xx=np.mgrid[0:H,0:W]
        r,g,b=w[...,0],w[...,1],w[...,2];kulit=(al>60)&(r>118)&(r-b>18)&(yy>520);l,k=nd.label(kulit&(yy>526));pilih=set(np.unique(l[600:690,300:430]))-{0};u=nd.sum(np.ones_like(l),l,range(1,k+1));m=np.isin(l,[i for i in pilih if u[i-1]>150])
        m=nd.binary_closing(np.pad(m,20),iterations=8)[20:-20,20:-20]
        garis=np.interp(xx[0],[250,318,345,380,410,435,455,470],[560,524,549,570,584,588,586,578]);gelap=(r<80)&(al>100);kol=[x for x in range(326,462)];ry=[]
        for x in kol: # garis rahang wajah ini sendiri = titik gelap terbawah di dekat garis b1
            y0=int(garis[x]);q=np.where(gelap[y0-24:y0+5,x])[0];ry.append(y0-24+q[-1] if len(q) else np.nan)
        ry=np.array(ry);ok=~np.isnan(ry);ry=nd.median_filter(np.interp(kol,np.array(kol)[ok],ry[ok]),9);garis[326:462]=ry+1.5;garis[318:326]=np.minimum(garis[318:326],garis[326]);m&=yy>garis[None]-1
        rambut=gelap&((xx<292)&(yy<628)|(xx>437));m=nd.binary_dilation(m|((yy>garis[None])&(yy<garis[None]+26)&(xx>322)&(xx<458)),iterations=2)&~rambut&(yy>garis[None]);m|=(yy>632)&(xx>225)&(xx<475)&~rambut
        a[...,3]=al*(1-nd.gaussian_filter(m.astype(np.float32),.7));Image.fromarray(a.clip(0,255).round().astype(np.uint8)).save(d+f'menyatu/kepala-{n}.png');D[n]=[435,582]
    json.dump(D,open(d+'menyatu/dagu.json','w'));print('helm',list(D))
if __name__=='__main__':
    A=[a for a in sys.argv[1:] if not a.endswith('.jpg')] or ['adit','nara','samsul','joko','alin','cemong','sutradara','kru','benda','warung','tanda','asap','helm','kupas','gerbang','lahap','ngintip']
    for a in A:globals()[a]()
