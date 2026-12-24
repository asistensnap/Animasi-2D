"""Keras tiap kalimat menurut telinga (bobot K seperti LUFS), bagian yang diam tidak dihitung. Bandingkan dengan scene yang sudah disetujui.
   python Film/mesin/periksa_keras.py <menit-1.mjs> <video 1> <menit-2.mjs> <campuran 2.wav>"""
import sys,json,os,pathlib,subprocess,numpy as np
from scipy.signal import lfilter
def K(x): # ITU-R BS.1770, 48 kHz
    x=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x);return lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],x)
for n,f in zip(sys.argv[1::2],sys.argv[2::2]):
    U=json.loads(subprocess.run(['node','-e','import(process.argv[1]).then(m=>{console.log(JSON.stringify(m.TEKS.map(u=>[u.id,u.siapa||u.id,u.a,u.b])));process.exit(0)})',pathlib.Path(n).resolve().as_uri()],capture_output=True,text=True,encoding='utf8').stdout.strip().splitlines()[-1])
    a=K(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32));O={};A=[]
    for id,who,x,y in U:
        q=a[int(x*48000):int(y*48000)];w=np.array([np.mean(q[i:i+4800]**2) for i in range(0,len(q)-4800,1200)]);w=w[w>w.max()*.03];v=round(float(10*np.log10(w.mean()+1e-12)+2.3),1);O.setdefault(who,[]).append((id,v));A.append(v)
    print(os.path.basename(n),'tengah',np.median(A),'terpelan',min(A),'terkeras',max(A))
    for k,v in O.items():print('  ',k,v)
