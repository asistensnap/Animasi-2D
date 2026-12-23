# Memotong gambar "tokoh duduk di kursi" dari lembar berlatar hijau dan menyelaraskannya dengan gambar kursi lain
# (kursi harus sama persis letaknya, sehingga kursi tidak loncat saat gambar berganti).
#   python kursi_selaras.py joni-kursi-tengah-m2 kursi-berdua kursi-Joni [periksa.jpg]
# Yang dicocokkan adalah sandaran kursi (bagian atas), karena tidak tertutup orang. Mencetak juga pusat pinggang tokoh.
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
from potong import AKAR
from badan_utuh import potongan
P=AKAR+'/../bahan/properti/'
def kot(m):y,x=np.where(m);return x.min(),x.max(),y.min(),y.max()
def geser(q,dx,dy,bentuk):
    z=np.zeros(bentuk,q.dtype);y0,x0=max(0,dy),max(0,dx);p=q[max(0,-dy):,max(0,-dx):];h=min(z.shape[0]-y0,p.shape[0]);v=min(z.shape[1]-x0,p.shape[1]);z[y0:y0+h,x0:x0+v]=p[:h,:v];return z
if __name__=='__main__':
    lembar,acuan,hasil=sys.argv[1:4]
    w,al=potongan(lembar,1)[0];im=Image.fromarray(np.dstack([w,al*255]).clip(0,255).round().astype(np.uint8));B=Image.open(P+acuan+'.png');b=np.asarray(B)[...,3]>128
    A,Q=kot(al>.5),kot(b);s0=(Q[3]-Q[2])/(A[3]-A[2]);RY,RX=300,430;R=b[:RY,:RX];baik=None
    for langkah,jang,k0,x0,y0 in ((3,30,s0,0,0),(1,3,None,None,None)):
        if k0 is None:_,k0,x0,y0=baik
        for k in np.arange(k0-.05,k0+.05,.004) if langkah>1 else np.arange(k0-.004,k0+.0041,.001):
            q=np.asarray(im.getchannel('A').resize((round(im.width*k),round(im.height*k))))>128
            for dy in range(y0-jang,y0+jang+1,langkah):
                for dx in range(x0-jang,x0+jang+1,langkah):
                    e=(geser(q[:RY+80,:RX+80],dx,dy,(RY,RX))!=R).mean()
                    if baik is None or e<baik[0]:baik=(e,k,dx,dy)
    e,k,dx,dy=baik;print('beda',round(e*100,2),'% skala',round(k,4),'geser',dx,dy)
    q=np.asarray(im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS));W=max(B.width,q.shape[1]+dx+4);H=max(B.height,q.shape[0]+dy+4);o=np.zeros((H,W,4),np.uint8);
    for c in range(4):o[...,c]=geser(q[...,c],dx,dy,(H,W))
    # pusat pinggang: bidang kulit paling atas
    r,g,u,a=[o[...,i].astype(int) for i in range(4)];kulit=(r>225)&(r-g>45)&(r-g<90)&(g>150)&(u>120)&(a>200);kulit[int(H*.5):]=0;lb,n=nd.label(kulit)
    if n:
        i=1+np.argmax(nd.sum(kulit,lb,range(1,n+1)));y,x=np.where(lb==i);print('pinggang: tengah',round((x.min()+x.max())/2),round((y.min()+y.max())/2),'lebar',x.max()-x.min())
    O=Image.fromarray(o);O.save(P+hasil+'.png');print(O.size)
    if len(sys.argv)>4:
        c=Image.new('RGB',(W*3,H),(150,90,140));c.paste(B,(0,0),B);c.paste(O,(W,0),O);c.paste(B,(2*W,0),B);t=O.copy();t.putalpha(t.getchannel('A').point(lambda v:v//2));c.paste(t,(2*W,0),t);c.resize((c.width//2,c.height//2)).save(sys.argv[4])
