# Wajah ekspresi tanpa mulut, dan bentuk bibir bicara yang dipotong rapi.
#   python wajah_polos.py [Tokoh ...] [periksa.jpg]
# Tanpa ini, mulut asli ekspresi (tertawa lebar, menangis) masih terlihat di samping bibir yang sedang bicara.
# kepala-<ekspresi>-polos.png = wajah dengan mulut dihapus. mulut-b1.png ... mulut-b5.png = bibir saja, sisanya tembus.
# DAERAH = batas mulut tiap ekspresi dalam titik gambar kepala. Isinya hanya mulut dan lipatan dagu, tidak kena hidung, air mata, atau garis rahang.
import json,os,sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
AKAR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../tokoh-anime')
DAERAH={
 'MpokOneng':{
  'e1':[(258,412),(340,416),(405,416),(408,440),(385,500),(360,528),(318,528),(285,500),(258,440)],
  'f7':[(290,422),(340,432),(398,428),(398,450),(372,478),(335,478),(290,450)],
  'e7':[(280,434),(395,434),(395,460),(372,505),(352,530),(320,530),(300,505),(280,460)],
  'e6':[(252,424),(285,424),(310,440),(340,452),(398,448),(398,470),(370,490),(358,508),(322,508),(300,485),(252,440)],
  'b7':[(296,448),(345,456),(390,448),(390,470),(365,492),(330,492),(296,468)]},
 'Alin':{
  'e1':[(313,366),(438,366),(438,385),(412,430),(390,470),(368,470),(340,440),(313,390)],
  'e5':[(330,412),(424,412),(424,434),(400,448),(372,448),(330,436)],
  'f7':[(318,388),(365,400),(395,395),(414,392),(414,412),(392,436),(362,436),(318,408)],
  'b7':[(352,414),(420,414),(420,428),(400,448),(376,448),(352,430)]},
 'Samsul':{
  'e2':[(222,440),(245,430),(292,446),(318,446),(385,434),(402,446),(407,495),(408,535),(392,552),(355,566),(275,566),(255,556),(228,554),(207,532),(211,505),(214,480)],
  'e5':[(236,478),(386,478),(386,506),(350,536),(292,536),(236,508)],
  'e8':[(240,468),(376,468),(376,504),(345,520),(290,520),(240,504)],
  'f2':[(284,452),(392,452),(392,480),(372,508),(360,532),(322,532),(284,510)],
  'f5':[(240,424),(275,424),(320,446),(408,450),(408,470),(385,505),(360,532),(320,532),(280,510),(240,465)]},
 'Joni':{
  'e6':[(198,452),(232,452),(262,478),(300,488),(356,484),(356,498),(335,522),(318,544),(276,544),(250,520),(225,490),(198,470)],
  'e7':[(228,466),(356,466),(356,480),(338,530),(318,572),(276,572),(245,530),(228,490)],
  'f4':[(232,484),(358,484),(358,528),(330,550),(288,550),(232,534)],
  'f1':[(284,470),(360,470),(360,500),(348,534),(284,540)],
  'f5':[(222,464),(250,464),(290,482),(358,476),(358,495),(335,535),(318,560),(280,560),(250,530),(222,490)]}
}
def poligon(uk,P):
    m=Image.new('L',uk,0);ImageDraw.Draw(m).polygon(P,fill=255);return np.asarray(m)>0
def beda_kulit(a,daerah):
    # Warna kulit = nilai tengah bagian terang di tepi daerah.
    tepi=daerah&~nd.binary_erosion(daerah,iterations=3);w=a[tepi][:,:3];t=w.sum(1);kulit=np.median(w[t>=np.percentile(t,50)],0);return np.abs(a[...,:3]-kulit).max(-1)
def isi(a,lubang):
    # Lubang diisi halus dari kulit di sekelilingnya (persamaan Laplace, dari kasar ke halus).
    y,x=np.where(lubang);y0,y1,x0,x1=max(0,y.min()-12),y.max()+13,max(0,x.min()-12),x.max()+13;q=a[y0:y1,x0:x1,:3].copy();h=lubang[y0:y1,x0:x1]
    i=nd.distance_transform_edt(h,return_distances=False,return_indices=True);q[h]=q[i[0][h],i[1][h]]
    for s in (24,12,6,3,1.5):
        for _ in range(6):
            b=np.dstack([nd.gaussian_filter(q[...,k],s) for k in range(3)]);q[h]=b[h]
    r=a.copy();r[y0:y1,x0:x1,:3]=np.where(h[...,None],q,a[y0:y1,x0:x1,:3]);return r
def buat(n):
    d=f'{AKAR}/{n}/potongan/';R=json.load(open(d+'rangka/rangka.json'))['kepala'];mx,my,rx,ry=R['mulut'];hasil={}
    for f,P in DAERAH[n].items():
        a=np.asarray(Image.open(d+f'kepala-{f}.png').convert('RGBA'),float);D=poligon((a.shape[1],a.shape[0]),P);b=beda_kulit(a,D)
        L=nd.binary_dilation((b>14)&D,iterations=6)&nd.binary_dilation(D,iterations=2);o=isi(a,L);hasil[f]=o;Image.fromarray(o.round().astype(np.uint8),'RGBA').save(d+f'kepala-{f}-polos.png')
    M={}
    for f in ('b1','b2','b3','b4','b5'):
        a=np.asarray(Image.open(d+f'kepala-{f}.png').convert('RGBA'),float);h,w=a.shape[:2];y,x=np.mgrid[:h,:w]+.5;e=np.hypot((x-mx)/rx,(y-my)/ry);b=beda_kulit(a,e<.9)
        l,k=nd.label(nd.binary_dilation((b>22)&(e<1.25),iterations=1));baik=[i for i in range(1,k+1) if (e[l==i]<.62).any() and e[l==i].max()<1.12]
        m=np.isin(l,baik);al=np.clip(nd.gaussian_filter(nd.binary_dilation(nd.binary_fill_holes(m),iterations=4).astype(float),1.6)*1.0,0,1);o=a.copy();o[...,3]=a[...,3]*al;M[f]=o;Image.fromarray(o.round().astype(np.uint8),'RGBA').save(d+f'mulut-{f}.png')
    return hasil,M,(mx,my,rx,ry)
if __name__=='__main__':
    A=sys.argv[1:];cek=[a for a in A if a.endswith('.jpg')];T=[a for a in A if a in DAERAH] or list(DAERAH);G=[]
    for n in T:
        H,M,(mx,my,rx,ry)=buat(n);print(n,len(H),'wajah polos')
        for f,o in H.items():
            for b in (None,'b1','b3','b5'):
                q=o.copy()
                if b:al=M[b][...,3:]/255;q[...,:3]=q[...,:3]*(1-al)+M[b][...,:3]*al
                im=Image.fromarray(q.round().astype(np.uint8),'RGBA');c=Image.new('RGBA',im.size,(110,130,170,255));c.alpha_composite(im);c=c.convert('RGB').crop((int(mx-150),int(my-150),int(mx+130),int(my+130))).resize((230,230),Image.LANCZOS);ImageDraw.Draw(c).text((5,5),f'{n} {f} {b or ""}',fill='red');G.append(c)
    if cek:
        C=Image.new('RGB',(8*232,-(-len(G)//8)*232))
        for i,g in enumerate(G):C.paste(g,(i%8*232,i//8*232))
        C.save(cek[0],quality=92)
