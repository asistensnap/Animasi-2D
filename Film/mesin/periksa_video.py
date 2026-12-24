"""Pemeriksaan contoh atau video jadi: gambar yang melompat di tengah bidikan, dan bibir yang meleset dari suara.
   python Film/mesin/periksa_video.py Film/episode/<nama-episode>/menit-2.mjs <video.mp4>
Gambar dan letak tokoh diperiksa lebih dulu dengan periksa.mjs."""
import json,os,subprocess,sys,tempfile
tempfile.tempdir=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','.runtime','tmp');os.makedirs(tempfile.tempdir,exist_ok=True)  # berkas sementara tetap di D
import numpy as np
from scipy.signal import butter,sosfiltfilt
adegan,video=sys.argv[1:3];SINI=os.path.dirname(os.path.abspath(__file__));salah=[]
f=os.path.join(tempfile.mkdtemp(),'bidikan.json');subprocess.run(['node',os.path.join(SINI,'periksa.mjs'),adegan,'--bibir',f],check=True);J=json.load(open(f,encoding='utf8'))
# 1. Lompatan: beda antar bingkai yang jauh lebih besar dari bingkai di sekitarnya, bukan di potongan atau transisi.
w,h=214,120;b=subprocess.run(['ffmpeg','-v','error','-i',video,'-vf',f'scale={w}:{h},format=gray','-f','rawvideo','-'],capture_output=True,check=True).stdout
V=np.frombuffer(b,np.uint8).reshape(-1,h,w).astype(np.int16)[:,:104];m=np.abs(np.diff(V,axis=0)).mean((1,2));lompat=[]
for i in range(2,len(m)-2):
    if any(abs(i+1-a*60)<=l*30+3 for a,l in J['potongan']):continue
    t=np.median(m[max(0,i-6):i+7])
    if m[i]>.55 and m[i]>t*2.6 and not any(abs(x-(i+1)/60)<.1 for x,*_ in lompat):lompat.append((round((i+1)/60,2),round(float(m[i]),2),round(float(t),2)))
print(len(V),'bingkai,',round(len(V)/60,2),'detik. Perubahan mendadak yang perlu dilihat (detik, besar, biasanya):',lompat or 'tidak ada')
# 2. Bibir: bentuk mulut tiap bingkai dicocokkan dengan keras suara di campuran akhir.
sr=48000;a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',video,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
a=sosfiltfilt(butter(4,[250,3500],'band',fs=sr,output='sos'),a);n=sr//60;E=np.array([np.sqrt(np.mean(a[i*n:(i+1)*n]**2)) for i in range(len(a)//n)]);E=np.convolve(20*np.log10(E+1e-5),[.25,.5,.25],'same')
B={'1':0,'2':.7,'3':1,'4':.7,'5':.7};G=[];ragu=[] # kalimat yang bibirnya jarang tertutup sulit diukur: bandingkan dengan bibir.py --gambar
for id,x,s in J['bibir']:
    v=np.array([B.get(c,0) for c in s],float);i=round(x*60);c=[]
    for g in range(-12,13):
        e=np.clip(E[max(0,i+g):i+g+len(v)],-50,0);c.append(np.corrcoef(v[:len(e)],e)[0,1] if v[:len(e)].std() and e.std() else 0)
    k=int(np.argmax(c));G.append((id,k-12,round(float(c[k]),2)));
    if abs(k-12)>4 and c[k]-c[12]>.12:(salah if c[k]>.6 else ragu).append(f'bibir {id} meleset {k-12} bingkai (kecocokan {c[k]:.2f})')
if not G:print('Tidak ada dialog, bibir tidak diperiksa')
else:print(len(G),'kalimat, geser tengah',np.median([g for _,g,_ in G]),'bingkai, dari',min(g for _,g,_ in G),'sampai',max(g for _,g,_ in G))
if ragu:print('Lihat dengan bibir.py --gambar:',', '.join(ragu))
print('\nHARUS DIBETULKAN:\n  '+'\n  '.join(salah) if salah else 'Bibir: BAIK');sys.exit(bool(salah))
