# Haluskan bingkai 24 per detik menjadi 240 per detik, enam bagian bersamaan. Hasil di folder h240.
import subprocess,os,glob,sys,json,numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
N=len(glob.glob('kunci24/*.png'));N=len(json.load(open('kunci3.json'))['U']);os.makedirs('h240',exist_ok=True)
def tepi(i):
    a=np.asarray(Image.open(f'kunci24/{i:03d}.png')).astype(int);c=np.where(((a[...,1]-np.maximum(a[...,0],a[...,2]))<70).any(0))[0];return c[0],c[-1]
B=[(k,min(k+9,N-1)) for k in range(0,N-1,9)]
def kerja(b):
    a,z=b;p=max(0,a-2);q=min(N-1,z+3);T=[tepi(i) for i in range(p,q+1)];x0=max(0,min(t[0] for t in T)-24)//2*2;w=(max(t[1] for t in T)+24-x0)//2*2
    d=f'h240/p{a:02d}';os.makedirs(d,exist_ok=True)
    f=[np.asarray(Image.open(f'kunci24/{i:03d}.png'))[90:1030,x0:x0+w] for i in range(p,q+1)];f=[f[0]]*3+f+[f[-1]]*4
    r=subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x940','-r','24','-i','-','-vf','format=yuv444p,minterpolate=fps=240:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:mb_size=8:search_param=48:vsbmc=1:scd=none,format=rgb24','-f','rawvideo','-'],input=b''.join(x.tobytes() for x in f),capture_output=True)
    if r.returncode:raise SystemExit(r.stderr.decode())
    O=np.frombuffer(r.stdout,np.uint8).reshape(-1,940,w,3);s=O[:,::6,::6].astype(int);c=f[3+a-p][::6,::6].astype(int);e=[np.abs(k-c).mean() for k in s];j=(3+a-p)*10;c2=f[3+z-p][::6,::6].astype(int);e2=[np.abs(k-c2).mean() for k in s];j2=int(np.argmin(e2))
    for n in range((z-a)*10+(1 if z==N-1 else 0)):
        im=np.empty((1080,2100,3),np.uint8);im[:]=f[0][3,3];im[90:1030,x0:x0+w]=O[min(j+n,len(O)-1)];Image.fromarray(im).save(f'h240/{a*10+n:04d}.png',compress_level=1)
    return a,z,len(O),j,j2,round(e[j],2),round(e2[j2],2)
with ThreadPoolExecutor(6) as p:
    for r in p.map(kerja,[b for b in B if len(sys.argv)<2 or b[0] in map(int,sys.argv[1:])]):print(r)
