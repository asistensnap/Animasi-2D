# Gerak kepala dan leher kucing dijumlah dari gambar ke gambar, dihaluskan, lalu selisihnya jadi koreksi (dx, dy) di v4/angguk.npy
import sys;sys.path.insert(0,'.')
from antara import *
from concurrent.futures import ThreadPoolExecutor as T
from scipy.ndimage import gaussian_filter1d as G
A=np.load('v4/kucing-kepala.npy')
def beda(i):
    if (A[i]==A[i+1]).all():return [0]*4
    F=arus(A[i],A[i+1]);return [*np.median(F[195:240,95:155],(0,1)),*np.median(F[70:110,90:160],(0,1))]
with T(4) as e:d=np.array(list(e.map(beda,range(299))),float)
def posisi(d):return np.concatenate([[[0,0]],d.cumsum(0)])
P=(posisi(d[:,:2])+posisi(d[:,2:]))/2;S=G(P,3,axis=0,mode='nearest');K=S-P;np.save('v4/angguk.npy',K);np.save('v4/leher.npy',P)
a=lambda q:np.abs(np.diff(q,2,axis=0)).max(0).round(2);print('sentakan sebelum',a(P),'sesudah',a(S),'koreksi terbesar',np.abs(K).max(0).round(2));print('bagian yang diam',int((d==0).all(1).sum()),'dari 299')
