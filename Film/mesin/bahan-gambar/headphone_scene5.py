# Scene 5: tangan Sutradara menaruh headphone di meja, membuka jarinya, lalu pergi. Disusun dari gambar bersih, bukan dari video, supaya tidak berbayang.
# Semua potongan dibuat dari latar-anime/headphone-meja-3.jpg (2720x1530) dan letaknya sama persis dengan gambar itu:
#   headphone-meja-kosong.jpg = meja, headphone-saja-hijau.jpg = headphone, headphone-tangan-hijau.jpg = tangan dengan jari lengkap.
# Urutan lapisan: meja, bayangan, tangan (jari di belakang bantalan), kabel, headphone, jempol (di depan bantalan).
#   python headphone_scene5.py [nomor bingkai ...]   tanpa nomor: buat semua ke Film/bahan/gerak/headphone. Dengan nomor: simpan uji-headphone-NNN.jpg di folder kerja
import os,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
SINI=os.path.dirname(os.path.abspath(__file__));FILM=os.path.abspath(os.path.join(SINI,'..','..'))+'/';N,W,H=222,2720,1530
SENTUH,BUKA,PERGI,LAMA_PERGI=1.0,1.16,1.40,1.65 # detik: menyentuh meja, jari mulai membuka, tangan mulai pergi, lama perginya
AWAL,JAUH=(250,-330),(1560,-880) # letak awal di udara dan arah tangan pergi (searah lengan), dalam titik gambar asli
PERGELANGAN=(1790,850)
JEMPOL=[(1373, 870), (1377, 855), (1387, 845), (1404, 834), (1421, 827), (1438, 819), (1455, 810), (1471, 803), (1494, 798), (1522, 792), (1544, 782), (1567, 766), (1592, 754), (1640, 817), (1585, 873), (1557, 867), (1529, 870), (1503, 877), (1485, 888), (1470, 896), (1447, 902), (1422, 905), (1402, 905), (1387, 900), (1377, 888)]
MEJA=[(0,770),(765,603),(1020,560),(1700,530),(2040,688),(2565,770),(2632,808),(1180,1367),(765,1530),(0,1530)]
sat=lambda v:np.clip(v,0,1)
def halus(a,b,x):u=sat((x-a)/(b-a));return u*u*u*(u*(6*u-15)+10)
def lepas(im): # dari latar hijau ke RGBA dengan warna yang sudah dikalikan alfa, tanpa sisa hijau di tepi
    x=np.asarray(im.convert('RGB')).astype(np.float32);e=x[...,1]-np.maximum(x[...,0],x[...,2]);a=1-sat((e-14)/(254-26));a=np.where(a<.03,0,np.where(a>.97,1,a));q=x-(1-a[...,None])*np.array([0,254,0],np.float32);q[...,1]=np.minimum(q[...,1],np.maximum(q[...,0],q[...,2])*1.03)
    pita=(nd.distance_transform_edt(e<222)<=4.6)&(e<240);g=1-sat((x[...,1]-22)/(246-22));a=np.where(pita,g,a);q=np.where(pita[...,None],np.minimum(q,20*a[...,None]),q) # tepi terluar selalu garis hitam: terang gelapnya diambil dari hijau, bukan dari warnanya yang meluber
    return np.dstack([np.clip(q,0,255*a[...,None]),a*255])
gambar=lambda q:Image.fromarray(np.clip(q,0,255).round().astype(np.uint8),'RGBA')
def bahan():
    b=lambda n:Image.open(FILM+'latar-anime/'+n);meja=np.asarray(b('headphone-meja-kosong.jpg').convert('RGB')).astype(np.float32);t,h=lepas(b('headphone-tangan-hijau.jpg')),lepas(b('headphone-saja-hijau.jpg'))
    Y,X=np.mgrid[:H,:W].astype(np.float32);h[(Y>1112)&((X-1302)*.87+(Y-1143)*.5>0)]=0 # kabelnya digambar sendiri supaya bisa ikut bergerak
    for q in (t,h): # buang bintik lepas
        l,n=nd.label(q[...,3]>8);u=nd.sum(np.ones_like(l),l,range(1,n+1));q[~np.isin(l,1+np.where(u>4000)[0])]=0
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(JEMPOL,fill=255);d=t*(np.asarray(m.filter(ImageFilter.GaussianBlur(1))).astype(np.float32)/255)[...,None]
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(MEJA,fill=255);mm=np.asarray(m.filter(ImageFilter.GaussianBlur(3)).resize((W//4,H//4+1),Image.BILINEAR)).astype(np.float32)/255
    merah=np.exp(-(((X-1655)/190)**2+((Y-150)/170)**2))[...,None]*sat((meja[...,:1]-meja[...,1:2])/60)
    return dict(meja=meja,tangan=gambar(t),jempol=gambar(d),headphone=gambar(h),ah=np.asarray(Image.fromarray(h[...,3]).resize((W//4,H//4+1),Image.BILINEAR))/255,muka=mm,merah=merah)
def gerak(t): # letak x, letak y, putaran pergelangan (derajat), bukaan jari 0-1, letak headphone x dan y, putaran headphone
    u=lambda lama:1-sat(t/lama);x,y,r=AWAL[0]*u(.92)**1.9,AWAL[1]*u(SENTUH)**1.7,-7*u(SENTUH+.05)**1.5;hx,hy,hr=x,y,r
    p=halus(PERGI,PERGI+LAMA_PERGI,t);return x+JAUH[0]*p,y+JAUH[1]*p-34*np.sin(np.pi*halus(PERGI,PERGI+.9,t)),r-7*halus(PERGI-.05,PERGI+.75,t),halus(BUKA,BUKA+.42,t),hx,hy,hr
def putar(q,P,d):c,s=np.cos(np.radians(d)),np.sin(np.radians(d));v=q-np.array(P);return np.stack([c*v[...,0]-s*v[...,1],s*v[...,0]+c*v[...,1]],-1)+np.array(P)
def ruas(q,A,B): # seberapa jauh dari pangkal A (0) ke ujung B (1), dan jarak dari garisnya
    A,B=np.array(A,float),np.array(B,float);v=B-A;s=((q-A)@v)/(v@v);return sat(s),np.linalg.norm(q-(A+sat(s)[...,None]*v),axis=-1)
JARI=[((1600,868),(1385,848),-5.5,46),((1480,742),(1255,800),3.6,40),((1540,900),(1465,1038),-4.0,40),((1500,850),(1362,1002),-2.4,40)] # pangkal, ujung, putaran saat membuka, lebar pengaruh: jempol, telunjuk, kelingking, manis
def bentuk(q,r,buka): # titik di gambar tangan -> titik setelah jari membuka dan pergelangan berputar
    g=q.copy()
    for A,B,d,l in JARI:s,j=ruas(q,A,B);g=g+(putar(q,A,d*buka)-q)*(halus(0,.45,s)*np.exp(-(j/l)**2))[...,None]
    return q+(putar(g,PERGELANGAN,r)-q)*(1-halus(1640,2060,q[...,0]))[...,None]
S=40
def lengkung(im,maju): # maju: titik asal -> titik di layar. Dibalik per titik jaring, lalu digambar dengan jaring 40 titik
    xs,ys=np.append(np.arange(0,W,S),W),np.append(np.arange(0,H,S),H);p=np.stack(np.meshgrid(xs,ys),-1).astype(float);q=p-(maju(p)-p)
    for _ in range(14):q=q-(maju(q)-p)
    k=im.getchannel('A').getbbox();data=[]
    for j in range(len(ys)-1):
        for i in range(len(xs)-1):
            s=[q[j,i],q[j+1,i],q[j+1,i+1],q[j,i+1]];a=np.min(s,0);b=np.max(s,0)
            if b[0]<k[0]-2 or a[0]>k[2]+2 or b[1]<k[1]-2 or a[1]>k[3]+2:continue
            data.append(((int(xs[i]),int(ys[j]),int(xs[i+1]),int(ys[j+1])),tuple(float(v) for w in s for v in w)))
    return np.asarray(im.transform((W,H),Image.MESH,data,Image.BICUBIC)).astype(np.float32) if data else np.zeros((H,W,4),np.float32)
def atas(C,q):return C*(1-q[...,3:]/255)+np.minimum(q[...,:3],q[...,3:])
def kabel(hx,hy,hr,t): # kabel dari colokan ke bawah meja: ujung bawahnya diam, yang atas ikut headphone
    f=lambda x,y:putar(np.array([x,y],float),PERGELANGAN,hr)+np.array([hx,hy]);naik=-hy;ay=7*np.exp(-max(t-SENTUH,0)/.35)*np.sin(9*max(t-SENTUH,0));P0,P1=f(1290,1133),f(1406,1199)+np.array([-.10*naik+ay,.55*naik]);P3=np.array([1497,1602.]);P2=np.array([1476+ay+.02*naik,1427.])
    u=np.linspace(0,1,90)[:,None];return P0*(1-u)**3+3*P1*u*(1-u)**2+3*P2*u*u*(1-u)+P3*u**3
def garis(P,lebar,warna,uk,Z,geser=(0,0)): # garis bulat halus
    im=Image.new('RGBA',(uk[0]*Z,uk[1]*Z),(0,0,0,0));d=ImageDraw.Draw(im);q=[((x+geser[0])*Z,(y+geser[1])*Z) for x,y in P];r=lebar*Z/2;d.line(q,fill=warna,width=round(lebar*Z),joint='curve')
    for x,y in q:d.ellipse((x-r,y-r,x+r,y+r),fill=warna)
    return im
def lapis_kabel(P):
    x0,y0=1180,560;uk=(760,H-y0+0);Z=2;g=(-x0,-y0);n=np.gradient(P,axis=0);n=np.stack([n[:,1],-n[:,0]],-1)/np.linalg.norm(n,axis=1)[:,None];im=garis(P,22,(9,10,13,255),uk,Z,g)
    for l,w,o in((13.5,(33,35,42,255),0),(4,(62,66,76,255),2.6)):im.alpha_composite(garis(P+n*o,l,w,uk,Z,g))
    q=np.asarray(im).astype(np.float32);q[...,:3]*=q[...,3:]/255;q=q.reshape(uk[1],Z,uk[0],Z,4).mean((1,3));o=np.zeros((H,W,4),np.float32);o[y0:y0+uk[1],x0:x0+uk[0]]=q;return o
def bayangan(q,at,hx,hy,t,P): # peta bayangan di meja (seperempat ukuran): makin tinggi bendanya makin lembut dan pudar
    g=lambda a,x,y,s:nd.gaussian_filter(nd.shift(a,(y/4,x/4),order=1),s/4);n=-hy;j=sat(n/330);k=(1-.55*j)*.30
    B=k*np.maximum(g(q['ah'],hx-16+.22*n,40+.16*n,6+.11*n),g(q['ah'],hx+40+.25*n,26+.18*n,7+.11*n))
    y=-gerak(t)[1];B=np.maximum(B,.27*(1-.5*sat(y/500))*g(at,34+.12*y,138+.86*y,17+.05*y))
    m=Image.new('L',(W//4,H//4+1),0);d=ImageDraw.Draw(m);d.line([((x+hx*.7)/4,y/4) for x,y in [(1262,1215),(1300,1236),(1345,1262),(1386,1287),(1397,1310),(1402,1350),(1404,1396)]],fill=255,width=4,joint='curve');B=np.maximum(B,.27*(1-j)**3*nd.gaussian_filter(np.asarray(m).astype(np.float32)/255,.9)*(q['muka']*.0+1))
    return np.asarray(Image.fromarray((B*np.maximum(q['muka'],(np.mgrid[:H//4+1,:W//4][1]<1420/4)&(np.mgrid[:H//4+1,:W//4][1]>1380/4)&(np.mgrid[:H//4+1,:W//4][0]>1270/4)&(np.mgrid[:H//4+1,:W//4][0]<1400/4))).astype(np.float32)).resize((W,(H//4+1)*4),Image.BICUBIC))[:H]
def buat(i):
    q=getattr(buat,'q',None)
    if q is None:q=buat.q=bahan()
    t=i/60;x,y,r,buka,hx,hy,hr=gerak(t);tangan=lambda p:bentuk(p,r,buka)+np.array([x,y]);headphone=lambda p:putar(p,PERGELANGAN,hr)+np.array([hx,hy])
    A=lengkung(q['tangan'],tangan);h=lengkung(q['headphone'],headphone);P=kabel(hx,hy,hr,t);sh=bayangan(q,np.asarray(Image.fromarray(A[...,3]).resize((W//4,H//4+1),Image.BILINEAR))/255,hx,hy,t,P)
    O=q['meja']*(1+.055*np.sin(2*np.pi*t/2.4)*q['merah']);O=O*(1-sat(sh)[...,None]*np.array([1,.97,.93],np.float32));O=atas(O,A);O=atas(O,lapis_kabel(P));O=atas(O,h);O=atas(O,lengkung(q['jempol'],tangan)*sat(h[...,3:]/255*4)) # jempol hanya perlu digambar lagi di atas headphone
    return i,Image.fromarray(np.clip(O,0,255).round().astype(np.uint8)).resize((1920,1080),Image.LANCZOS)
def simpan(q):
    i,uji=q;_,im=buat(i);im.save(f'uji-headphone-{i:03d}.jpg',quality=94) if uji else im.save(FILM+f'bahan/gerak/headphone/{i:03d}.webp',quality=94,method=3);return i
if __name__=='__main__':
    U=[int(v) for v in sys.argv[1:]]
    with ProcessPoolExecutor(3) as ex:print('headphone',len(list(ex.map(simpan,[(i,bool(U)) for i in (U or range(N))],chunksize=1 if U else 8))),'gambar')
