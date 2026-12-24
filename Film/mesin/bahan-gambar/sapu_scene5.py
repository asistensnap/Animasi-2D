# Gerak menyapu scene 5 (Bu Yati menyapu, Bu Yati berhenti, Adit menyapu) dari video Google Flow 4 detik (Frames: gambar awal dan akhir dari film ini, latar biru atau hijau polos).
# Videonya disimpan di Film/bahan/gerak/*-asli.mp4. Jalankan dari folder kerja kosong di .runtime/kerja:
#   python sapu_scene5.py ambil <nama>     pecah videonya jadi gambar b/<nama>/NNN.png
#   python sapu_scene5.py halus <nama>     haluskan 24 -> 240 bingkai per detik ke h/<nama>/NNNN.png (sekitar 2 menit; satu nama sekali jalan)
#   python sapu_scene5.py kunci <nama>     buang latarnya, beri cahaya malam, simpan Film/bahan/gerak/<nama>/NNN.webp dan data.json
# Sapuan diulang: bingkai AWAL sama posenya dengan AKHIR (dicari dari beda gambar terkecil), jadi tidak ada loncatan. Telapaknya diam karena videonya memang tidak menggeser kaki (diukur: 736-985 di semua bingkai).
# data.json: cm = titik gambar tiap cm, kaki = titik lantai di tengah kaki, bingkai = [x, y, ujung sapu x, ujung sapu y] di titik gambar yang sama.
import json,os,subprocess,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor,ThreadPoolExecutor
from PIL import Image
SINI=os.path.dirname(os.path.abspath(__file__));GERAK=os.path.abspath(os.path.join(SINI,'..','..'))+'/bahan/gerak/'
# awal, akhir = bingkai video yang dipakai; kotak = bagian gambar yang dipakai; n = jumlah bingkai hasil; sorot = [kiri,kanan,atas,bawah] cahaya di kotak badan
BAHAN={
 'yati-sapu': dict(warna=2,awal=26,akhir=80,kotak=[560,40,1560,1064],kaki=[860,1048],cm=6.437,n=208,sorot=[.66,.86,1,.80],badan=[625,48,1334,1048],sapu=1),
 'yati-henti':dict(warna=2,awal=28,akhir=72,kotak=[560,40,1560,1064],kaki=[860,1048],cm=6.437,n=176,sorot=[.66,.86,1,.80],badan=[625,48,1334,1048],sapu=1,berhenti=True),
 'adit-sapu': dict(warna=1,awal=41,akhir=68,kotak=[300,60,1300,1064],kaki=[1080,1050],cm=5.75,n=135,sorot=[.92,.90,1,.80],badan=[640,110,1230,1050],sapu=-1)}
def ambil(nama):os.makedirs(f'b/{nama}',exist_ok=True);subprocess.check_call(['ffmpeg','-v','error','-y','-i',GERAK+nama+'-asli.mp4','-start_number','0',f'b/{nama}/%03d.png'])
def putar(nama,L=8,M=24):
    # Ujung putaran disatukan: L bingkai terakhir berubah pelan menjadi bingkai sebelum awal putaran, memakai perubahan bentuk (bukan tembus pandang), jadi badan tidak melompat tiap putaran.
    J=BAHAN[nama];A,Z=J['awal'],J['akhir'];buka=lambda i:Image.open(f'b/{nama}/{i:03d}.png').convert('RGB');os.makedirs(f'b/{nama}-asli',exist_ok=True)
    def kerja(i):
        u=(i-(Z-L))/L;u=u*u*(3-2*u);x0,y0,x1,y1=J['kotak'];A0,B0=np.asarray(buka(i)),np.asarray(buka(i-(Z-A)));k=round(u*M)
        if k>=M:return i,B0
        a,b=A0[y0:y1,x0:x1],B0[y0:y1,x0:x1];h,w=a.shape[:2] # hanya kotak tokohnya dan hanya satu bingkai yang diambil, supaya ringan
        r=subprocess.run(['ffmpeg','-v','error','-threads','1','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r','24','-i','-','-vf',f"format=yuv444p,minterpolate=fps={M*24}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:mb_size=8:search_param=32:vsbmc=1:scd=none,select='eq(n,{3*M+k})',format=rgb24",'-frames:v','1','-f','rawvideo','-'],input=a.tobytes()*4+b.tobytes()*4,capture_output=True)
        C=A0.copy();C[y0:y1,x0:x1]=np.frombuffer(r.stdout,np.uint8).reshape(h,w,3);return i,C
    with ThreadPoolExecutor(4) as p:H=list(p.map(kerja,range(Z-L+1,Z+1)))
    for i,x in H:
        if not os.path.exists(f'b/{nama}-asli/{i:03d}.png'):os.replace(f'b/{nama}/{i:03d}.png',f'b/{nama}-asli/{i:03d}.png')
        Image.fromarray(x).save(f'b/{nama}/{i:03d}.png')
    print(nama,'putaran disatukan',H[0][0],H[-1][0])
def halus(nama,M=10,L=9,dari=None):
    J=BAHAN[nama];x0,y0,x1,y1=J['kotak'];w,h=x1-x0,y1-y0;A,Z=J['awal'],J['akhir'];N=len(os.listdir(f'b/{nama}'));O=f'h/{nama}';os.makedirs(O,exist_ok=True)
    def kerja(a):
        z=min(a+L,Z);p=max(0,a-2);q=min(N-1,z+3);f=[np.asarray(Image.open(f'b/{nama}/{i:03d}.png').convert('RGB'))[y0:y1,x0:x1] for i in range(p,q+1)];f=[f[0]]*3+f+[f[-1]]*4
        r=subprocess.run(['ffmpeg','-v','error','-threads','2','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r','24','-i','-','-vf',f'format=yuv444p,minterpolate=fps={M*24}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:mb_size=8:search_param=64:vsbmc=1:scd=none,format=rgb24','-f','rawvideo','-'],input=b''.join(x.tobytes() for x in f),capture_output=True)
        if r.returncode:raise SystemExit(r.stderr.decode())
        F=np.frombuffer(r.stdout,np.uint8).reshape(-1,h,w,3);j=(3+a-p)*M
        for k in range((z-a)*M+(z==Z)):Image.fromarray(F[min(j+k,len(F)-1)]).save(f'{O}/{a*M+k:04d}.png',compress_level=1)
        return a,z
    with ThreadPoolExecutor(5) as p:
        for r in p.map(kerja,range(int(dari or A),Z,L)):print(r,flush=True)
def satu(q):
    nama,i,s=q;J=BAHAN[nama];c=J['warna'];o=[k for k in range(3) if k!=c];x0,y0=J['kotak'][:2];C=np.asarray(Image.open(f'h/{nama}/{s:04d}.png').convert('RGB')).astype(np.float32)
    d=C[...,c]-np.maximum(C[...,o[0]],C[...,o[1]]);latar=np.median(C[d>170],0);D=latar[c]-max(latar[o[0]],latar[o[1]]);lurus=np.clip(1-d/D,0,1)
    al=np.clip((lurus-.34)/.46,0,1);al=al*al*(3-2*al)
    w=(C-(1-lurus[...,None])*latar)/np.maximum(lurus[...,None],.35);w[...,c]=np.minimum(w[...,c],np.maximum(w[...,o[0]],w[...,o[1]])+2)
    if c==1:kulit=w[...,0]>w[...,2]+25;w[...,1]=np.where(kulit,np.minimum(w[...,1],np.maximum(.32*w[...,2]+.68*w[...,0]-6,0)),w[...,1]) # kulit tidak kehijauan
    # cahaya malam yang sama dengan malam() di menit-5.mjs, di kotak badan yang tetap supaya terangnya tidak berkedip
    a,b,e,t=J['badan'];kiri,kanan,atas,bawah=J['sorot'];H,W=al.shape;X=np.clip((np.arange(W)+x0-a)/(e-a),0,1)[None,:];Y=np.clip((np.arange(H)+y0-b)/(t-b),0,1)[:,None]
    f=kiri+(kanan-kiri)*X;g=f*(atas+(bawah-atas)*Y);p=np.clip((f-.62)/.36,0,1);w[...,0]*=g*(.86+.14*p);w[...,1]*=g*(.92+.03*p);w[...,2]*=g*(1.06-.24*p)
    if al[:,:2].max()>.3 or al[:,-2:].max()>.3 or al[:2].max()>.3:raise SystemExit(f'{nama} {s}: badannya terpotong tepi kotak, lebarkan kotaknya')
    y,x=np.where(al>.02);a0,a1,b0,b1=max(0,x.min()-1),x.max()+2,max(0,y.min()-1),y.max()+2
    Image.fromarray(np.dstack([w,al*255]).clip(0,255).round().astype(np.uint8)[b0:b1,a0:a1]).save(GERAK+f'{nama}/{i:03d}.webp',quality=95,alpha_quality=100,method=4)
    kx=J['kaki'][0]-x0;m=al>.6;m[:,:kx+150]=False if J['sapu']>0 else m[:,:kx+150]
    if J['sapu']<0:m[:,kx-160:]=False # sepatunya tidak ikut dihitung
    yy=np.where(m.any(1))[0][-1];xx=np.where(m[yy-30:yy+1].any(0))[0];return [int(a0),int(b0),round(float(xx.mean()),1),int(yy)]
def kunci(nama,M=10):
    J=BAHAN[nama];A,Z,n=J['awal'],J['akhir'],J['n'];os.makedirs(GERAK+nama,exist_ok=True);x0,y0=J['kotak'][:2]
    if J.get('berhenti'):u=np.arange(n)/(n-1);S=A+(Z-A)*(u*1.1-.1*u**3) # laju sapuan biasa, lalu melambat sampai diam
    else:S=A+(Z-A)*np.arange(n)/n
    S=[int(round(s*M)) for s in S]
    with ProcessPoolExecutor(6) as ex:B=list(ex.map(satu,[(nama,i,s) for i,s in enumerate(S)],chunksize=8))
    B=np.array(B,float);B[:,2:]=np.round(B[:,2:],1);json.dump(dict(cm=J['cm'],kaki=[J['kaki'][0]-x0,J['kaki'][1]-y0],sumber=S,bingkai=B.tolist()),open(GERAK+nama+'/data.json','w'));print(nama,n,'ujung sapu x',B[::8,2].astype(int).tolist(),'y',B[::8,3].astype(int).tolist())
if __name__=='__main__':
    if len(sys.argv)<3 or sys.argv[1] not in('ambil','putar','halus','kunci'):sys.exit(__doc__ or 'Pilih: ambil, halus, atau kunci, lalu namanya')
    if sys.argv[1]=='halus':halus(sys.argv[2],dari=sys.argv[3] if len(sys.argv)>3 else None)
    else:{'ambil':ambil,'putar':putar,'kunci':kunci}[sys.argv[1]](sys.argv[2])
