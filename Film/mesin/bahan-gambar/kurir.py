# Baju kurir Joko: lembar bagian baru dipotong dengan kotak yang sama seperti lembar aslinya,
# jadi letak sendi di data_rangka.py tetap berlaku. Hasil: potongan/kurir/ lalu potongan/rangka-kurir/
import os,sys
from potong import *
from simpan_bagian import buang_hijau
def bagian_kurir(nama='Joko'):
    d=AKAR+f'/{nama}/gambar-asli/';p=AKAR+f'/{nama}/potongan/';o=p+'kurir/';os.makedirs(o,exist_ok=True)
    asli=Image.open(d+'bagian.jpg').convert('RGB');baru=Image.open(d+'bagian-kurir.jpg').convert('RGB').resize(asli.size,Image.LANCZOS)
    A=kunci(np.asarray(asli).astype(np.float32));B=kunci(np.asarray(baru).astype(np.float32))
    pilah=lambda al:(lambda b:(sorted([k for k in b if k['y0']<al.shape[0]*.42 and k['y1']-k['y0']>al.shape[0]*.15],key=lambda k:k['x0']),sorted([k for k in b if k['y0']>=al.shape[0]*.42],key=lambda k:k['x0'])))(komponen(al,4000)[1])
    a,b=pilah(A[1]),pilah(B[1]);lb=komponen(B[1],4000)[0]
    nm=['kepala','badan','lengan-lemas','lengan-jauh','lengan-buka','lengan-kepal','lengan-tunjuk'];nb=['kaki-1','kaki-2','bawah'];geser={}
    for n,k,q in list(zip(nm,a[0],b[0]))+list(zip(nb,a[1],b[1])):
        if n in('kepala','lengan-jauh'):continue
        # Bagian yang ukurannya sama memakai kotak asli. Badan dan panggul memakai kotaknya sendiri, selisihnya dicatat.
        r=q if n in('badan','bawah') else k;m=10
        y0,y1,x0,x1=max(0,r['y0']-m),r['y1']+m,max(0,r['x0']-m),r['x1']+m;s=np.s_[y0:y1,x0:x1]
        al=B[1][s]*nd.binary_dilation(lb[s]==q['id'],iterations=4);simpan(o+n+'.png',buang_hijau(B[0][s],al),al)
        geser[n]=[x0-max(0,k['x0']-m),y0-max(0,k['y0']-m)]
    json.dump(geser,open(o+'geser.json','w'));print(geser)
if __name__=='__main__':bagian_kurir()
