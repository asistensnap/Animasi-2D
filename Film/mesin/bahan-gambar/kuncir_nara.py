# Ujung kuncir Nara. Di gambar kepalanya kuncir itu terpotong lurus di garis bahu, jadi terlihat seperti digunting saat badannya condong. Di sini ujungnya dilukis meruncing.
#   python kuncir_nara.py      Hasil: potongan/menyatu/kepala-*.png (b, e dan s; wajah f tidak dipakai). Urutannya: leher_menyatu.py Nara, senyum_tipis.py Nara 343 416 440 476, mulut_tawa.py, lalu ini.
# Boleh dijalankan berulang: kepala yang ujungnya sudah meruncing dilewati.
import glob,os,numpy as np
from PIL import Image,ImageDraw
from potong import AKAR
S=4
def lengkung(p,n=24): # kurva halus lewat titik-titik
    p=np.array([2*np.array(p[0])-p[1]]+[np.array(q,float) for q in p]+[2*np.array(p[-1])-p[-2]],float);r=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n,endpoint=False):a,b,c,d=p[i-1:i+3];r.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return r+[p[-2]]
def garis(g,p,tebal): # tebal di pangkal, menipis di ujung
    for i,(x,y) in enumerate(p):r=(tebal[0]+(tebal[1]-tebal[0])*i/(len(p)-1))*S/2;g.ellipse([x*S-r,y*S-r,x*S+r,y*S+r],fill=GARIS)
for f in sorted(glob.glob(AKAR+'/Nara/potongan/menyatu/kepala-[bes]*.png')):
    im=Image.open(f).convert('RGBA');a=np.asarray(im);A=a[...,3]>128;bawah=lambda a,b:min((-np.where(A[:,x])[0].max(),x) for x in range(a,b) if A[480:,x].any());y0,x0=bawah(60,130);y0=-y0
    if y0>635:continue
    dx,dy=x0-83,y0-622;cy,cx=bawah(177+dx,197+dx);ex,ey=cx-185-dx,-cy-584-dy;w=lambda x,y:tuple(int(v) for v in np.median(a[y+dy-3:y+dy+4,x+dx-3:x+dx+4,:3].reshape(-1,3),0))+(255,);TERANG,GELAP,GARIS=w(105,596),w(145,588),(16,13,9,255)
    L=Image.new('RGBA',(im.width*S,im.height*S));g=ImageDraw.Draw(L);T=lambda P:[(x+dx,y+dy) for x,y in P]
    def helai(kiri,kanan,atas,warna,tk,tn): # kiri dan kanan: tepi dari pangkal sampai ujung; atas: garis sambungan ke rambut di atasnya, tanpa garis tepi
        a1,b1=lengkung(T(kiri)),lengkung(T(kanan));g.polygon([(x*S,y*S) for x,y in T(atas)+b1+a1[::-1]],fill=warna);garis(g,a1,tk);garis(g,b1,tn)
    G=lambda P:[(x+ex,y+ey) for x,y in P];helai(G([(187,576),(184.5,590),(178,606),(169,618)]),G([(202,566),(198,582),(187,602),(169,618)]),G([(188,572),(200,564)]),w(195+ex,564+ey),(3.6,1.2),(4.2,1.2))
    helai([(117,604),(118,622),(112,640),(101,656)],[(171.5,581),(165,600),(144,628),(101,656)],[(117,600),(170,580)],GELAP,(.8,1.2),(5,1.2))
    helai([(91,597),(87,614),(77,636),(62,652)],[(122,600),(116,618),(96,638),(62,652)],[(92,596),(121,600)],TERANG,(5,1.2),(2.2,1.2))
    L=L.resize(im.size,Image.LANCZOS);im.alpha_composite(L);im.save(f);print(os.path.basename(f),end=' ')
print('selesai')
