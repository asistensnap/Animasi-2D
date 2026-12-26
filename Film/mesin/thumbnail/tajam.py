# Pertajam gambar yang dibesarkan tanpa garis tepi palsu: hasil dibatasi warna terang dan gelap di sekitarnya. tajam.py tuju skala asal...
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
tuju,skala=sys.argv[1],float(sys.argv[2])
for p in sys.argv[3:]:
    im=Image.open(p).convert('RGBA');a=np.asarray(im).astype(np.float32)
    if skala>1:
        q=a.copy();q[...,:3]*=q[...,3:]/255;w,h=round(im.width*skala),round(im.height*skala);b=np.dstack([np.asarray(Image.fromarray(q[...,k]).resize((w,h),Image.LANCZOS)) for k in range(4)]).clip(0,255)
    else:
        b=a.copy();b[...,:3]*=b[...,3:]/255
    s=float(os.environ.get('LEBAR','2.2'));kuat=float(os.environ.get('KUAT','1.3'));u=int(round(s*1.4))*2+1
    for k in range(4):
        z=b[...,k]
        for _ in range(2):
            lo,hi=nd.minimum_filter(z,u),nd.maximum_filter(z,u);z=np.clip(z+kuat*(z-nd.gaussian_filter(z,s)),lo,hi)
        b[...,k]=z
    al=b[...,3:];b[...,:3]=np.where(al>0,b[...,:3]*255/np.maximum(al,1),0);Image.fromarray(b.clip(0,255).astype(np.uint8)).save(os.path.join(tuju,os.path.basename(p)),compress_level=1);print(os.path.basename(p),b.shape[1],b.shape[0],flush=True)
