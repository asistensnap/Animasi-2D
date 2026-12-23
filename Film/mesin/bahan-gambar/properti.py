# Memotong lembar properti berlatar hijau. Pakai: python properti.py bahan/properti/lembar-1.jpg kursi sapu paket helm
import sys,os
from potong import *
f=sys.argv[1];o=os.path.dirname(os.path.abspath(f))+'/'
w,al=kunci(baca(f));lb,b,s=komponen(al,9000);b=sorted(sorted(b,key=lambda k:-k['luas'])[:len(sys.argv)-2],key=lambda k:k['x0'])
for n,k in zip(sys.argv[2:],b):
    m=12;q=np.s_[max(0,k['y0']-m):k['y1']+m,max(0,k['x0']-m):k['x1']+m];A=al[q]*nd.binary_dilation(lb[q]==k['id'],iterations=5);simpan(o+n+'.png',w[q],A);print(n,A.shape[::-1])
