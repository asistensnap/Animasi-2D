# Merapikan sambungan leher badan dengan kepala: tepi atas leher pada pose memudar halus, tutup leher (elips) dibuang.
#   python leher_bersih.py Joni [periksa.jpg]     (gambar asli disalin sekali ke rangka/_asli-leher)
# Tanpa ini tampak garis tipis kekuningan di pangkal leher saat kepala bergerak.
import os,shutil,sys,numpy as np
from PIL import Image
AKAR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../tokoh-anime')
# turun = tinggi pertemuan garis leher dengan kerah belakang. batas = titik-titik garis: semua di atasnya dibuang. Tanpa batas dipakai tepi atas leher itu sendiri. x = rentang leher.
DATA={'Joni':{'sini':dict(x=(240,322),y=60,tepi=14,turun=30),'bangga':dict(x=(238,320),y=60,tepi=14,turun=28),'kuping':dict(x=(252,332),y=(150,250),tepi=14,turun=192),'masadepan':dict(x=(170,262),y=(125,215),tepi=14,turun=173),'kartu':dict(x=(246,364),y=60,batas=[(246,14),(258,30),(275,43),(300,52),(325,54),(345,51),(364,42)])}}
def rapikan(a,D,buang=3,halus=13):
    a=a.copy();al=a[...,3].astype(float);y0,y1=D['y'] if isinstance(D['y'],tuple) else (0,D['y'])
    for x in range(*D['x']):
        if x>=a.shape[1]:break
        if 'batas' in D:t=int(round(np.interp(x,*zip(*D['batas']))))
        else:
            q=np.where(al[y0:y1,x]>110)[0]
            if not len(q):continue
            t=y0+q[0];r,g,b=a[min(t+7,a.shape[0]-1),x,:3].astype(int)
            if not (r>g+15 and r>140 and g>90 and b>60):
                # Garis luar leher di kiri yang mencuat sendirian di atas kerah ikut dibuang; garis leher kepala yang dipakai.
                if x<D['x'][0]+D.get('tepi',0):z=D['turun'];al[y0:z,x]*=np.clip((np.arange(y0,z)-z+5)/5,0,1)
                continue
        al[:t+buang,x]=0 if t>y0 or 'batas' in D else al[:t+buang,x];n=halus-buang;s=np.arange(1,n+1)/(n+1);al[t+buang:t+halus,x]*=(s*s*(3-2*s))[:max(0,a.shape[0]-t-buang)]
    a[...,3]=al.round().astype(np.uint8);return a
if __name__=='__main__':
    n=sys.argv[1];d=f'{AKAR}/{n}/potongan/rangka/';u=d+'_asli-leher/';os.makedirs(u,exist_ok=True);G=[]
    for p,D in DATA[n].items():
        for f in (f'pose-{p}.png',f'pose-{p}-badan.png'):
            if not os.path.exists(d+f):continue
            if not os.path.exists(u+f):shutil.copyfile(d+f,u+f)
            a=np.asarray(Image.open(u+f).convert('RGBA'));b=rapikan(a,D);Image.fromarray(b).save(d+f);y0=D['y'][0] if isinstance(D['y'],tuple) else 0
            for z in (a,b):
                q=Image.fromarray(z).crop((D['x'][0]-40,y0,D['x'][0]+160,y0+130)).resize((400,260));o=Image.new('RGB',(400,260),(70,150,200));o.paste(q,(0,0),q);G.append(o)
            print(f,'jadi')
    if len(sys.argv)>2:
        C=Image.new('RGB',(4*404,-(-len(G)//4)*264))
        for i,g in enumerate(G):C.paste(g,(i%4*404,i//4*264))
        C.save(sys.argv[2],quality=92)
