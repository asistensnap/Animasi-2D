# Video kucing 24 bingkai per detik dihaluskan. Nomor berkas = waktu asli dalam 1/120 detik; bagian bicara (bingkai 45 sampai 82) dibuat 120, sisanya 60 per detik.
import subprocess,os,numpy as np,time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S='flow/kc';O='kc-halus';os.makedirs(O,exist_ok=True);W,H=1920,1080
def baca(i):return np.asarray(Image.open(f'{S}/{min(max(i,1),144):04d}.jpg').convert('RGB'))
def kerja(q):
    a,z,F=q;k=F//12;t0=time.time();f=[baca(i) for i in range(a-2,z+4)];f=[f[0]]*2+f+[f[-1]]*3
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-vf',f'format=yuv444p,minterpolate=fps={F}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:mb_size=8:search_param=32:vsbmc=1:scd=none,format=rgb24','-f','rawvideo','-'],input=b''.join(x.tobytes() for x in f),capture_output=True)
    if r.returncode:raise SystemExit(r.stderr.decode())
    K=np.frombuffer(r.stdout,np.uint8).reshape(-1,H,W,3);j=4*F//24;langkah=120//F;e=np.abs(K[j][::6,::6].astype(int)-f[4][::6,::6].astype(int)).mean()
    for n in range((z-a)*F//24):
        u=n*langkah;im=baca(a+u//5) if u%5==0 else K[min(j+n,len(K)-1)];Image.fromarray(im).save(f'{O}/{(a-1)*5+u:04d}.jpg',quality=95,subsampling=0)
    return a,z,F,len(K),round(float(e),2),round(time.time()-t0)
D=[(a,a+11,60) for a in (1,13,25)]+[(12,13,60),(24,25,60)]
D=[(1,15,60),(15,31,60),(31,45,60),(45,55,120),(55,64,120),(64,73,120),(73,82,120),(82,98,60),(98,112,60),(112,126,60)]
# bagian 60 per detik harus mulai di bingkai ganjil supaya nomornya genap
with ThreadPoolExecutor(4) as p:
    for r in p.map(kerja,D):print(r,flush=True)
