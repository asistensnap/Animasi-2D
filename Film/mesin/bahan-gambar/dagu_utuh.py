# Menjaga garis dagu saat leher kepala dihapus di atas kerah (tokoh berdagu bulat yang dagunya menutupi kerah, seperti Samsul).
#   python dagu_utuh.py Samsul [periksa.jpg]
# Hasil: rangka/dagu-<ekspresi>.png, putih = selalu digambar. Ujung leher di kiri dan kanan dibuang lewat rangka/leher.png.
import glob,json,os,sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
AKAR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../tokoh-anime')
# x = lebar dagu yang dicari garisnya, y = batas tinggi garisnya, ujung = buang leher di luar (x kiri, x kanan) mulai tinggi y
DATA={'Samsul':dict(x=(185,440),y=(540,612),ujung=(138,424,538))}
def garis(a,D):
    # Titik bawah garis gelap dagu tiap kolom, lalu lengkung halus yang mengikuti sebagian besar titiknya.
    g=(a[...,:3].max(-1)<105)&(a[...,3]>200);P=[]
    for x in range(*D['x']):
        y=np.where(g[D['y'][0]:D['y'][1],x])[0]
        if len(y)>=3:P.append((x,D['y'][0]+y.max()))
    P=np.array(P,float);baik=None;r=np.random.default_rng(1)
    for _ in range(400):
        q=P[r.choice(len(P),3,replace=False)]
        if np.ptp(q[:,0])<60:continue
        k=np.polyfit(q[:,0],q[:,1],2)
        if not -.006<k[0]<-.0008:continue
        e=np.abs(np.polyval(k,P[:,0])-P[:,1])<2.5
        if baik is None or e.sum()>baik.sum():baik=e
    return np.polyfit(P[baik,0],P[baik,1],3 if baik.sum()>90 else 2),P[baik]
if __name__=='__main__':
    n=sys.argv[1];D=DATA[n];d=f'{AKAR}/{n}/potongan/';G=[]
    for p in sorted(glob.glob(d+'kepala-*.png')):
        f=os.path.basename(p)[7:-4]
        if f.endswith('-polos'):continue
        a=np.asarray(Image.open(p).convert('RGBA'),float);h,w=a.shape[:2];k,B=garis(a,D);x=np.arange(w);x0,x1=B[:,0].min(),B[:,0].max()
        # Di luar titik yang ditemukan, lengkung diteruskan sebagai parabola lewat puncaknya.
        q=np.polyfit(B[:,0],B[:,1],2);c=np.where((x>=x0)&(x<=x1),np.polyval(k,x),np.polyval(q,x));y=np.arange(h)[:,None]
        m=np.clip((c[None]+1.5-y)/1.5,0,1)*(c[None]>D['y'][0]-60)*np.clip((x-150)/16,0,1)*np.clip((452-x)/10,0,1);m*=y>470
        Image.fromarray((m*255).round().astype(np.uint8)).save(d+f'rangka/dagu-{f}.png');print(f,int(x0),int(x1),round(float(c[330]),1),end=' | ')
        o=np.full((h,w,3),(110,130,170),float);al=a[...,3:]/255;o=o*(1-al)+a[...,:3]*al;o=o*(.35+.65*m[...,None]);G.append(Image.fromarray(o.astype(np.uint8)).crop((60,400,w-20,h)).resize((300,180)))
    T=np.asarray(Image.open(d+'rangka/leher.png').convert('L'),float);h,w=T.shape;x=np.arange(w);y=np.arange(h)[:,None];kiri,kanan,yy=D['ujung'];luar=((x<kiri)|(x>kanan))*np.clip((y-yy)/6,0,1);Image.fromarray((T*(1-luar)).round().astype(np.uint8)).save(d+'rangka/leher.png')
    J=json.load(open(d+'rangka/rangka.json'));L=J['kepala']['leher'];J['kepala']['leher']=[0,w-1,min(L[2],yy+60),L[3]];json.dump(J,open(d+'rangka/rangka.json','w'),indent=1);print('leher lama',L)
    if len(sys.argv)>2:
        C=Image.new('RGB',(6*302,-(-len(G)//6)*182))
        for i,g in enumerate(G):C.paste(g,(i%6*302,i//6*182))
        C.save(sys.argv[2],quality=90)
