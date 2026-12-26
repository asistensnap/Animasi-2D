# Leher menyatu dengan badan (seperti Bu Yati di menit 1). Kepala dipotong tepat di garis rahang, lehernya hanya milik badan.
#   python leher_menyatu.py [Tokoh ...]
# Hasil: tokoh-anime/<Tokoh>/potongan/menyatu/  semua ekspresi tanpa leher, beserta salinan bibirnya
#        potongan/rangka/pose-<nama>-leher.png  sambungan leher ke atas (digambar di belakang badan, mulai PAD titik di atas gambar pose)
#        potongan/rangka/pose-<nama>-hapus.png  bagian ujung leher badan yang dibuang (garis potongan lehernya)
# Dipakai oleh boneka.mjs bila muatBoneka(...,{menyatu:true}).
# rahang = garis rahang wajah b1 dari telinga ke dagu lalu naik ke pipi kanan, titik gambar kepala. Wajah lain mencari garisnya sendiri di dekat situ.
# kiri   = batas kiri leher kepala, dari pangkal rahang ke bawah (rambut di luar batas ini tidak disentuh).
# potong = garis tempat ujung leher badan dibuang; L dan R = garis tepi leher dari bawah ke atas. Semua dalam titik gambar kepala asli.
import glob,json,os,shutil,sys
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','tokoh-anime');PAD=120
geser=lambda P,dx,dy:[(x+dx,y+dy) for x,y in P]
SE=[(142,447),(150,475),(165,505),(188,537),(210,551),(235,563),(260,577),(285,587),(310,590),(340,586),(365,574),(388,560),(412,543),(432,520)] # Samsul e8
KE=[(142,449),(143,500),(137,506),(132,540),(80,556),(30,575)]
eSamsul=lambda dx,dy:dict(rahang=geser(SE,dx,dy),kiri=geser(KE,dx,dy),kanan=95)
# lain = wajah yang rahangnya di letak lain: angka (dx,dy) dari garis b1, atau titiknya sendiri. lewati = wajah menghadap depan, belum disiapkan.
T={
 'MpokOneng':dict(lain={'f7':(12,-3),'f8':(12,-5)},rahang=[(203,468),(214,482),(228,494),(247,506),(270,517),(300,528),(330,534),(350,534),(366,526),(395,506)],
  kiri=[(208,478),(206,505),(196,530),(165,548),(150,560)],
  pose={'duduk-sapa duduk-izin duduk-tiga':dict(potong=[(190,482),(225,500),(255,513),(300,527),(330,533),(372,534)],L=[(197,505),(200,480),(201,400)],R=[(360,548),(361,525),(364,440)])}),
 'PakDarmo':dict(lain={'f7':(18,-20)},rahang=[(158,440),(165,460),(180,475),(210,495),(240,515),(262,532),(285,541),(320,543),(345,541),(360,531),(371,510)],
  kiri=[(150,446),(147,480),(143,515),(128,540),(105,555)],
  pose={'duduk-permisi duduk-kopi duduk-seruput':dict(lebih=14,potong=[(140,462),(160,474),(178,490),(218,521),(266,541),(314,547),(345,545),(372,530)],L=[(153,490),(156,465),(158,380)],R=[(354,550),(358,532),(362,440)]),
   'berdirikopi':dict(rata=True,potong=[(100,505),(134,514),(162,523),(214,519),(300,500)],L=[(128,530),(122,490),(124,400)],R=[(296,500),(289,460),(287,380)])}),
 'Alin':dict(kulit=True,lewati=['e2','e3','e4','e7','e8'],rahang=[(262,400),(281,427),(300,445),(330,466),(360,482),(384,488),(402,476),(430,452)],kiri=[(274,427),(278,470),(277,502),(287,517),(302,547),(304,572),(298,592),(290,610)],kanan=12,dalam=[(312,505),(376,500),(383,547),(430,562),(445,575),(456,590),(470,660),(312,660)],
  pose={'duduk-tas duduk-dada duduk-kibas duduk-peluk':dict(rambut=(104,52,38,74,34),bahu=(150,13),potong=[(285,440),(298,443),(338,466),(378,482),(420,490)],L=[(294,470),(297,440),(298,350)],R=[(411,505),(413,480),(415,390)])}),
 'Samsul':dict(lain={'e1':eSamsul(1,-7),'e2':eSamsul(1,9),'e3':eSamsul(-1,10),'e4':eSamsul(-1,0),'e5':eSamsul(1,3),'e6':eSamsul(3,-9),'e7':eSamsul(-1,10),'e8':eSamsul(0,0)},rahang=[(153,438),(162,465),(177,490),(194,512),(230,536),(275,555),(310,567),(335,570),(362,566),(385,553),(402,540),(425,515)],kiri=[(143,444),(135,470),(126,480),(122,515),(100,535)],pose={}),
 'Joni':dict(lewati=['e4'],rahang=[(173,480),(180,508),(189,524),(200,538),(225,559),(250,579),(275,598),(290,606),(303,608),(320,606),(334,597),(342,580)],
  kiri=[(175,500),(176,541),(166,543),(166,580),(158,620),(143,640)],
  pose={'duduk-sini duduk-ambil duduk-bangga duduk-kartu':dict(rata=True,cahaya=[(130,515),(158,552),(170,590),(178,618),(178,640),(130,640)],potong=[(150,612),(200,612),(250,624),(290,634),(320,645)],L=[(154,640),(158,618),(162,598),(168,540),(170,470)],R=[(296,655),(298,622),(301,560),(303,470)]),
   'duduk-kuping':dict(rata=True,cahaya=[(130,515),(158,552),(170,590),(178,618),(178,640),(130,640)],jaga=[(90,470),(186,470),(186,520),(180,545),(168,562),(150,585),(120,612),(90,612)],potong=[(150,612),(200,612),(250,624),(290,634),(320,645)],L=[(154,640),(158,618),(162,598),(168,540),(170,470)],R=[(296,655),(298,622),(301,560),(303,470)]),
   'masadepan':dict(cahaya=[(130,530),(158,566),(176,594),(196,640),(196,660),(130,660)],potong=[(145,614),(165,618),(206,646),(250,662),(300,678)],rata=True,L=[(149,650),(152,620),(157,595),(167,540),(170,470)],R=[(289,685),(293,650),(299,580),(303,470)])}),
 'Sutradara':dict(rahang=[(199,446),(206,468),(216,486),(235,502),(270,532),(300,556),(330,575),(355,583),(380,583),(398,575),(410,560),(432,520)],
  kiri=[(200,480),(199,508),(190,512),(188,550),(178,578),(155,596)],
  pose={'dengar':dict(potong=[(195,518),(215,529),(255,555),(319,577),(375,580),(430,562)],L=[(209,545),(212,515),(213,430)],R=[(416,575),(418,545),(420,450)]),
   'sana jelas satu catat':dict(potong=[(185,510),(204,520),(247,549),(311,568),(359,573),(420,556)],L=[(199,535),(202,505),(203,420)],R=[(406,570),(408,540),(410,440)])}),
 'Raka':dict(rahang=[(205,425),(212,440),(222,457),(237,475),(260,492),(285,507),(310,520),(330,526),(345,528),(357,526),(367,517),(385,500),(400,482)],
  kiri=[(205,428),(211,445),(212,470),(211,490),(203,508),(198,545),(185,560),(168,572),(160,590)],
  pose={'naskah naskah-turun':dict(rata=True,potong=[(203,478),(220,486),(250,502),(300,518),(330,522),(372,525)],L=[(209,535),(213,505),(214,400)],R=[(357,555),(361,525),(364,430)]),
   'naskah-muka':dict(rata=True,potong=[(203,484),(220,494),(250,512),(300,530),(372,540)],L=[(209,535),(213,505),(214,400)],R=[(357,575),(361,540),(364,430)]),
   'depan-dada depan-dada-cermin depan-turun':dict(rata=True,potong=[(203,478),(220,490),(250,508),(285,516),(320,512),(350,500),(372,490)],L=[(203,560),(204,520),(207,400)],R=[(367,565),(367,525),(367,420)])}),
 'Nara':dict(kulit=True,rahang=[(267,440),(280,452),(300,467),(325,482),(350,496),(375,510),(392,518),(407,517),(417,511),(435,495),(450,481)],
  kiri=[(262,440),(256,455),(250,474),(248,520),(235,550),(205,568),(195,590)],kanan=12,dalam=[(285,478),(287,498),(281,500),(262,480),(250,474),(250,520),(238,550),(210,568),(212,585),(330,640),(440,600),(440,560),(395,545),(400,525),(330,495)],
  pose={'naskah naskah-bunga naskah-cermin naskah-turun naskah-turun-cermin':dict(potong=[(245,460),(262,468),(300,487),(345,508),(370,517),(397,523)],L=[(254,520),(257,480),(258,390)],R=[(383,540),(385,518),(387,420)]),
   'naskah-tawa naskah-tawa-cermin':dict(potong=[(232,474),(262,450),(275,455),(300,478),(340,514),(365,530),(397,542)],L=[(236,480),(258,446),(280,380)],R=[(367,558),(378,528),(400,440)])}),
 # Dipakai mulai film ke-4 (scene 3). Film ke-2 tetap memuat Bu Yati dengan menyatu:false, jadi tidak berubah.
 'BuYati':dict(rahang=[(160,505),(166,518),(180,530),(202,545),(222,551),(264,555),(279,565),(308,575),(330,578),(354,573),(372,564),(387,560),(409,550),(431,536),(449,516),(462,480)],kiri=[(154,502),(147,518),(134,534),(112,556),(88,590)],pose={})
}
buka=lambda p:np.asarray(Image.open(p).convert('RGBA'),float)
simpan=lambda a,p:Image.fromarray(np.clip(a.round(),0,255).astype(np.uint8),'RGBA').save(p)
def rapat(P,jarak=1.):
    P=np.array(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],jarak);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
def topeng(P,w,h,k=4): # poligon halus 0..1
    im=Image.new('L',(w*k,h*k));ImageDraw.Draw(im).polygon([(x*k,y*k) for x,y in P],fill=255);return np.asarray(im.resize((w,h),Image.BOX),float)/255
def cariRahang(a,G,R=15):
    # Garis gelap yang paling cocok di dekat garis b1, tanpa lekukan mendadak (pemrograman dinamis sepanjang garis).
    P=rapat(G);P=np.c_[nd.gaussian_filter1d(P[:,0],5,mode='nearest'),nd.gaussian_filter1d(P[:,1],5,mode='nearest')];t=np.gradient(P,axis=0);t/=np.hypot(*t.T)[:,None];n=np.c_[-t[:,1],t[:,0]] # keluar = ke arah leher
    lum=nd.gaussian_filter((a[...,:3]@[.3,.59,.11])*a[...,3]/255+150*(1-a[...,3]/255),1.3);o=np.arange(-R,R+1)
    Q=P[:,None]+n[:,None]*o[None,:,None];c=np.minimum(nd.map_coordinates(lum,[Q[...,1],Q[...,0]],order=1,mode='nearest'),130)/130+.010*np.abs(o)[None]
    D=c[0].copy();B=[]
    for k in range(1,len(P)):
        K=np.stack([np.r_[np.inf,D[:-1]]+.22,D,np.r_[D[1:],np.inf]+.22]);b=K.argmin(0);B.append(b-1);D=K.min(0)+c[k]
    i=int(D.argmin());I=[i]
    for b in B[::-1]:i=int(np.clip(i+b[i],0,2*R));I.append(i)
    I=nd.gaussian_filter1d(np.array(I[::-1],float)-R,4,mode='nearest')
    # Tepi luar garis: berhenti saat warnanya sudah bukan garis lagi.
    lum2=(a[...,:3]@[.3,.59,.11])*a[...,3]/255+230*(1-a[...,3]/255);e=np.full(len(P),4.)
    for k in range(len(P)):
        for u in np.arange(0,8,.5):
            x,y=P[k]+n[k]*(I[k]+u)
            if nd.map_coordinates(lum2,[[y],[x]],order=1,mode='nearest')[0]>95:e[k]=u;break
    e=nd.gaussian_filter1d(nd.median_filter(np.clip(e,1.5,6),9),3,mode='nearest');return P+n*(I+e+.4)[:,None],I
def kepala(n,q):
    d=f'{A}/{n}/potongan/';k=d+'menyatu/';os.makedirs(k,exist_ok=True);jalur={};dagu={}
    F=sorted(glob.glob(d+'kepala-*.png'),key=lambda p:('polos' in p or 'tanpa' in p,p))
    for p in F:
        s=os.path.basename(p)[7:-4];a=buka(p);h,w=a.shape[:2];dasar=s.replace('-polos','').replace('-tanpa','')
        if dasar in q.get('lewati',[]):
            if os.path.exists(k+os.path.basename(p)):os.remove(k+os.path.basename(p))
            continue
        u=q.get('lain',{}).get(dasar,(0,0));G=u['rahang'] if isinstance(u,dict) else geser(q['rahang'],*u);kiri=u['kiri'] if isinstance(u,dict) else geser(q['kiri'],*u);kanan=u.get('kanan',30) if isinstance(u,dict) else q.get('kanan',30)
        if dasar not in jalur:
            jalur[dasar],jauh=cariRahang(a,G)
            if jauh.max()-jauh.min()>12:print('PERIKSA',n,s,'garis rahang bergeser %.0f..%.0f'%(jauh.min(),jauh.max()))
        J=jalur[dasar];i=int(J[:,1].argmax());dagu[dasar]=[round(float(J[i,0])),round(float(J[i,1]))];g=J[0]-np.array(G[0]);kiri=geser(kiri,*g)
        m=topeng([*J.tolist(),(J[-1][0]+kanan,J[-1][1]+(40 if kanan<60 else 12)),(J[-1][0]+kanan,h+5),(kiri[-1][0]-20,h+5),(kiri[-1][0]-20,kiri[-1][1]),*kiri[::-1]],w,h)
        if q.get('kulit'): # di antara rambut: hanya warna kulit leher yang dibuang
            r,gg,b=a[...,0],a[...,1],a[...,2];kulit=((r>178)&(r-gg<78)&(gg>112))|((gg>r-14)&(gg>110));m=m*np.maximum(nd.gaussian_filter(nd.binary_dilation(kulit&(m>.02),iterations=1).astype(float),.6),topeng(geser(q['dalam'],*g),w,h) if 'dalam' in q else 0)
        a[...,3]*=1-m
        if q.get('kulit'): # sisa latar hijau di sela rambut: yang terang dibuang, tepi yang gelap dihilangkan warna hijaunya
            r,gg,b=a[...,0],a[...,1],a[...,2];hijau=(gg>b+14)&(gg>r-4)&(a[...,3]>0);a[...,3]*=1-nd.gaussian_filter((hijau&(gg>95)).astype(float),.5).clip(0,1);a[...,1]=np.where(nd.binary_dilation(hijau,iterations=1),np.minimum(gg,(r+b)/2+2),gg)
        l,c=nd.label(a[...,3]>24);u=nd.sum(np.ones_like(l),l,range(1,c+1))
        for i in np.where(u<420)[0]:
            ys,xs=np.where(l==i+1)
            if ys.min()>G[0][1]-10 and m[max(0,ys.min()-12):ys.max()+12,max(0,xs.min()-12):xs.max()+12].max()>.5:a[...,3][nd.binary_dilation(l==i+1,iterations=2)]=0 # sisa garis leher
        simpan(a,k+os.path.basename(p))
    json.dump(dagu,open(k+'dagu.json','w'),indent=0) # letak dagu tiap wajah, dibaca mesin/periksa.mjs
    for p in glob.glob(d+'bibir-*.png')+glob.glob(d+'mulut-*.png'):shutil.copyfile(p,k+os.path.basename(p))
def pose(n,q):
    d=f'{A}/{n}/potongan/rangka/';R=json.load(open(d+'rangka.json',encoding='utf8'));K,B=R['kepala'],R['badan'];D=json.load(open(d+'pose.json',encoding='utf8'))
    for daftar,c in q['pose'].items():
        for nama in daftar.split():
            p=D[nama];a=buka(d+f'pose-{nama}.png');h,w=a.shape[:2];s=p['s']*B['s'];f=K['s']/s
            ke=lambda P:[((K['pos'][0]+x*K['s']-B['pos'][0]-p['dx']*B['s'])/s,(K['pos'][1]+y*K['s']-B['pos'][1]-p['dy']*B['s'])/s) for x,y in P]
            yl=lambda G,y:np.interp(y,G[::-1,1],G[::-1,0]) # x garis tepi pada tinggi y
            C,L,Z=np.array(ke(c['potong'])),np.array(ke(c['L'])),np.array(ke(c['R']));lum=a[...,:3]@[.3,.59,.11];potongY=lambda x:np.interp(x,C[:,0],C[:,1])
            for G in(L,Z): # garis tepi sambungan digeser tepat ke garis hitam leher badan di bawah garis potong
                y0=next(y for y in np.arange(G[0,1],G[-1,1],-1.) if y<=potongY(yl(G,y))+4*f);x0=yl(G,y0);r=int(9*f);X=np.arange(int(x0)-r,int(x0)+r+1);baris=slice(int(y0),int(y0+6*f))
                b=((lum[baris][:,X]<85)&(a[baris][:,X,3]>120)).sum(0).astype(float)*np.exp(-((X-x0)/(6*f))**2)
                if b.sum()>1:G[:,0]+=(np.average(X,weights=b)-x0)*np.clip((G[:,1]-G[-1,1])/(y0-G[-1,1]),0,1)
            H=PAD+int(max(C[:,1].max(),L[:,1].max(),Z[:,1].max()))+(130 if 'rambut' in c else 40)
            y,x=np.mgrid[:H,:w].astype(float);Y=y-PAD;xl,xr=yl(L,Y),yl(Z,Y);v=np.clip((x-xl)/(xr-xl),0,1)
            # Warna leher diambil sedikit di bawah garis potong tanpa garis hitamnya, lalu diteruskan lurus ke atas.
            kulit=(a[...,3]>250)&(a[...,0]>120)&(a[...,0]-a[...,2]>30);yy,xx=np.mgrid[:h,:w].astype(float);dekat=kulit&(np.abs(yy-np.interp(xx,C[:,0],C[:,1])-12*f)<9*f)&(xx>yl(L,yy)+8*f)&(xx<yl(Z,yy)-8*f)
            terang=np.median(lum[dekat]);dekat&=lum>terang*.72;dekat=nd.binary_erosion(dekat,iterations=1)
            V=np.clip((xx-yl(L,yy))/(yl(Z,yy)-yl(L,yy)),0,1);n=25;pusat=(np.arange(n)+.5)/n;W=np.array([[max(1e-6,np.exp(-((v0-c)/.16)**2/2)) for c in pusat] for v0 in V[dekat]]);tab=(W.T@a[...,:3][dekat])/W.sum(0)[:,None]
            if c.get('rata'):tab[:]=np.median(a[...,:3][dekat&(V>.35)&(V<.85)],0)
            ambil=np.stack([np.interp(v,pusat,tab[:,i]) for i in range(3)],-1)
            if 'cahaya' in c: # bagian kulit yang tetap terang di bawah bayangan dagu
                k=topeng((np.array(ke(c['cahaya']))+[0,PAD]).tolist(),w,H)[...,None];ambil=ambil*(1-k)+np.median(a[...,:3][kulit&(yy>potongY(xx)+4*f)&(yy<potongY(xx)+30*f)&(lum>terang*1.12)&(V>0)&(V<.4)],0)*k
            isi=topeng([*(L[::-1]+[0,PAD]).tolist(),*((x,np.interp(x,C[:,0],C[:,1])+PAD+16*f) for x in np.linspace(L[0,0]+2,Z[0,0]-2,24)),*(Z+[0,PAD]).tolist()],w,H)
            o=np.zeros((H,w,4));o[...,:3]=ambil;o[...,3]=isi*255
            g=Image.new('L',(w*4,H*4));t=ImageDraw.Draw(g);tebal=c.get('tebal',5.2)*f
            for G in(L,Z):t.line([(px*4,(py+PAD)*4) for px,py in rapat(G,1) if py<potongY(px)+5*f],fill=255,width=int(tebal*4),joint='curve')
            g=np.asarray(g.resize((w,H),Image.BOX),float)/255;o[...,:3]=o[...,:3]*(1-g[...,None])+np.array([24,17,13])*g[...,None];o[...,3]=np.maximum(o[...,3],g*255)
            if 'rambut' in c: # rambut di belakang leher (merah, hijau, biru, lebar kiri, lebar kanan), supaya tidak ada celah yang tembus ke latar
                *warna,ki,ka=c['rambut'];bawah=C[:,1].max()+62*f;k=topeng([(L[-1,0]-ki*f*.9,L[-1,1]+PAD),(Z[-1,0]+ka*f*.6,Z[-1,1]+PAD),(Z[0,0]+ka*f,bawah+PAD),(L[0,0]-ki*f,bawah+PAD)],w,H);al=o[...,3:]/255
                if 'bahu' in c: # rambut belakang diteruskan sampai tepat di atas garis bahu kiri (panjang, tebal)
                    pj,tb=c['bahu'];X=np.arange(max(0,int(L[0,0]-pj*f)),int(L[0,0]));puncak=np.array([np.argmax(a[:,i,3]>128) for i in X],float);tepi=tb*f*np.clip((X-X[0])/(22*f),0,1)
                    k=np.maximum(k,topeng([*zip(X,puncak-tepi+PAD),*zip(X[::-1],puncak[::-1]+9*f+PAD)],w,H))
                o[...,:3]=o[...,:3]*al+np.array(warna,float)*(1-al);o[...,3]=np.maximum(o[...,3],k*255)
            simpan(o,d+f'pose-{nama}-leher.png')
            # Ujung leher badan dibuang di atas garis potong, dengan tepi lembut 5 titik. Hanya di antara garis tepi (ditambah tebal garisnya).
            atas=np.clip((np.interp(xx,C[:,0],C[:,1])-yy)/5+.5,0,1);lebar=9*f
            m=atas*(xx>np.minimum(yl(L,yy),C[0,0]+lebar)-lebar)*(xx<yl(Z,yy)+lebar+c.get('lebih',4)*f)
            r,b=a[...,0],a[...,2];benda=(a[...,3]>120)&(lum>45)&~((r>120)&(r-a[...,1]>18)&(r-a[...,1]<92)&(r-b>30)&(r-b<132));benda=nd.binary_opening(benda,iterations=2)
            m*=1-nd.gaussian_filter(nd.binary_dilation(benda,iterations=int(round(6*f))).astype(float),1) # kerah, gelas dan benda lain beserta garisnya tidak ikut dibuang
            if 'jaga' in c:m*=1-topeng(ke(c['jaga']),w,h)
            Image.fromarray((m*255).round().astype(np.uint8)).save(d+f'pose-{nama}-hapus.png')
if __name__=='__main__':
    for n in sys.argv[1:] or T:kepala(n,T[n]);pose(n,T[n]);print(n,'selesai')
