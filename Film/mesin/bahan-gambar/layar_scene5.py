# PERHATIAN: headphone dan ambil-sapu sekarang disusun dari potongan gambar (headphone_scene5.py, ambil_scene5.py). Jangan menjalankan skrip ini untuk keduanya, hasil yang bersih akan tertimpa.
# Tiga gerak satu layar penuh scene 5: sapu di lantai dari dekat, tangan mengambil sapu dari tembok, headphone diletakkan. Dari video Google Flow (24 bingkai per detik) yang disimpan di Film/bahan/gerak/*-asli.mp4.
#   python layar_scene5.py ambil <nama>    pecah videonya ke b/<nama>/NNN.png
#   python layar_scene5.py halus <nama>    haluskan ke h/<nama>/NNNN.png (nomor = bingkai video x KALI)
#   python layar_scene5.py rata <nama>     pengganti halus dan simpan untuk video yang gambarnya ditahan (Flow sering menggambar 8 kali per detik): gambar ulangan dibuang,
#                                         sisanya dihaluskan, dan kecepatan geraknya diratakan, jadi tangan tidak tersendat
#   python layar_scene5.py simpan <nama>   susun 60 bingkai per detik ke Film/bahan/gerak/<nama>/NNN.webp
import os,subprocess,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor,ThreadPoolExecutor
from PIL import Image,ImageFilter
SINI=os.path.dirname(os.path.abspath(__file__));GERAK=os.path.abspath(os.path.join(SINI,'..','..'))+'/bahan/gerak/'
# awal, akhir = bingkai video yang dipakai; kali = bingkai halus per bingkai video; n = jumlah bingkai hasil (60 per detik); pelan = seberapa banyak geraknya melambat di akhir
BAHAN={'sapu-lantai':dict(awal=24,akhir=84,kali=5,n=191,pelan=.25),'ambil-sapu':dict(awal=35,akhir=84,kali=4,n=184,pelan=0,sepanjang=True),'headphone':dict(awal=21,akhir=33,kali=2.5,n=191,pelan=0,sepanjang=True,halus=24)} # ambil-sapu mulai dari bingkai 35, sebelum itu gambarnya masih ditahan. headphone: hanya saat tangan pelan-pelan melepasnya; sesudah bingkai 33 tangannya cepat dan garis jarinya jadi berbayang
def ambil(nama):os.makedirs(f'b/{nama}',exist_ok=True);subprocess.check_call(['ffmpeg','-v','error','-y','-i',GERAK+nama+'-asli.mp4','-start_number','0',f'b/{nama}/%03d.png'])
def halus(nama,L=8):
    J=BAHAN[nama];M=J['kali'];A,Z=J['awal'],J['akhir'];N=len(os.listdir(f'b/{nama}'));O=f'h/{nama}';os.makedirs(O,exist_ok=True)
    def kerja(a):
        z=min(a+L,Z);p=max(0,a-2);p-=(a-p)%2;p=max(0,p);q=min(N-1,z+3);f=[Image.open(f'b/{nama}/{i:03d}.png').convert('RGB') for i in range(p,q+1)];w,h=f[0].size;f=[f[0]]*4+f+[f[-1]]*4
        r=subprocess.run(['ffmpeg','-v','error','-threads','2','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r','24','-i','-','-vf',f'format=yuv444p,minterpolate=fps={int(M*24)}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:mb_size=8:search_param=64:vsbmc=1:scd=none,format=rgb24','-f','rawvideo','-'],input=b''.join(x.tobytes() for x in f),capture_output=True)
        if r.returncode:raise SystemExit(r.stderr.decode())
        F=np.frombuffer(r.stdout,np.uint8).reshape(-1,h,w,3);j=int((4+a-p)*M);e=np.abs(F[j][::6,::6].astype(int)-np.asarray(f[4+a-p])[::6,::6]).mean()
        for k in range(int((z-a)*M)+(z==Z)):Image.fromarray(F[min(j+k,len(F)-1)]).save(f'{O}/{int(a*M)+k:04d}.png',compress_level=1)
        return a,z,round(float(e),2)
    with ThreadPoolExecutor(4) as p:
        for r in p.map(kerja,range(A,Z,L)):print(r,flush=True)
DAUN=(1640,1755,695,805) # daun yang berdiri tegak tanpa bayangan di video lantai: x0, x1, y0, y1
def siapkan(nama):
    if nama!='sapu-lantai':return None
    A=np.asarray(Image.open('b/lantai/044.png').convert('RGB')).astype(np.float32);return A
def satu(q):
    nama,i,s,tambal=q;im=Image.open(f'h/{nama}/{s:04d}.png').convert('RGB')
    if tambal is not None:
        x0,x1,y0,y1=DAUN;A=np.asarray(im).astype(np.float32).copy();acuan,bersih,topeng=tambal;p=A[y0:y1,x0:x1];beda=np.abs(p-acuan).max(2);sama=np.clip((46-beda)/20,0,1)
        sama=np.asarray(Image.fromarray((sama*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)/255;a=(topeng*sama)[...,None];A[y0:y1,x0:x1]=p*(1-a)+bersih*a;im=Image.fromarray(A.clip(0,255).round().astype(np.uint8))
    im.save(GERAK+f'{nama}/{i:03d}.webp',quality=93,method=3)
def simpan(nama):
    J=BAHAN[nama];A,Z,M,n,b=J['awal'],J['akhir'],J['kali'],J['n'],J['pelan'];u=np.arange(n)/(n-1);S=[int(round(M*(A+(Z-A)*v))) for v in (u*(1+b/2)-b/2*u**3 if b else u if J.get('sepanjang') else np.minimum(np.arange(n)/2.5/(Z-A),1))]
    tambal=None
    if nama=='sapu-lantai':tambal=tuple(np.load('tambal.npz')[k] for k in('acuan','bersih','topeng'))
    os.makedirs(GERAK+nama,exist_ok=True)
    with ProcessPoolExecutor(4) as ex:list(ex.map(satu,[(nama,i,s,tambal) for i,s in enumerate(S)],chunksize=8))
    print(nama,n,S[:3],S[-3:])
def jadwal(nama,K=12): # gambar yang benar-benar berbeda, dan letak tiap bingkai hasil di antaranya (dalam 1/K)
    J=BAHAN[nama];K=J.get('halus',K);A,Z,n=J['awal'],J['akhir'],J['n'];B=[f'b/{nama}/{i:03d}.png' for i in range(len(os.listdir(f'b/{nama}')))]
    kecil=np.stack([np.asarray(Image.open(p).convert('L').resize((320,180))).astype(np.float32) for p in B]);beda=np.abs(np.diff(kecil,axis=0)).mean((1,2))
    pakai=[A]
    for i in range(A+1,Z+1):
        if beda[i-1]>.6 or i-pakai[-1]>=3 and beda[i-1:i+2].max()<=.6:pakai.append(i) # gambar baru, atau tiap tiga bingkai saat diam
    m=np.array([0]+[max(0,float(np.abs(kecil[b]-kecil[a]).mean())-.3)+.05*(b-a) for a,b in zip(pakai,pakai[1:])]).cumsum() # banyaknya gerak sampai tiap gambar
    t=np.arange(A-12,Z+13,.05);tangga=m[np.clip(np.searchsorted(pakai,t,side='right')-1,0,len(m)-1)];g=np.exp(-.5*(np.arange(-160,161)*.05/2)**2);halusnya=np.convolve(np.pad(tangga,160,'edge'),g/g.sum(),'valid')
    waktu=A+((Z-A)*np.arange(n)/(n-1) if J.get('sepanjang') else np.minimum(np.arange(n)/2.5,Z-A));tuju=np.interp(waktu,t,halusnya);tuju=(tuju-tuju[0])*m[-1]/(tuju[-1]-tuju[0]);S=np.round(np.interp(tuju,m,np.arange(len(m)))*K).astype(int)
    return B,pakai,S,K
def rata(nama,L=3):
    B,pakai,S,K=jadwal(nama);print(nama,len(pakai),'gambar:',pakai,flush=True)
    perlu={};[perlu.setdefault(int(v),[]).append(i) for i,v in enumerate(S)];os.makedirs(GERAK+nama,exist_ok=True)
    def kerja(a):
        z=min(a+L,len(pakai)-1);p=max(0,a-1);q=min(len(pakai)-1,z+2);f=[Image.open(B[pakai[i]]).convert('RGB') for i in range(p,q+1)];w,h=f[0].size;f=[f[0]]*3+f+[f[-1]]*4
        pr=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r','24','-i','-','-vf',f'format=yuv444p,minterpolate=fps={K*24}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:mb_size=8:search_param=96:vsbmc=1:scd=none,format=rgb24','-f','rawvideo','-'],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
        import threading;threading.Thread(target=lambda:(pr.stdin.write(b''.join(x.tobytes() for x in f)),pr.stdin.close()),daemon=True).start()
        j=(3+a-p)*K;e=0
        for k in range(10**6):
            d=pr.stdout.read(w*h*3)
            if len(d)<w*h*3:break
            s=k-j+a*K
            if s==a*K:e=float(np.abs(np.frombuffer(d,np.uint8).reshape(h,w,3)[::6,::6].astype(int)-np.asarray(f[3+a-p])[::6,::6]).mean())
            if a*K<=s<z*K or s==z*K==(len(pakai)-1)*K:
                for i in perlu.get(s,[]):Image.frombytes('RGB',(w,h),d).save(GERAK+f'{nama}/{i:03d}.webp',quality=93,method=3)
        pr.wait();return a,z,round(e,2)
    with ThreadPoolExecutor(4) as p:
        for r in p.map(kerja,range(0,len(pakai)-1,L)):print(r,flush=True)
if __name__=='__main__':{'ambil':ambil,'halus':halus,'simpan':simpan,'rata':rata}[sys.argv[1]](sys.argv[2])
