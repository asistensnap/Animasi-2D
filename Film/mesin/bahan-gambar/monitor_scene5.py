# Scene 5D "Film pertama": layar hijau monitor di ruang kendali dilubangi, supaya gambar set yang sebenarnya terlihat di dalamnya.
#   python monitor_scene5.py     latar-anime/ruang-kendali.jpg -> ruang-kendali-lubang.png
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D='D:/Animasi 2D/Film/latar-anime/';A=np.asarray(Image.open(D+'ruang-kendali.jpg').convert('RGB'),float).copy();r,g,b=A[...,0],A[...,1],A[...,2]
kunci=np.clip((g-np.maximum(r,b)-30)/90,0,1);L,n=nd.label(kunci>.4);luas=nd.sum(kunci>.4,L,range(1,n+1));ys,xs=np.where(L==np.argmax(luas)+1);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
di=np.zeros(g.shape,bool);di[y0-6:y1+7,x0-6:x1+7]=True;m=np.isin(L,np.flatnonzero(luas>40)+1)&di   # sela di antara telinga, kabel dan leher ikut dilubangi
al=1-kunci*nd.binary_dilation(m,iterations=9)
A[...,1]=np.minimum(g,np.maximum(r,b)*1.02)   # pantulan hijau di bingkai, meja dan rompi dinetralkan
Image.fromarray(np.dstack([A.clip(0,255),al*255]).round().astype(np.uint8)).save(D+'ruang-kendali-lubang.png');print('lubang',x0,x1,y0,y1,'bagian',len(np.unique(L[m])))
