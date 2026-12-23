# Tokoh DUDUK sebagai satu gambar utuh (leher sampai sepatu, tanpa kepala dan tanpa kursi) dari tokoh-anime/_lembar-duduk/<Nama>-<pose>.jpg.
#   python duduk_utuh.py [Nama ...] [lihat.jpg]
# Hasil: potongan/rangka/pose-duduk-<pose>.png + pose.json ("duduk", engsel, tekuk), kursi kosong dan kursi berbayang di bahan/properti/.
# Badan bagian bawah diam di kursi; dari pangkuan ke dada gerak condong bertambah halus (tekuk), jadi pinggul tidak pernah lepas dari paha.
import json,os,sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
from potong import AKAR,kunci,simpan
from leher_bersih import rapikan
PROP=os.path.join(AKAR,'..','bahan','properti','');LEBAR=1728;SR=.90 # titik rangka per titik gambar jadi
# letak: s,x,y titik rangka per titik lembar (dicocokkan ke kerah pose lama). tekuk: tinggi rangka [mulai diam, ikut penuh]. engsel: pinggul. leher: potongan atas leher (titik rangka)
TOKOH={
 'Joni':dict(pose=['sini','ambil','bangga','kartu','kuping'],letak=(.5031,-149.4,207.0),tekuk=(770,560),engsel=(215,770),leher=dict(x=(172,258),y=(282,355),tepi=15,turun=323.5)),
 'MpokOneng':dict(pose=['sapa','izin','tiga'],letak=(.5988,-210.9,32.3),tekuk=(700,520),engsel=(235,730)),
 'PakDarmo':dict(pose=['kopi','seruput','permisi'],letak=(.5387,-144.1,107.1),tekuk=(700,500),engsel=(215,720)),
 'Alin':dict(pose=['tas','dada','kibas','peluk'],letak=(.5136,-171.6,171.7),tekuk=(700,510),engsel=(225,730)),
}
KACA={('PakDarmo',p) for p in('kopi','seruput','permisi')}
# Bagian yang digambar di depan kepala (titik lembar 1728x2304).
DEPAN={}
# Pose yang tangannya menyentuh kepala digambar dengan kepala biru polos sebagai acuan (<Nama>-<pose>-biru.jpg), lalu birunya dibuang.
# kali, geser: letak lembar biasa di dalam lembar biru. leher: kotak leher yang diambil dari lembar biasa. balik: tangan jauh diteruskan ke balik kepala.
BIRU={('Joni','kuping'):dict(kali=.8,geser=(173,372),leher=(690,520,872,668),balik=(840,405,1000,520))}
def lembarBiru(n,p):
    q=BIRU[n,p];w,a=kunci(np.asarray(Image.open(f'{AKAR}/_lembar-duduk/{n}-{p}-biru.jpg').convert('RGB')).astype(np.float32));m=np.maximum(w[...,0],w[...,1]);b=np.clip((w[...,2]-m-10)/45,0,1);w[...,2]=np.minimum(w[...,2],m);biru=(b>.5)&(a>.6)
    biru=nd.binary_closing(biru,iterations=3);a=a*(1-np.maximum(b,nd.binary_erosion(biru,iterations=2)))
    lw,la=lembar(n,p);k=q['kali'];ox,oy=q['geser'];Y,X=np.mgrid[:w.shape[0],:w.shape[1]];amb=lambda c:nd.map_coordinates(c,[(Y-oy)/k,(X-ox)/k],order=1,mode='constant')
    x0,y0,x1,y1=q['leher'];z=np.zeros(a.shape,bool);z[y0:y1,x0:x1]=1;z&=nd.binary_dilation(biru,iterations=3);w[z]=np.stack([amb(lw[...,c]) for c in range(3)],-1)[z];a[z]=amb(la)[z]
    x0,y0,x1,y1=q['balik'];z=np.zeros(a.shape,bool);z[y0:y1,x0:x1]=1;isi=(a>.98)&~nd.binary_dilation(biru,iterations=2)&(w[...,0]>205)&(w[...,1]>140)&(w[...,0]-w[...,2]>62)&z;d,ix=nd.distance_transform_edt(~isi,return_indices=True);z&=nd.binary_dilation(biru,iterations=3)&(d<30);w[z]=w[ix[0][z],ix[1][z]];a[z]=1
    tebal=nd.binary_dilation(nd.binary_opening(a>.3,iterations=3),iterations=4);a[:700][~tebal[:700]]=0 # garis tipis bekas tepi kepala biru
    lb,_=nd.label(a>.2);u=np.bincount(lb.ravel());u[0]=0;a[(lb>0)&(u[lb]<4000)]=0;return w,a
def lembar(n,p):
    im=Image.open(f'{AKAR}/_lembar-duduk/{n}-{p}.jpg').convert('RGB')
    if im.width!=LEBAR:im=im.resize((LEBAR,round(im.height*LEBAR/im.width)),Image.LANCZOS)
    w,a=kunci(np.asarray(im).astype(np.float32));lb,k=nd.label(a>.2);u=np.bincount(lb.ravel());u[0]=0;a[(lb>0)&(u[lb]<160)]=0;return w,a
def potong(w,a,m=10):
    y=np.where((a>.1).any(1))[0];x=np.where((a>.1).any(0))[0];y0,y1,x0,x1=max(0,y[0]-m),y[-1]+m,max(0,x[0]-m),x[-1]+m;return w[y0:y1,x0:x1],a[y0:y1,x0:x1],x0,y0
def kerjakan(n):
    T=TOKOH[n];s,X,Y=T['letak'];d=f'{AKAR}/{n}/potongan/rangka/';J=json.load(open(d+'pose.json'));B=json.load(open(d+'rangka.json'))['badan'];badan=None
    for p in T['pose']:
        w,a=lembar(n,p);s,X,Y=T['letak']
        if (n,p) in BIRU:q=BIRU[n,p];w,a=lembarBiru(n,p);s/=q['kali'];X-=q['geser'][0]*s;Y-=q['geser'][1]*s
        kali=s/SR
        if badan is None and (n,p) not in BIRU:badan=a.copy()
        if (n,p) in KACA:w[...,1]=np.minimum(w[...,1],np.maximum(w[...,0],w[...,2]))
        w,a,x0,y0=potong(w,a);f=d+f'pose-duduk-{p}.png';simpan(f,w,a,kali);ox,oy=X+x0*s,Y+y0*s;kx=lambda v:int(round((v-ox)/SR));ky=lambda v:int(round((v-oy)/SR))
        im=np.asarray(Image.open(f))
        if 'leher' in T:
            L=T['leher'];asal=im.copy();im=rapikan(im,dict(x=(kx(L['x'][0]),kx(L['x'][1])),y=(max(0,ky(L['y'][0])),ky(L['y'][1])),tepi=int(L['tepi']/SR),turun=ky(L['turun'])))
            if (n,p) in BIRU:im=np.array(im);im[:165,:279]=asal[:165,:279] # tangan di samping leher tidak ikut dipangkas
            Image.fromarray(im).save(f,compress_level=3)
        q=dict(s=SR/B['s'],dx=round((ox-B['pos'][0])/B['s'],2),dy=round((oy-B['pos'][1])/B['s'],2),w=im.shape[1],h=im.shape[0],duduk=True,engsel=list(T['engsel']),tekuk=list(T['tekuk']))
        if (n,p) in DEPAN:
            from PIL import ImageDraw
            m=Image.new('L',(im.shape[1],im.shape[0]),0)
            for g in DEPAN[n,p]:ImageDraw.Draw(m).polygon([((x-x0)*kali,(y-y0)*kali) for x,y in g],fill=255)
            z=im.copy();z[...,3]=(z[...,3]*nd.gaussian_filter((np.asarray(m)>0).astype(np.float32),.7)).round();Image.fromarray(z).save(d+f'pose-duduk-{p}-depan.png',compress_level=3);q['depan']=True
        J['duduk-'+p]=q
    # Kursi: kosong, dan yang diduduki dengan bayangan lembut badan di atas kayunya.
    s,X,Y=T['letak'];kali=s/SR;w,a=lembar(n,'kosong');w,ak,x0,y0=potong(w,a,4);simpan(PROP+f'kursi-kosong-{n}.png',w,ak,kali)
    g=nd.gaussian_filter(nd.shift(badan,(26,14),order=0),22)[y0:y0+ak.shape[0],x0:x0+ak.shape[1]];simpan(PROP+f'kursi-duduk-{n}.png',w*(1-.50*np.clip(g*1.25,0,1))[...,None],ak,kali)
    J['_kursi']=dict(x=round(X+x0*s,2),y=round(Y+y0*s,2),s=SR);json.dump(J,open(d+'pose.json','w'),indent=1);print(n,'selesai',{p:(J['duduk-'+p]['w'],J['duduk-'+p]['h']) for p in T['pose']},J['_kursi'])
if __name__=='__main__':
    for n in [x for x in sys.argv[1:] if x in TOKOH] or list(TOKOH):kerjakan(n)
