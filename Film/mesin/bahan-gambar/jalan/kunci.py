# Geser tiap bingkai supaya telapak yang menapak diam di lantai, dan buang satu putaran langkah (35 disambung ke 64, posenya sama).
import json,numpy as np,os
from PIL import Image
from scipy.ndimage import shift
from concurrent.futures import ThreadPoolExecutor
L=json.load(open('lacak2.json'));V={int(k):x for k,x in L['v'].items()}
V.update({18:-8.5,19:-8,32:-10,33:-9.5,34:-9,71:-6.2,77:-2,64:-9,15:-9.2,14:-8.4}) # tertutup kaki lain: diisi dari tumit yang diukur
U=list(range(0,35))+list(range(64,96)) # 35 = 64 (pose sama)
X=[0.];Y=[0.]
for a,b in zip(U,U[1:]):
    if b==64:X.append(X[-1]-V[34]-L['sambung']+V[64]);Y.append(-L['dy'])
    else:X.append(X[-1]-V[a]);Y.append(Y[-1])
# beda tinggi sambungan dilebur perlahan supaya akhir tetap di lantai yang sama
Y=[y*max(0,1-(i-35)/14) if i>=35 else 0 for i,y in enumerate(Y)]
json.dump(dict(U=U,X=X,Y=Y),open('kunci3.json','w'));print(len(U),'bingkai; geser',np.round(X[::5],0),X[-1])
def G(f):return np.asarray(Image.open(f'b3/{f:03d}.png').convert('RGB')).astype(np.float32)
H=G(0)[5,5]
os.makedirs('kunci24',exist_ok=True)
def kerja(i):
    a=G(U[i]);g=a[...,1]-np.maximum(a[...,0],a[...,2]);c=np.where((g<70).any(0))[0];x0,x1=c[0]-12,c[-1]+13
    o=np.empty((1080,2100,3),np.float32);o[:]=H;n=int(np.floor(X[i]));r=X[i]-n;p=a[:,x0:x1]
    p=np.stack([shift(p[...,k],(Y[i],r),order=3,mode='nearest') for k in range(3)],2);o[:,x0+n:x1+n]=p
    Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(f'kunci24/{i:03d}.png',compress_level=1);m=(g<70)[120*2:240*2];return np.average(np.arange(a.shape[1]),weights=m.sum(0))+X[i],c[0]+X[i],c[-1]+X[i]
with ThreadPoolExecutor(6) as p:R=list(p.map(kerja,range(len(U))))
h=np.array([r[0] for r in R]);print('badan x',np.round(h[::3]));print('laju',np.round(np.diff(h),1));print('tepi',min(r[1] for r in R),max(r[2] for r in R))
