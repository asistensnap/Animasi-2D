# Wajah bicara tanpa mulut dan tanpa bayangan bibir bawah, dasar untuk mulut yang dilukis boneka.mjs (p.lukisMulut).
#   python mulut_lukis.py Sutradara      Hasil: potongan/menyatu/kepala-<wajah>-bicara.png dan mulutLukis di rangka.json
# hapus = kotak [x0,y0,x1,y1] titik gambar kepala yang diisi lurus dari kulit di atas dan di bawahnya.
import json,sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
from potong import AKAR
D={'Sutradara':dict(wajah={'b1':[(298,476,414,493),(336,499,396,519)],'b7':[(298,477,414,493),(336,499,396,521)]},lukis=dict(x=357,y=482,atas=469.5,bayang=[366.5,504,20]))}
for n in sys.argv[1:] or D:
    d=f'{AKAR}/{n}/potongan/'
    for f,K in D[n]['wajah'].items():
        a=np.asarray(Image.open(d+f'menyatu/kepala-{f}.png').convert('RGBA')).astype(np.float32)
        for x0,y0,x1,y1 in K:
            A=np.median(a[y0-2:y0+1,x0:x1,:3],0);B=np.median(a[y1:y1+3,x0:x1,:3],0);A,B=[nd.gaussian_filter1d(nd.median_filter(q,(25,1),mode='nearest'),6,axis=0,mode='nearest') for q in(A,B)]
            t=((np.arange(y0,y1)-y0+.5)/(y1-y0))[:,None,None];isi=A[None]*(1-t)+B[None]*t;m=np.zeros(a.shape[:2],np.float32);m[y0+1:y1-1,x0+3:x1-3]=1;m=nd.gaussian_filter(m,1.1)[y0:y1,x0:x1,None]
            a[y0:y1,x0:x1,:3]=a[y0:y1,x0:x1,:3]*(1-m)+isi*m
        Image.fromarray(a.clip(0,255).round().astype(np.uint8)).save(d+f'menyatu/kepala-{f}-bicara.png')
    p=d+'rangka/rangka.json';t=open(p,encoding='utf8').read();R=json.loads(t);R['kepala']['mulutLukis']=D[n]['lukis'];ind=1 if t.startswith('{\n ') else None
    open(p,'w',encoding='utf8').write(json.dumps(R,ensure_ascii=False,indent=ind));print(n,'selesai')
