# Bibir bicara sebagai lapisan sendiri, supaya bukaannya bisa mengikuti keras suara tanpa menarik garis dagu.
#   python bibir_lapis.py [Tokoh ...] [periksa.jpg]
# kepala-b1-tanpa.png = wajah b1 tanpa mulut. bibir-b2.png ... bibir-b5.png = mulutnya saja, sisanya tembus.
# Letak mulut dibaca dari kepala.bibir di rangka.json: [x tengah, y bibir atas, y bibir bawah saat terbuka lebar, setengah lebar].
import json,sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from wajah_polos import AKAR,isi
# Kumis dan jenggot tidak boleh ikut terhapus: batas [atas, bawah] garis mulut b1, atas daerah mulut, dan daerah khusus mulut bulat [x, setengah lebar, y atas].
KHUSUS={'PakDarmo':(442,453,434,(332,25,441)),'Sutradara':(475,493,455,None)}
def simpan(a,p):Image.fromarray(np.clip(a.round(),0,255).astype(np.uint8),'RGBA').save(p)
def buat(n):
    d=f'{AKAR}/{n}/potongan/';mx,ya,yb,hw=json.load(open(d+'rangka/rangka.json',encoding='utf8'))['kepala']['bibir'];buka=lambda b:np.asarray(Image.open(d+f'kepala-{b}.png').convert('RGBA'),float)
    a=buka('b1');h,w=a.shape[:2];y,x=np.mgrid[:h,:w];T=yb-ya;g0,g1,atas,bulat=KHUSUS.get(n,(ya-8,ya+T*.62,ya-9,None))
    # Garis mulut tertutup: garis gelap mendatar di antara bibir atas dan bawah.
    kotak=(abs(x-mx)<hw*1.2)&(y>g0)&(y<g1);kulit=np.median(a[kotak][:,:3][a[kotak][:,:3].sum(1)>np.percentile(a[kotak][:,:3].sum(1),45)],0)
    beda=np.abs(a[...,:3]-kulit).max(-1);l,k=nd.label(nd.binary_dilation((beda>34)&kotak,iterations=1));baik=[i for i in range(1,k+1) if np.ptp(x[l==i])>hw*.30]
    lubang=nd.binary_dilation(np.isin(l,baik),iterations=4)&(y>g0-(4 if n not in KHUSUS else 0));polos=a.copy() if n=='PakDarmo' else isi(a,lubang);simpan(polos,d+'kepala-b1-tanpa.png');M={}
    for b in('b2','b3','b4','b5'):
        q=buka(b);D=np.abs(q[...,:3]-polos[...,:3]).max(-1);daerah=(abs(x-mx)<hw*1.14)&(y>atas)&(y<yb+10)
        if b=='b4' and bulat:daerah&=(abs(x-bulat[0])<bulat[1])&(y>bulat[2])&(y<yb-11)
        l,k=nd.label(nd.binary_closing((D>38)&daerah,iterations=2));uk=nd.sum(np.ones_like(l),l,range(1,k+1));i=int(np.argmax(uk))+1;m=nd.binary_fill_holes(l==i)
        m=nd.binary_dilation(m,iterations=2);al=np.clip(nd.gaussian_filter(m.astype(float),1.1),0,1);o=q.copy();o[...,3]=q[...,3]*al;simpan(o,d+f'bibir-{b}.png');M[b]=o
    return polos,M,(mx,ya,yb,hw)
if __name__=='__main__':
    A=sys.argv[1:];cek=[a for a in A if a.endswith('.jpg')];T=[a for a in A if not a.endswith('.jpg')] or ['Alin','MpokOneng','PakDarmo','Samsul','Joni','Sutradara'];C=Image.new('RGB',(5*230,len(T)*230))
    for r,n in enumerate(T):
        polos,M,(mx,ya,yb,hw)=buat(n);print(n,'selesai')
        for i,b in enumerate((None,'b2','b3','b4','b5')):
            q=polos.copy()
            if b:al=M[b][...,3:]/255;q[...,:3]=q[...,:3]*(1-al)+M[b][...,:3]*al
            im=Image.fromarray(np.clip(q,0,255).astype(np.uint8),'RGBA');c=Image.new('RGBA',im.size,(200,175,140,255));c.alpha_composite(im);C.paste(c.convert('RGB').crop((mx-105,ya-80,mx+105,ya+130)).resize((230,230)),(i*230,r*230))
    if cek:C.save(cek[0],quality=92)
