# Wajah sedih dan senyum kecil Alin yang memakai kepala dan poni yang sama dengan b1 (arah 3/4).
# Wajah e8 dan f7 digambar dari arah lain, jadi kepala melompat kalau dipakai di tengah bidikan.
#   python wajah_searah.py      -> kepala-s1 (khawatir), kepala-s2 (sepi), kepala-s3 (senyum kecil)
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../tokoh-anime/Alin/potongan/')
buka=lambda n:np.asarray(Image.open(D+'kepala-'+n+'.png').convert('RGBA')).astype(float)
def poligon(ukuran,titik,halus):
    from PIL import ImageDraw
    m=Image.new('L',(ukuran[1],ukuran[0]),0);ImageDraw.Draw(m).polygon(titik,fill=255);return nd.gaussian_filter(np.asarray(m)/255.,halus)[...,None]
def geser(a,dx,dy):return np.stack([nd.shift(a[...,k],(dy,dx),order=1,mode='nearest') for k in range(4)],2)
b1,b7,e5,f7,e8=map(buka,('b1','b7','e5','f7','e8'));U=b1.shape[:2]
# Alis khawatir dari e5 (digeser 4 titik supaya poninya bertemu), bibir turun dari e8, bibir senyum dari f7.
E=geser(e5,4,0)
ALIS=np.maximum(poligon(U,[(266,252),(288,243.5),(380,243.5),(390,262),(380,277),(266,277)],1.1),poligon(U,[(424,250),(440,247),(490,250),(488,276),(426,276)],1.1))
def bibir(dasar,sumber,asal,ke,rx,ry):
    y,x=np.mgrid[:U[0],:U[1]];r=np.hypot((x-ke[0])/rx,(y-ke[1])/ry);m=(1-np.clip((r-.72)/.28,0,1))[...,None];m=m*m*(3-2*m);G=geser(sumber,ke[0]-asal[0],ke[1]-asal[1]);return dasar*(1-m)+G*m
simpan=lambda a,n:Image.fromarray(np.clip(a,0,255).astype('uint8')).save(D+'kepala-'+n+'.png')
if __name__=='__main__':
    s1=b1*(1-ALIS)+E*ALIS;simpan(s1,'s1')
    s2=b7*(1-ALIS)+E*ALIS;simpan(bibir(s2,e8,(338,442),(384,423),40,22),'s2')
    simpan(bibir(b7,f7,(366,414),(383,421),56,30),'s3')
