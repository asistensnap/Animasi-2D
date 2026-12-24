# Tokoh utuh tanpa kepala dari lembar hijau, untuk tokoh yang belum punya pose lain (scene 3: Adit = Raka, Nara, Samsul memegang kerupuk).
#   python naskah_utuh.py [periksa.jpg]      Hasil: potongan/rangka/pose-<nama>.png, pose-<nama>-depan.png, pose.json
# Disejajarkan ke gambar berdiri asli (gambar-asli/pose.jpg, orang pertama), karena titik rangka.json = titik gambar itu dengan pinggiran 30.
import json,os,sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.signal import fftconvolve
from potong import baca,kunci,komponen,AKAR
from badan_utuh import potongan
# lembar: tokoh, daftar (nama pose, daerah acuan yang disamakan [x0,y0,x1,y1] dalam titik rangka, kemiringan badan yang dicoba)
BADAN={'Raka':[120,250,360,760],'Nara':[110,290,330,760],'Samsul':[150,250,480,760]}
LEHER={'Nara':[140,285,300,350]}
# Badan yang condong: kepala dipindah ke atas lehernya (titik rangka).
GESER={('Nara','naskah-tawa'):(-14.8,0)}
LEMBAR={
 'adit-naskah':('Raka',[('naskah',0),('naskah-muka',0),('naskah-turun',0)]),
 'nara-naskah':('Nara',[('naskah',0),('naskah-turun',0),('naskah-tawa',1)]),
 'samsul-kerupuk':('Samsul',[('kerupuk',0),('kerupuk-turun',0)]),
}
def acuan(n):
    w,al=kunci(baca(f'{AKAR}/{n}/gambar-asli/pose.jpg'));lb,besar,_=komponen(al,9000);k=sorted(sorted(besar,key=lambda k:-k['luas'])[:4],key=lambda k:k['x0'])[0];y,x=k['y0']-30,k['x0']-30
    s=np.s_[max(0,y):k['y1']+30,max(0,x):k['x1']+30];return w[s],al[s],(max(0,x)-x,max(0,y)-y)
abu=lambda w,al:(w@np.array([.3,.59,.11],np.float32))*al+150*(1-al)
def ubah(a,s):return np.asarray(Image.fromarray(a.astype(np.float32)).resize((round(a.shape[1]*s),round(a.shape[0]*s)),Image.BILINEAR))
def cari(ref,kotak,w,al,skala):
    # NCC: potongan acuan (kerah sampai pinggang) dicari di gambar baru pada beberapa skala.
    x0,y0,x1,y1=kotak;n=2;R=ubah(ref[y0:y1,x0:x1],1/n);R=R-R.mean();r=np.sqrt((R*R).sum());baik=(-1,)
    for s in skala:
        G=ubah(abu(w,al),s/n);
        if G.shape[0]<R.shape[0] or G.shape[1]<R.shape[1]:continue
        c=fftconvolve(G,R[::-1,::-1],'valid');o=np.ones_like(R);m=fftconvolve(G,o,'valid')/R.size;v=np.sqrt(np.maximum(fftconvolve(G*G,o,'valid')-m*m*R.size,1));q=c/(v*r);i=np.unravel_index(q.argmax(),q.shape)
        if q[i]>baik[0]:baik=(float(q[i]),float(s),x0-i[1]*n,y0-i[0]*n)
    return baik # nilai, skala, geser X, geser Y: titik rangka = skala*titik gambar + geser
if __name__=='__main__':
    cek=[a for a in sys.argv[1:] if a.endswith('.jpg')];C=[]
    for p,(n,isi) in LEMBAR.items():
        if not os.path.exists(f'{AKAR}/_lembar-bersama/{p}.jpg'):print('belum ada',p);continue
        rw,ra,g=acuan(n);ref=abu(rw,ra);d=f'{AKAR}/{n}/potongan/rangka/';B=json.load(open(d+'rangka.json',encoding='utf8'))['badan'];J=json.load(open(d+'pose.json')) if os.path.exists(d+'pose.json') else {}
        for (nama,leher),(w,al) in zip(isi,potongan(p,len(isi))):
            magenta=np.clip((np.minimum(w[...,0],w[...,2])-w[...,1]-60)/90,0,1)*(al>.3);depan=None
            if (magenta>.5).sum()>9000: # kepala pengganti berwarna ungu: dibuang beserta garisnya. Kertas dan tangan di depannya jadi lapisan depan.
                m=nd.binary_closing(magenta>.5,iterations=2);tepi=nd.binary_dilation(m,iterations=7);gelap=(w.max(2)<110)|(magenta>.05);l,k=nd.label(tepi&(gelap|m));buang=np.isin(l,np.unique(l[m]))
                yk=np.where((w.min(2)>225)&(al>.9)&(np.arange(al.shape[0])[:,None]<al.shape[0]*.35));kx0,ky0=np.percentile(yk[1],.5),np.percentile(yk[0],.5);buang&=~((np.arange(al.shape[1])[None]>kx0-5)&(np.arange(al.shape[0])[:,None]>ky0-5))
                al=al*(1-nd.gaussian_filter(nd.binary_dilation(buang,iterations=1).astype(np.float32),.7)*(~((np.arange(al.shape[1])[None]>kx0-5)&(np.arange(al.shape[0])[:,None]>ky0-5))));w=np.where((magenta>.05)[...,None],w.min(2,keepdims=True)*.25,w);print('  kertas mulai',kx0,ky0)
                atas=np.arange(al.shape[0])[:,None]<al.shape[0]*.45;ungu=np.minimum(w[...,0],w[...,2])-w[...,1];w=np.where((atas&(ungu>5))[...,None],w[...,1:2],w) # pinggiran ungu jadi abu-abu
                padat=nd.binary_dilation(nd.binary_opening(al>.6,iterations=3),iterations=3);al=np.where(atas&~padat,0,al) # garis tipis bekas kepala pengganti
                l,k=nd.label((w.min(2)>215)&(al>.9)&atas);q=l==1+int(np.argmax(nd.sum(l>0,l,range(1,k+1))));yy,xx=np.where(q);from PIL import ImageDraw
                sudut=[(xx[i],yy[i]) for i in((xx+yy).argmin(),(xx-yy).argmax(),(xx+yy).argmax(),(xx-yy).argmin())];mx,my=np.mean(sudut,0);sudut=[(x+(4 if x>mx else -4),y+(4 if y>my else -4)) for x,y in sudut]
                t=Image.new('L',(al.shape[1],al.shape[0]));ImageDraw.Draw(t).polygon([tuple(map(float,s)) for s in sudut],fill=255);depan=al*nd.gaussian_filter(np.asarray(t,np.float32)/255,.7);print('  sudut kertas',sudut)
            v=cari(ref,LEHER[n] if leher else BADAN[n],w[:al.shape[0]*2//5] if leher else w,al[:al.shape[0]*2//5] if leher else al,[1.] if leher else np.arange(.94,1.08,.01));q,s,tx,ty=v
            tx+=GESER.get((n,nama),(0,0))[0];ty+=GESER.get((n,nama),(0,0))[1]
            sol=np.where((al>.5).any(1))[0][-1];x=np.where((al[int(sol-.10*al.shape[0]):sol+1]>.5).any(0))[0]
            Image.fromarray(np.dstack([w,al*255]).clip(0,255).round().astype(np.uint8)).save(d+f'pose-{nama}.png',compress_level=3)
            J[nama]={**{k:v for k,v in J.get(nama,{}).items() if k=='depan'},**dict(s=round(s/B['s'],4),dx=round((tx-B['pos'][0])/B['s'],1),dy=round((ty-B['pos'][1])/B['s'],1),w=al.shape[1],h=al.shape[0],utuh=True,tapak=[float((x[0]+x[-1])/2),float(sol)])}
            if depan is not None:Image.fromarray(np.dstack([w,depan*255]).clip(0,255).round().astype(np.uint8)).save(d+f'pose-{nama}-depan.png',compress_level=3);J[nama]['depan']=True
            print(n,nama,'cocok %.3f'%q,J[nama],flush=True);C.append((n,nama,w,al,s,tx,ty,rw,ra))
        json.dump(J,open(d+'pose.json','w'),indent=1)
    if cek:
        im=Image.new('RGB',(480*len(C),1560),(150,165,190))
        for i,(n,nama,w,al,s,tx,ty,rw,ra) in enumerate(C):
            K=json.load(open(f'{AKAR}/{n}/potongan/rangka/rangka.json',encoding='utf8'))['kepala'];q=Image.new('RGBA',(700,1560));a=Image.fromarray(np.dstack([w,al*255]).clip(0,255).astype(np.uint8));a=a.resize((round(a.width*s),round(a.height*s)));q.alpha_composite(a,(max(0,round(tx)+60),max(0,round(ty))),(max(0,-round(tx)-60),max(0,-round(ty))))
            h=Image.open(f'{AKAR}/{n}/potongan/kepala-b1.png').convert('RGBA');h=h.resize((round(h.width*K['s']),round(h.height*K['s'])));h.putalpha(h.getchannel('A').point(lambda v:v*6//10));q.alpha_composite(h,(round(K['pos'][0])+60,round(K['pos'][1])));im.paste(q.crop((0,0,480,1560)),(480*i,0),q.crop((0,0,480,1560)))
        im.save(cek[0],quality=90)
