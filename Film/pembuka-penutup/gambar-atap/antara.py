# Gambar antara yang tajam: gerak tiap titik dihitung, lalu gambar asli yang paling dekat digeser ke tempatnya (tidak dicampur, jadi tidak ada bayangan ganda)
import sys;sys.path.insert(0,'D:/Animasi 2D/.runtime/kerja/alat-cv')
import cv2,numpy as np
cv2.setNumThreads(1)
def arus(a,b):
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);d.setFinestScale(0);d.setPatchSize(12);d.setPatchStride(4);d.setVariationalRefinementIterations(8)
    g=lambda x:cv2.cvtColor(x,cv2.COLOR_BGR2GRAY);return d.calc(g(a),g(b),None)
def geser(im,F,u):   # F = gerak dari im ke tetangganya, u = 0..0,5
    h,w=im.shape[:2];Y,X=np.mgrid[0:h,0:w].astype(np.float32);G=F
    for _ in range(4):G=cv2.remap(F,X-u*G[...,0],Y-u*G[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return cv2.remap(im,X-u*G[...,0],Y-u*G[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
class Pasangan:
    def __init__(s,a,b):s.a,s.b=a,b;s.f=s.g=None
    def di(s,u):
        if u<=0:return s.a
        if u>=1:return s.b
        if u<=.5:
            if s.f is None:s.f=arus(s.a,s.b)
            return geser(s.a,s.f,u)
        if s.g is None:s.g=arus(s.b,s.a)
        return geser(s.b,s.g,1-u)
