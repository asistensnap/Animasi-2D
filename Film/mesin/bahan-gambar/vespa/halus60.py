# Contoh dari adegan gang penutup. Jalankan dari folder kerja; gambar asli 24 per detik ada di flow/g3/0001.jpg dan seterusnya. Untuk video lain, ganti angka letak dan ukurannya. Lihat Film/CARA-KERJA.md.
# 24 ke 60 bingkai per detik untuk adegan gang penutup, sebelas bagian, empat bersamaan. Bingkai asli tetap dipakai utuh di tiap kelipatan 5.
import subprocess,os,numpy as np,time,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S='flow/g3';O='h60';os.makedirs(O,exist_ok=True);N=177;W,H=1920,1080
def baca(i):return np.asarray(Image.open(f'{S}/{min(max(i,0),191)+1:04d}.jpg').convert('RGB'))
def kerja(a):
    z=min(a+16,N-1);f=[baca(i) for i in range(a-2,z+4)];f=[f[0]]*2+f+[f[-1]]*3;t0=time.time()
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-vf','format=yuv444p,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:mb_size=8:search_param=32:vsbmc=1:scd=none,format=rgb24','-f','rawvideo','-'],input=b''.join(x.tobytes() for x in f),capture_output=True)
    if r.returncode:raise SystemExit(r.stderr.decode())
    K=np.frombuffer(r.stdout,np.uint8).reshape(-1,H,W,3);s=K[:,::6,::6].astype(int);c=f[4][::6,::6].astype(int);e=[np.abs(k-c).mean() for k in s];j=10   # empat bingkai pengantar di depan = 10 bingkai keluaran (bagian pertama isinya kembar, jadi tidak bisa dicari dari kemiripan)
    for n in range((z-a)*5//2+(1 if z==N-1 else 0)):
        u=a*2.5+n;src=(a*5//2+n)*.4;im=baca(round(src)) if abs(src-round(src))<1e-6 else K[min(j+n,len(K)-1)];Image.fromarray(im).save(f'{O}/{a*5//2+n+1:04d}.jpg',quality=95,subsampling=0)
    return a,z,len(K),j,round(e[j],2),round(time.time()-t0)
with ThreadPoolExecutor(4) as p:
    for r in p.map(kerja,[int(v) for v in sys.argv[1:]] or range(0,N-1,16)):print(r,flush=True)
