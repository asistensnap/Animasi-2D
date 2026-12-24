# Pose utuh pengganti untuk scene 3 (setelah masukan pengguna 23 Des): lengan Adit yang sama kiri dan kanan, kerupuk Samsul yang kecil, sapu yang digenggam Bu Yati.
#   python pose_scene3.py [periksa.jpg]      Hasil: potongan/rangka/pose-<nama>.png, -depan.png, pose.json. Sesudahnya jalankan leher_menyatu.py Raka Samsul
# Lengan, tangan dan benda yang dipegang selalu satu gambar dengan badannya. Jangan menempel lengan dari pose lain di atas badan: sikunya tidak pernah pas.
import json,sys,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from potong import AKAR
from badan_utuh import potongan
from naskah_utuh import acuan,abu,cari,BADAN
LANTAI_RAKA,LEHER_RAKA=1472,244.7 # sol sepatu dan tengah leher kepala Adit, titik rangka
def bersihHijau(w,al): # sisa hijau di sela benda (lidi sapu) dan pinggirannya
    r,g,b=w[...,0],w[...,1],w[...,2];m=np.maximum(r,b);h=(g>m+6)&(al>0);dalam=nd.binary_erosion(al>.98,iterations=3);w=w.copy();w[...,1]=np.where(h&~dalam,m,g);return w
def lidiCokelat(w,al): # latar hijau yang terkurung di sela lidi dijadikan cokelat lidi; hanya di kipas sapunya, bajunya yang hijau tidak disentuh
    q=Image.new('L',(w.shape[1],w.shape[0]),0);ImageDraw.Draw(q).polygon([(405,0),(636,0),(636,140),(500,315),(442,385),(393,372),(402,270)],fill=255);r,g,b=w[...,0],w[...,1],w[...,2]
    L=np.minimum(.3*r+.59*g+.11*b,112);h=(np.asarray(q)>0)&(al>0)&((g>.87*r)|(b>.80*r))&(np.maximum(np.maximum(r,g),b)>46);w=w.copy()
    for i,k in enumerate((1.22,.93,.64)):w[...,i]=np.where(h,L*k,w[...,i])
    return w
def pasang(n,nama,w,al,s,tx,ty,depan=None):
    d=f'{AKAR}/{n}/potongan/rangka/';B=json.load(open(d+'rangka.json',encoding='utf8'))['badan'];J=json.load(open(d+'pose.json',encoding='utf8'))
    sol=np.where((al>.5).any(1))[0][-1];x=np.where((al[int(sol-.10*al.shape[0]):sol+1]>.5).any(0))[0]
    J[nama]=dict(s=round(s/B['s'],4),dx=round((tx-B['pos'][0])/B['s'],1),dy=round((ty-B['pos'][1])/B['s'],1),w=al.shape[1],h=al.shape[0],utuh=True,tapak=[float((x[0]+x[-1])/2),float(sol)])
    P=lambda a,f:Image.fromarray(np.dstack([w,a*255]).clip(0,255).round().astype(np.uint8)).save(d+f,compress_level=3)
    P(al,f'pose-{nama}.png')
    if depan is not None:P(depan,f'pose-{nama}-depan.png');J[nama]['depan']=True
    json.dump(J,open(d+'pose.json','w',encoding='utf8'),ensure_ascii=False,indent=1);print(n,nama,J[nama],flush=True);C.append((n,nama,w,al,s,tx,ty))
if __name__=='__main__':
    C=[]
    # Adit menghadap depan: skala sama untuk ketiganya, disejajarkan dengan sol sepatu dan tengah leher.
    s=1.02
    for (nama,tengah),(w,al) in zip([('depan-dada',227.5),('depan-muka',231),('depan-turun',227.5)],potongan('adit-naskah-depan',3)):
        depan=None;al=al.copy()
        if nama=='depan-muka': # kepala pengganti (ungu) seluruhnya di atas tepi atas kertas
            putih=(w.min(2)>225)&(al>.95);l,k=nd.label(putih);q=l==1+int(np.argmax(nd.sum(putih,l,range(1,k+1))));yy,xx=np.where(q);sudut=[(xx[i],yy[i]) for i in((xx+yy).argmin(),(xx-yy).argmax(),(xx+yy).argmax(),(xx-yy).argmin())]
            mx,my=np.mean(sudut,0);sudut=[(x+(3.5 if x>mx else -3.5),y+(3.5 if y>my else -3.5)) for x,y in sudut];T=Image.new('L',(al.shape[1]*4,al.shape[0]*4));ImageDraw.Draw(T).polygon([(x*4+2,y*4+2) for x,y in sudut],fill=255);T=np.asarray(T.resize((al.shape[1],al.shape[0]),Image.BOX),np.float32)/255
            (ax,ay),(bx,by)=sudut[0],sudut[1];X,Y=np.meshgrid(np.arange(al.shape[1]),np.arange(al.shape[0]));garis=ay+(X-ax)/(bx-ax)*(by-ay);atas=np.clip(Y+.5-garis,0,1);al=al*atas
            ungu=np.minimum(w[...,0],w[...,2])-w[...,1];w=np.where(((ungu>4)&(Y<garis+14))[...,None],w[...,1:2],w);depan=al*T;print('  sudut kertas',[(round(a),round(b)) for a,b in sudut])
        sol=np.where((al>.5).any(1))[0][-1];pasang('Raka',nama,w,al,s,LEHER_RAKA-tengah*s,LANTAI_RAKA-sol*s,depan)
        if nama=='depan-dada':W=al.shape[1];pasang('Raka',nama+'-cermin',w[:,::-1],al[:,::-1],s,LEHER_RAKA-(W-1-tengah)*s,LANTAI_RAKA-sol*s) # untuk arah:-1: sakunya tetap di sisi yang sama
    rw,ra,_=acuan('Samsul');ref=abu(rw,ra)
    for nama,(w,al) in zip(['kerupuk-kecil','kerupuk-kecil-turun'],potongan('samsul-kerupuk-kecil',2)):
        q,s,tx,ty=cari(ref,BADAN['Samsul'],w,al,np.arange(.94,1.08,.01));print('cocok %.3f'%q);pasang('Samsul',nama,w,al,s,tx,ty)
    # Bu Yati: disejajarkan lewat ujung kerah dan kancing pertama pada pose sapu yang lama.
    w,al=potongan('yati-sapu-lidi',2)[0];w=lidiCokelat(bersihHijau(w,al),al);B=json.load(open(AKAR+'/BuYati/potongan/rangka/rangka.json',encoding='utf8'))['badan'];s=.99*B['s'];pasang('BuYati','sapu-lidi',w,al,s,B['pos'][0]+(259.6-281.4*.99)*B['s'],B['pos'][1]+(150-361*.99)*B['s'])
    if len(sys.argv)>1:
        im=Image.new('RGB',(640*len(C),1100),(150,165,190))
        for i,(n,nama,w,al,s,tx,ty) in enumerate(C):
            K=json.load(open(f'{AKAR}/{n}/potongan/rangka/rangka.json',encoding='utf8'))['kepala'];q=Image.new('RGBA',(640,1700));a=Image.fromarray(np.dstack([w,al*255]).clip(0,255).astype(np.uint8));a=a.resize((round(a.width*s),round(a.height*s)));L=Image.new('RGBA',q.size);L.paste(a,(round(tx)+60,round(ty)+40));q.alpha_composite(L)
            h=Image.open(f'{AKAR}/{n}/potongan/kepala-b1.png').convert('RGBA');h=h.resize((round(h.width*K['s']),round(h.height*K['s'])));h.putalpha(h.getchannel('A').point(lambda v:v*6//10));L=Image.new('RGBA',q.size);L.paste(h,(round(K['pos'][0])+60,round(K['pos'][1])+40));q.alpha_composite(L);q=q.crop((0,0,640,1100));im.paste(q,(640*i,0),q)
        im.save(sys.argv[1],quality=90)
