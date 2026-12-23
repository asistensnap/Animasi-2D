# Menyimpan potongan badan dari bagian.jpg: python simpan_bagian.py Nama
import sys
from rakit import *
def buang_hijau(w,A):
    "Tepi potongan yang tercampur hijau diganti warna bagian dalam yang terdekat."
    d=nd.distance_transform_edt(A>.5);dalam=d>5.5;idx=nd.distance_transform_edt(~dalam,return_distances=False,return_indices=True);k=w[idx[0],idx[1]]
    h=lambda z:z[...,1]/(z.sum(-1)+1);ganti=(d<=5)&(h(w)>h(k)+.025)&(w.sum(-1)>130);f=nd.gaussian_filter(ganti.astype(np.float32),.8)[...,None];return w*(1-f)+k*f
if __name__=='__main__':
    for nama in sys.argv[1:]:
        for n,(w,A) in bagian(nama).items():
            if n not in('kepala','lengan-jauh'):simpan(AKAR+f'/{nama}/potongan/{n}.png',buang_hijau(w,A),A)
