import numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
import os
B=os.environ.get('K','.runtime/kerja/thumbnail/')+'besar/'
def hapus(f,kotak,keluar=None):
    a=np.asarray(Image.open(B+f+'.png').convert('RGBA')).copy()
    for x0,y0,x1,y1 in kotak:a[y0:y1,x0:x1,3]=0
    Image.fromarray(a).save(B+(keluar or f+'-bersih')+'.png')
hapus('yati-kaget',[(1126,737,1182,754)]);hapus('yati-sedih',[(1299,743,1348,760)])
q=np.asarray(Image.open(B+'nara-hati.png').convert('RGBA')).astype(np.float32);q[628:642,388:403,3]=0;m=q[...,3:]/255;p=q[...,:3]*m
d=np.dstack([nd.median_filter(p[...,k],11) for k in range(3)]);tepi=nd.gaussian_gradient_magnitude(p.mean(2),2.2);w=nd.gaussian_filter(np.clip((tepi-6)/9,0,1),1.5)[...,None];p=d*(1-w)+p*w
Image.fromarray(np.dstack([np.where(m>0,p/np.maximum(m,1/255),0).clip(0,255),q[...,3]]).astype(np.uint8)).save(B+'nara-hati-bersih.png')
