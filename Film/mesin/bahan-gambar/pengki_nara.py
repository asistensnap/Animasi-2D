# Pose Nara menadahkan pengki, pengkinya dikecilkan supaya sama dengan pengki di gambar dekat (28 cm). Pose lama pengki-jongkok-cermin tetap ada, yang baru bernama pengki-kecil-cermin.
# Gagang di tangan tidak berubah; ukurannya mengecil halus dari ujung tangan ke bak pengkinya. Tepi luarnya juga dibersihkan dari sisa warna latar.
import json,shutil,sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
D='D:/Animasi 2D/Film/tokoh-anime/Nara/potongan/rangka/';LAMA,BARU,KECIL='pengki-jongkok-cermin','pengki-kecil-cermin',.78
def bersih_tepi(A): # titik tepi yang setengah tembus pandang masih berwarna latar (ungu): diganti warna garis hitam di sebelahnya
    a=A[...,3];C=np.where((a>235)[...,None],A[...,:3],255);g=nd.minimum_filter(C,size=(7,7,1));w=(a<=235)&(a>0)&(g.max(2)<250);A=A.copy();A[w,:3]=np.minimum(A[w,:3],g[w]);return A
if __name__=='__main__':
    A=np.asarray(Image.open(D+f'pose-{LAMA}.png').convert('RGBA')).astype(np.float32);H,W=A.shape[:2];Y,X=np.mgrid[:H,:W].astype(np.float32)
    O=(568.,676.);d=np.linspace(0,700,7001);u=np.clip((d-27)/34,0,1);g=1+(KECIL-1)*u*u*(3-2*u);F=np.cumsum(1/g)*.1;F+=10-np.interp(10,d,F) # jarak lama dari leher pengki = F(jarak baru); dekat leher tetap
    dx,dy=X-O[0],Y-O[1];r=np.hypot(dx,dy);f=np.where(r>10,np.interp(r,d,F)/np.maximum(r,1),1);garis=np.interp(X,[543,592],[684,668]);k=(X>455)&(Y>np.where(X>592,640,garis));xi=np.where(k,O[0]+dx*f,X);yi=np.where(k,O[1]+dy*f,Y)
    P=A.copy();P[...,:3]*=P[...,3:]/255;Q=np.stack([nd.map_coordinates(P[...,c],[yi,xi],order=1,cval=0) for c in range(4)],-1);Q[...,:3]/=np.maximum(Q[...,3:]/255,1e-3);m=k&(xi<455);Q[m]=0
    Q=np.where(k[...,None],Q,A);Q=bersih_tepi(Q);Image.fromarray(Q.clip(0,255).round().astype(np.uint8)).save(D+f'pose-{BARU}.png')
    for s in('leher','hapus'):shutil.copyfile(D+f'pose-{LAMA}-{s}.png',D+f'pose-{BARU}-{s}.png')
    s=open(D+'pose.json',encoding='utf8').read();J=json.loads(s);J[BARU]=J[LAMA];open(D+'pose.json','w',encoding='utf8',newline='\n').write(json.dumps(J,indent=1,ensure_ascii=False)+('\n' if s.endswith('\n') else ''));print('pose baru',BARU,Q.shape)
