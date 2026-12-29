"""Periksa film LENGKAP sebelum dikabarkan ke pemilik film. Dari D:\\Animasi 2D:
   python Film/mesin/periksa_film_lengkap.py <folder episode> [suara|gambar|pita]
   Tanpa pilihan: semuanya. Lebih cepat kalau ketiganya dijalankan bersamaan sebagai tiga perintah.
Yang diperiksa: ukuran, keras suara tiap scene, tiap kalimat, sunyi, opening dan closing, gambar 1080p dibanding 480p yang dikunci, pita hitam.
Waktu awal tiap scene di film juga ditulis, untuk bagian cerita di deskripsi YouTube. Gambar loncat dan gambar macet: qc.py (pops, freeze)."""
import sys,os,glob,json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import lfilter
E='Film/episode/'+sys.argv[1];G=5.0;M=1/60;SR=48000;salah=[]
F=glob.glob(E+'/hasil/*LENGKAP.mp4')[0];p=json.load(open(E+'/editor/proyek-awal.json',encoding='utf8'))
jalan=lambda *a:subprocess.run(['ffmpeg','-v','error','-nostdin',*a],capture_output=True).stdout
info=lambda f:json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','stream=width,height,r_frame_rate,duration,codec_name','-of','json',f],capture_output=True).stdout)['streams']
n=[];i=1
while f'scene{i}' in p['sumber']:n.append(p['sumber'][f'scene{i}']['total']);i+=1
S=len(n);A=[G]
for i,k in enumerate(n):A.append(A[-1]+(k-(60 if i<S-1 else 0))*M) # sambungan larut 60 bingkai
v=info(F);print('film',F);print('gambar',v[0]['width'],'x',v[0]['height'],v[0]['r_frame_rate'],'| panjang',v[0]['duration'],'detik')
if (v[0]['width'],v[0]['height'])!=(1920,1080):salah.append('ukuran bukan 1080p')
print('awal scene untuk deskripsi: 0:00 '+' '.join(f'{int(a//60)}:{int(a%60):02d}' for a in A[1:-1])+f' | closing {int(A[-1]//60)}:{int(A[-1]%60):02d}')
def suara():
    # dibaca sepotong-sepotong, disimpan sebagai tenaga per 25 md (K-weighting ITU BS.1770)
    q=subprocess.Popen(['ffmpeg','-v','error','-nostdin','-i',F,'-vn','-ac','2','-ar',str(SR),'-f','f32le','-'],stdout=subprocess.PIPE);BL=SR//40;U=BL*2*4*400
    f1=([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585]);f2=([1,-2,1],[1,-1.99004745483398,.99007225036621]);z1=np.zeros((2,2));z2=np.zeros((2,2));en=[];pk=0;h=[]
    while True:
        d=q.stdout.read(U);d=d[:len(d)//(BL*8)*(BL*8)]
        if not d:break
        x=np.frombuffer(d,np.float32).reshape(-1,2);pk=max(pk,float(np.abs(x).max()));y,z1=lfilter(*f1,x,axis=0,zi=z1);y,z2=lfilter(*f2,y,axis=0,zi=z2);en.append((y**2).sum(1).reshape(-1,BL).mean(1))
    en=np.concatenate(en);N=len(en)/40;e=np.concatenate([[0],np.cumsum(en)]);ix=lambda t:min(len(en),max(0,int(round(t*40))))
    P=lambda a,b:(e[ix(b)]-e[ix(a)])/max(1,ix(b)-ix(a));L=lambda q:-.691+10*np.log10(q+1e-12)
    def I(a,b):
        q=np.array([P(t,t+.4) for t in np.arange(a,b-.4,.1)]);q=q[L(q)>-70];return float(L(q[L(q)>L(q.mean())-10].mean()))
    s=[I(A[i],A[i+1]) for i in range(S)];pk=20*np.log10(pk+1e-9);h.append(f'suara: film {I(0,N):.1f} LUFS, puncak {pk:.1f} dB, opening {I(0,G):.1f}, closing {I(A[-1],N):.1f}');h.append('  tiap scene '+' '.join(f'{q:.1f}' for q in s)+f' (beda {max(s)-min(s):.1f} dB)')
    if max(s)-min(s)>2.5:salah.append('keras antar scene beda lebih dari 2,5 dB')
    if pk>-1:salah.append('puncak suara di atas -1 dB')
    Q=[]
    for u in p['teks']:
        a,b=u['a']+G,u['b']+G;w=np.array([P(t,t+.1) for t in np.arange(a,b-.1,.025)])
        if u.get('siapa') and len(w):w=w[w>w.max()*.03];Q.append((round(float(L(w.mean())),1),f'{int(a//60)}:{a%60:04.1f}',u['teks'][:28]))
    if Q:Q.sort();h.append(f'  {len(Q)} kalimat, tengah {np.median([q[0] for q in Q]):.1f} | terpelan {Q[:3]} | terkeras {Q[-3:]}')
    m=np.array([L(P(t,t+.2)) for t in np.arange(0,N-.2,.2)]);k=0;sy=[]
    while k<len(m):
        j=k
        while j<len(m) and m[j]<-55:j+=1
        if j-k>=4:sy.append(f'{int(k*.2//60)}:{k*.2%60:04.1f} selama {(j-k)*.2:.1f} detik')
        k=max(j,k+1)
    h.append('  sunyi total: '+(', '.join(sy) or 'tidak ada')+(' (cocokkan dengan bagian "hening" di naskah)' if sy else ''));return h
def bingkai(f,t):return np.frombuffer(jalan('-ss',f'{t:.4f}','-i',f,'-frames:v','1','-vf','scale=192:108:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'),np.uint8).reshape(108,192,3).astype(float)
def scene(i): # 5 titik per scene, tanpa daerah teks dan logo
    q=sorted(glob.glob(E+f'/kunci/scene-{i+1}/*480p*.mp4'),key=os.path.getmtime)
    if not q:return f'  scene {i+1}: video 480p yang dikunci tidak ada'
    r=[]
    for k in range(5):
        t=(n[i]*(k+.37)/5+.4)*M
        if t<1.1 or t>n[i]*M-1.1:continue # sambungan larut
        d=np.abs(bingkai(F,A[i]+t)-bingkai(q[-1],t)).mean(2);d[88:]=0;d[:24,164:]=0;r.append((round(float(d.reshape(9,12,16,12).mean((1,3)).max()),1),round(t,1)))
    b=max(r)
    if b[0]>22:salah.append(f'scene {i+1} detik {b[1]} beda dari yang dikunci, lihat berdampingan')
    return f'  scene {i+1}: beda terbesar {b[0]} di detik {b[1]}'
def pita(): # hanya bingkai kunci, jadi seluruh film selesai dalam hitungan detik
    a=np.frombuffer(jalan('-skip_frame','nokey','-i',F,'-an','-fps_mode','passthrough','-vf','scale=160:480:flags=area','-f','rawvideo','-pix_fmt','gray','-'),np.uint8).reshape(-1,480,160).astype(float)
    r=(a.mean(2)<30)&(a.std(2)<4);D=float(v[0]['duration']);h=[]
    for k,q in enumerate(r):
        if q[:4].all() and q[-4:].all():h.append(round(k*D/len(r)))
    h=[t for t in h if t<A[-1]] # detik terakhir closing memang gelap
    if h:salah.append('pita hitam di sekitar detik '+str(h[:12]))
    return [f'pita hitam: {len(r)} gambar dilihat, '+('ADA' if h else 'tidak ada')]
Z=sys.argv[2:] or ['suara','gambar','pita']
if 'suara' in Z:print('\n'.join(suara()),flush=True)
if 'gambar' in Z:
    print('gambar 1080p dibanding 480p yang dikunci')
    with ThreadPoolExecutor(3) as e:
        for q in e.map(scene,range(S)):print(q,flush=True)
if 'pita' in Z:print('\n'.join(pita()))
print('\nPERLU DILIHAT:\n- '+'\n- '.join(salah) if salah else '\nBAIK. Tinggal lihat sendiri opening, setiap sambungan, dan closing.')
