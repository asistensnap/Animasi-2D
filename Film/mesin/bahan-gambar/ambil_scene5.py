# Scene 5: tangan Adit mengambil sapu dari tembok, disusun dari potongan gambar supaya ukurannya benar dan garisnya tajam di setiap bingkai.
# Ukuran: 12 titik tiap cm. Sapu 79 cm (bahan/properti/sapu.png), kepalan Adit 10 cm, pengki 28 cm (keduanya dari latar-anime/ambil-sapu-1.jpg), tembok latar-anime/tembok-kosong.jpg.
#   python ambil_scene5.py [nomor bingkai ...]   tanpa nomor: buat semua ke Film/bahan/gerak/ambil-sapu. Dengan nomor: simpan ke folder kerja sebagai uji-ambil-NNN.jpg
import os,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
SINI=os.path.dirname(os.path.abspath(__file__));FILM=os.path.abspath(os.path.join(SINI,'..','..'))+'/';N,LAMA,Z=184,3.05,2 # Z = digambar dua kali lebih besar lalu dikecilkan
SKALA,SAPU=.46,.91 # ambil-sapu-1.jpg -> film, sapu.png -> film
PEGANG,IKAT,MIRING=(1184,405),(221,294),13 # titik genggam di gambar tangan, tengah ikatan di sapu.png, kemiringan sapu saat bersandar
TANGAN0,PENGKI0=(780,312),(1010,1000) # letak genggam dan ujung kiri bawah pengki di layar
LUAR=700 # lengan baju diteruskan ke luar gambar aslinya sejauh ini
LENGAN=[(0,440),(60,481),(103,514),(172,466),(250,511),(298,543),(400,554),(520,563),(700,550),(860,537),(912,533),(938,540),(960,548),(1000,552),(1040,547),(1063,541),(1235,541),(1250,300),(1146,300),(1146,278),(1075,281),(1040,296),(1000,318),(985,328),(940,352),(912,369),(860,371),(800,372),(700,363),(640,353),(540,331),(450,313),(375,308),(355,301),(306,262),(308,235),(262,199),(230,165),(195,134),(170,92),(140,78),(100,29),(76,0)]
JEMPOL=[(1070,318),(1110,306),(1148,296),(1200,300),(1235,295),(1246,296),(1252,304),(1252,318),(1245,334),(1225,349),(1200,357),(1161,356),(1135,365),(1116,374),(1098,384),(1060,384)]
JARI=[[(1281,322),(1291,330),(1297,345),(1300,360),(1308,380),(1305,391),(1295,395),(1283,393),(1270,385),(1262,372),(1262,358),(1268,345),(1276,330)],[(1262,384),(1285,394),(1292,410),(1293,425),(1287,443),(1272,452),(1262,460),(1250,461),(1241,453),(1236,440),(1237,425),(1243,412),(1252,404),(1258,392)],
 [(1240,459),(1262,460),(1274,452),(1280,466),(1277,482),(1267,497),(1252,504),(1240,507),(1229,502),(1223,491),(1224,478),(1231,467)],[(1231,508),(1250,505),(1258,511),(1260,523),(1254,537),(1242,546),(1232,545),(1223,534),(1223,520)]]
PENGKI=[(1290+(x-1240)/1.3,520+y/1.3) for x,y in [(1985,62),(2020,71),(2041,95),(2045,130),(2029,250),(2011,400),(1991,545),(1991,590),(2010,613),(2100,629),(2200,642),(2229,661),(2241,690),(2238,715),(2213,770),(2204,880),(2196,960),(2184,999),(2149,1043),(2059,1128),(1984,1203),(1974,1224),(1960,1226),(1800,1193),(1600,1153),(1400,1113),(1281,1095),(1274,1085),(1287,1040),(1307,996),(1401,871),(1501,751),(1581,651),(1621,607),(1690,580),(1750,587),(1840,598),(1867,587),(1874,541),(1887,531),(1902,380),(1917,220),(1932,101),(1951,74)]]
def poles(uk,P,geser=(0,0)):
    m=Image.new('L',uk,0);d=ImageDraw.Draw(m)
    for p in (P if isinstance(P[0],list) else [P]):d.polygon([(x+geser[0],y+geser[1]) for x,y in p],fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)/255
def lapis(rgb,a,s): # gambar dengan alfa yang sudah dikalikan, diperkecil halus ke ukuran film x Z
    im=[Image.fromarray(np.ascontiguousarray(v)).resize((round(a.shape[1]*s*Z),round(a.shape[0]*s*Z)),Image.LANCZOS) for v in (*(rgb[...,k]*a for k in range(3)),a*255)];return np.clip(np.stack([np.asarray(v) for v in im],-1),0,255)
def bahan():
    A=np.asarray(Image.open(FILM+'latar-anime/ambil-sapu-1.jpg').convert('RGB')).astype(np.float32);H,W=A.shape[:2];L=LUAR
    # lengan baju diteruskan: tiap titik di luar gambar memakai warna tepi gambar searah lengannya
    Y,X=np.mgrid[-L:640,-L:1340].astype(np.float32);d=(1,.92);m=np.maximum(np.maximum(-X/d[0],-Y/d[1]),0);x=np.clip(X+m*d[0],0,W-1);y=np.clip(Y+m*d[1],0,H-1);B=np.stack([nd.map_coordinates(A[:700,:1400,k],[y,x],order=1,mode='nearest') for k in range(3)],-1)
    uk=(1340+L,640+L);P=[p for p in LENGAN];P=[(-L,440-.92*L)]+P+[(76-L/.92,-L)];a=poles(uk,P,(L,L));g=lambda q:poles(uk,q,(L,L))
    telapak=g([(1064,540),(1085,490),(1108,444),(1100,430),(1118,372),(1140,364),(1240,350),(1240,541)]);C=B*(1-telapak[...,None])+np.array([150,98,76])*telapak[...,None]
    jari=B.copy();S=13;jari=np.roll(jari,S,axis=1);aj=np.roll(g(JARI),S,axis=1)
    P2=[(x-1300,y-550) for x,y in PENGKI];pk=A[550:1490,1300:2090];ap=poles((790,940),P2)
    s=np.asarray(Image.open(FILM+'bahan/properti/sapu.png').convert('RGBA')).astype(np.float32);asli=A[760:1300,1000:1200].reshape(-1,3).mean(0);w=s[...,3]>250;gain=np.clip(asli*1.05/s[330:900][w[330:900]][:,:3].mean(0),.6,1.1);terang=np.linspace(.84,1.06,s.shape[1])[None,:,None];s[...,:3]*=gain*terang;s=np.pad(s,((8,8),(8,8),(0,0)))
    T=np.asarray(Image.open(FILM+'latar-anime/tembok-kosong.jpg').convert('RGB').resize((1920,1080),Image.LANCZOS)).astype(np.float32)
    return dict(belakang=lapis(C,a,SKALA),depan=lapis(B,g(JEMPOL),SKALA),jari=lapis(jari,aj,SKALA),pengki=lapis(pk,ap,SKALA),sapu=lapis(s[...,:3],s[...,3]/255,SAPU),tembok=T)
def tempel(q,asal,ke,putar,uk=(1920*Z,1080*Z)): # titik asal di gambar q jatuh di titik ke, diputar (derajat, searah jarum jam)
    c,s=np.cos(np.radians(putar)),np.sin(np.radians(putar));M=(c,s,asal[0]-c*ke[0]-s*ke[1],-s,c,asal[1]+s*ke[0]-c*ke[1])
    return np.stack([np.asarray(Image.fromarray(q[...,k]).transform(uk,Image.AFFINE,M,Image.BICUBIC)) for k in range(4)],-1)
def atas(C,q):return C*(1-np.clip(q[...,3:],0,255)/255)+np.clip(q,0,255)
def ayun(a,b,x):u=np.clip((x-a)/(b-a),0,1);return u*u*u*(u*(6*u-15)+10)
def gerak(t): # geser x, geser y, putar (derajat), tinggi sapu dari lantai (titik)
    naik=ayun(.30,1.35,t);pergi=ayun(.75,3.35,t);x=-14*naik-1330*pergi;y=-74*naik-26*np.sin(np.pi*pergi);return x,y,-10.5*naik-3.0*np.sin(np.pi*np.clip((t-.8)/2.0,0,1))**2+2.5*pergi,-y
def buat(i):
    q=getattr(buat,'q',None)
    if q is None:
        q=bahan();buat.q=q;P=tempel(q['pengki'],((1315-1300)*SKALA*Z,(1465-550)*SKALA*Z),(PENGKI0[0]*Z,PENGKI0[1]*Z),0);kecil=lambda v:v.reshape(1080,Z,1920,Z,4).mean((1,3));P=kecil(P);a=np.clip(P[...,3],0,255)/255
        g=lambda dx,dy,s:nd.gaussian_filter(nd.shift(a,(dy,dx),order=1),s);sh=np.maximum(.42*g(17,5,8),.55*g(4,6,4));T=q['tembok']*(1-sh[...,None]*(1-a[...,None])*np.array([.80,.86,.92]));q['dasar']=T*(1-a[...,None])+P[...,:3].clip(0,255)
    t=i/60;dx,dy,r,h=gerak(t);G=((TANGAN0[0]+dx)*Z,(TANGAN0[1]+dy)*Z);g=((LUAR+PEGANG[0])*SKALA*Z,(LUAR+PEGANG[1])*SKALA*Z);C=tempel(q['belakang'],g,G,r);sapu=tempel(q['sapu'],((IKAT[0]+8)*SAPU*Z,(IKAT[1]+8)*SAPU*Z),G,r+MIRING);C=atas(C,sapu);C=atas(C,tempel(q['depan'],g,G,r));C=atas(C,tempel(q['jari'],g,G,r))
    kecil=lambda v:v.reshape(1080,Z,1920,Z,4).mean((1,3));C=kecil(C);a=np.clip(C[...,3],0,255)/255
    # bayangan di tembok makin jauh dan lembut saat sapunya menjauh; bayangan di lantai mengikuti ujung lidinya
    j=h/80;S=.40*nd.gaussian_filter(nd.shift(a,(8+14*j,20+26*j),order=1),7+8*j)*(1-.45*np.clip(j,0,1));X=np.arange(1920)[None,:];Y=np.arange(1080)[:,None];S=S*np.clip(1-(Y-(700+.165*X))/60,.25,1)
    p=np.radians(r+MIRING);ux=TANGAN0[0]+dx-np.sin(p)*(1042-IKAT[1])*SAPU;S=np.maximum(S,(.66-.34*np.clip(j,0,1))*np.exp(-((np.abs(X-ux-28)/(168+20*j))**4+((Y-958-.05*(X-ux))/(20+8*j))**2)))
    O=q['dasar']*(1-S[...,None]*(1-a[...,None])*np.array([.80,.86,.92]));O=O*(1-a[...,None])+C[...,:3].clip(0,255);return i,Image.fromarray(O.clip(0,255).round().astype(np.uint8))
def simpan(q):
    i,uji=q;_,im=buat(i);im.save(f'uji-ambil-{i:03d}.jpg',quality=94) if uji else im.save(FILM+f'bahan/gerak/ambil-sapu/{i:03d}.webp',quality=94,method=3);return i
if __name__=='__main__':
    U=[int(v) for v in sys.argv[1:]];os.makedirs(FILM+'bahan/gerak/ambil-sapu',exist_ok=True)
    with ProcessPoolExecutor(3) as ex:print('ambil-sapu',len(list(ex.map(simpan,[(i,bool(U)) for i in (U or range(N))],chunksize=1 if U else 8))),'gambar')
