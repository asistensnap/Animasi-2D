# Bandingkan editing sebuah scene dengan patokan (Scene 1 film 04 yang dikunci): berapa lama gambarnya kabur dan berapa lama kameranya bergerak.
# python Film/mesin/banding-editing.py <folder episode> <nomor menit> [video]
# Hanya alat ukur. Angkanya bukan target: cara kamera yang disetujui ada di skill video-long-2d (diam dulu selama dialog, baru pindah pelan).
# Kabur = ketajaman bingkai turun di bawah 55% dari ketajaman gambar itu sendiri saat diam. Larut dan blur dua-duanya terhitung.
import subprocess,sys,os,json,numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.ndimage import laplace
EP,N=sys.argv[1].rstrip('/\\'),sys.argv[2];VID=sys.argv[3] if len(sys.argv)>3 else f'{EP}/menit-{N}/contoh/Contoh-480p-menit-{N}.mp4'
js="const m=await import(require('url').pathToFileURL(require('path').resolve(process.argv[1])).href);console.log('@@'+JSON.stringify(m.BIDIKAN.map(s=>[s.a,s.b,s.nama,s.alir?.jenis??'-',(s.alir?.sblm??0)+(s.alir?.ssdh??0),s.alir?.fokus??0])));process.exit(0)"
js="(async()=>{"+js+"})()"
o=subprocess.run(['node','-e',js,f'{EP}/menit-{N}.mjs'],stdin=subprocess.DEVNULL,capture_output=True,text=True,encoding='utf8').stdout
B=json.loads(o[o.index('@@')+2:].splitlines()[0]);LAMA=B[-1][1];F=20;W,H=854,384
def baca(a,b):
    p=subprocess.Popen(['ffmpeg','-v','error','-ss',f'{a:.3f}','-t',f'{b-a:.3f}','-i',VID,'-vf',f'crop=iw:ih*0.80:0:0,scale={W}:{H},format=gray','-r',str(F),'-f','rawvideo','-'],stdout=subprocess.PIPE);S=[]
    while len(q:=p.stdout.read(W*H))==W*H:S.append(np.percentile(np.abs(laplace(np.frombuffer(q,np.uint8).reshape(H,W).astype(np.float32))),99))
    return S
P=[LAMA*i/4 for i in range(5)];P=[round(x*F)/F for x in P[:-1]]+[LAMA]
with ThreadPoolExecutor(4) as X:S=np.array(sum(X.map(lambda i:baca(P[i],P[i+1]),range(4)),[]))
t=np.arange(len(S))/F;kabur=np.zeros(len(S),bool);gerak=0;fokus=0
for i,(a,b,nama,jenis,lama,f) in enumerate(B):
    q=(t>=a)&(t<b);tengah=(t>=a+.6)&(t<b-.5);acu=np.median(S[tengah if tengah.sum()>3 else q]);r=q&(S<.55*acu);kabur|=r;gerak+=lama;fokus+=f>0
    if r.sum()/F>.5:print(f'{i+1:3d} {nama}: kabur {r.sum()/F:.2f} dtk')
k=kabur.mean()*100;print(f'{len(B)} gambar, kamera bergerak {gerak/LAMA*100:.0f}% waktu, gambar kabur {k:.1f}% waktu ({kabur.sum()/F:.1f} dtk), blur fokus {fokus} kali')
baik=k<=8 and fokus==0;print('Editing: '+('BAIK, setara Scene 1' if baik else 'SALAH, terlalu banyak kabur dibanding Scene 1'));sys.exit(0 if baik else 1)
