# Kalender scene 5B "Film pertama": Juni sampai Desember 2026 ditulis di kertas kosong, tiap hari dicoret dengan pena biru yang tergantung di sampingnya.
#   python kalender_scene5.py            -> Film/latar-anime/kalender-dicoret.jpg
# Hari dan tanggalnya dihitung dari kalender sebenarnya (1 Juni 2026 = Senin). Dicoret sampai AKHIR, tanggal sesudahnya masih bersih.
import calendar,datetime,random
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
D='D:/Animasi 2D/Film/latar-anime/';AKHIR=datetime.date(2026,12,24);K=2
BULAN=['Juni','Juli','Agustus','September','Oktober','November','Desember']
def main():
    A=Image.open(D+'kalender-kosong.jpg').convert('RGB');W,H=A.size;R=random.Random(5)
    T=Image.new('RGBA',(W*K,H*K),(0,0,0,0));g=ImageDraw.Draw(T);C=Image.new('L',(W*K,H*K),0);p=ImageDraw.Draw(C)
    F=lambda n,b=True:ImageFont.truetype('C:/Windows/Fonts/'+('segoeprb.ttf' if b else 'segoepr.ttf'),n*K)
    HITAM=(52,40,34,255);MERAH=(176,44,36,255);tulis=lambda x,y,s,f,w:g.text((x*K,y*K),s,font=f,fill=w,anchor='mm')
    tulis(1305,318,'2026',F(58),HITAM)
    x0,y0,lb,tb,sx,sy=662,372,330,440,40.5,47  # sudut kiri atas, lebar dan tinggi satu bulan, jarak antar hari dan antar minggu
    for i,nama in enumerate(BULAN):
        X,Y=x0+(i%4)*lb,y0+i//4*tb;m=6+i;tengah=X+sx*3+8
        tulis(tengah,Y+20,nama,F(37),HITAM)
        for j,h in enumerate('MSSRKJS'):tulis(X+8+j*sx,Y+70,h,F(22),MERAH if j==0 else HITAM)
        g.line([((X-10)*K,(Y+91)*K),((X+16+6*sx)*K,(Y+90)*K)],fill=(52,40,34,150),width=2*K)
        for r,minggu in enumerate(calendar.Calendar(6).monthdatescalendar(2026,m)):
            for j,d in enumerate(minggu):
                if d.month!=m:continue
                x,y=X+8+j*sx,Y+116+r*sy;tulis(x,y,str(d.day),F(23),MERAH if j==0 else HITAM)
                if d>AKHIR:continue
                for s in(1,-1): # dua goresan tangan, tidak pernah persis sama
                    a,b=15+R.uniform(-1.5,2.5),15+R.uniform(-2,2.5);ox,oy=R.uniform(-1.6,1.6),R.uniform(-1.6,1.6);l=R.uniform(-1.6,1.6)
                    P=[((x+ox+t*a+l*(1-t*t))*K,(y+oy+s*t*b+l*(1-t*t))*K) for t in np.linspace(-1,1,9)];p.line(P,fill=235,width=int(3.4*K),joint='curve')
    T=T.resize((W,H),Image.LANCZOS);C=C.resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(.5))
    a=np.asarray(A,float)/255
    for lapis,warna in((np.asarray(T,float)/255,None),(np.asarray(C,float)/255,np.array([38,66,150])/255)):
        al=(lapis[...,3] if warna is None else lapis)[...,None];w=lapis[...,:3] if warna is None else warna;a=a*(1-al)+(a*.18+w*.82*(a.mean(2,keepdims=True)*.45+.62))*al # tinta ikut terang gelapnya kertas
    Image.fromarray((np.clip(a,0,1)*255).round().astype(np.uint8)).save(D+'kalender-dicoret.jpg',quality=94);print('kalender-dicoret.jpg')
main()
