# Latar kosong tanpa bapak: nilai tengah dari banyak gambar video (yang tertutup kepala diambil dari gambar-gambar awal)
import sys;sys.path.insert(0,'.')
from antara import *
from concurrent.futures import ThreadPoolExecutor as T
B=lambda n:cv2.imdecode(np.fromfile(f'flow3/k2/{n:03d}.jpg',np.uint8),1)
with T(3) as e:S=np.stack(list(e.map(B,range(1,192,6))))
with T(3) as e:
    med=lambda s:np.concatenate(list(e.map(lambda k:np.median(s[:,k:k+90],0),range(0,1080,90)))).astype(np.uint8)
    P=med(S);A=med(S[:6])
m=np.zeros((1080,1920),np.float32);cv2.fillPoly(m,[np.array([(800,120),(905,120),(905,300),(872,330),(850,440),(800,440)],np.int32)],1);m=cv2.GaussianBlur(m,(0,0),2)[...,None]
P=(P*(1-m)+A*m).astype(np.uint8);cv2.imwrite('v4/pelat.png',P);cv2.imencode('.jpg',P,[1,90])[1].tofile('v4/pelat.jpg')
