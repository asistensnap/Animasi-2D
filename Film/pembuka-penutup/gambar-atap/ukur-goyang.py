# geser tiap kotak terhadap gambar pertama (titik), dan getarnya (beda dari gerak yang dihaluskan)
import sys;sys.path.insert(0,'D:/Animasi 2D/.runtime/kerja/alat-cv')
import cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.ndimage import gaussian_filter1d as G
cv2.setNumThreads(1);pola,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
K={'tandon jingga':(240,170,240,240),'tandon biru':(560,230,190,60),'pipa kiri':(400,560,90,200),'lantai kiri':(300,820,300,120),'tembok':(500,680,160,90),'jemur merah':(200,520,180,210),'jemur ungu':(1230,350,110,190),'jemur hijau':(1500,230,120,170),'sandal kiri':(660,920,120,70),'sandal kanan':(1050,910,130,60),'sarung':(740,720,400,200),'perut kaus':(760,560,360,100),'muka':(880,280,150,190),'rambut':(860,200,180,70),'kucing badan':(1490,760,130,130),'kucing kepala':(1475,625,125,115)}
def baca(i):return cv2.imdecode(np.fromfile(pola%i,np.uint8),0).astype(np.float32)
with ThreadPoolExecutor(4) as e:A=list(e.map(baca,range(a,b+1)))
for n,(x,y,w,h) in K.items():
    W=cv2.createHanningWindow((w,h),cv2.CV_32F);k=[f[y:y+h,x:x+w] for f in A];s=np.array([(0,0)]+[cv2.phaseCorrelate(p,q,W)[0] for p,q in zip(k,k[1:])]);t=s.cumsum(0);g=t-G(t,4,axis=0);d=np.abs(np.diff(s,axis=0))
    print(f'{n:14s} rentang x {np.ptp(t[:,0]):5.1f} y {np.ptp(t[:,1]):5.1f} | getar {np.sqrt((g**2).mean()):.3f} | langkah paling besar {np.abs(s).max():.2f} | patah {np.percentile(d,98):.2f}')
