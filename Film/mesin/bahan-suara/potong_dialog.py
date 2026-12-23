# Memotong rekaman panjang ElevenLabs menjadi satu berkas tiap kalimat, menyamakan kerasnya, lalu menulis data gerak bibir.
#   python potong_dialog.py <folder suara episode> [tujuan]
# Isi folder suara: potong.json, mentah/<nama>.mp3 dan mentah/<nama>.kata.json (hasil transkripsi ElevenLabs).
# potong.json: {"buyati-2":{"siapa":"B","kalimat":{"b01":"Lah.","b02":"Kok gua jadi begini?"}}}
# Kalimat ditulis persis menurut urutan di rekaman. Kalimat yang tidak dipakai diberi nama berawalan "-".
# Hasil: dialog/<kode>.wav (48 kHz, mono, -20 dBFS) dan dialog/dialog.json. Kode yang tidak disebut tidak diubah.
import json,os,re,subprocess,sys
import numpy as np,soundfile as sf
R=48000;KERAS=-20
polos=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
def baca(p):
    x=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(R),'-af','highpass=f=70','-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(x,np.float32).astype(float)
rata=lambda x,n:np.sqrt(np.convolve(x*x,np.ones(n)/n,'same'))
def ucapan(kata):  # tanda emosi seperti [long pause] bukan ucapan
    L=[];dalam=False
    for w in kata:
        if w.get('type','word')!='word':continue
        t=w['text'];buka='[' in t
        if not(dalam or buka) and polos(t):L.append(w)
        dalam=(dalam or buka) and ']' not in t
    return L
def amplop(s):
    n=R//100;e=np.array([np.sqrt(np.mean(s[i:i+n]**2)) for i in range(0,len(s),n)]);return [round(float(min(1,q)),2) for q in e/np.percentile(e,92)]
def main():
    D=sys.argv[1];O=sys.argv[2] if len(sys.argv)>2 else os.path.join(D,'dialog');os.makedirs(O,exist_ok=True)
    J=os.path.join(O,'dialog.json');hasil=json.load(open(J,encoding='utf8')) if os.path.exists(J) else {}
    for nama,r in json.load(open(os.path.join(D,'potong.json'),encoding='utf8')).items():
        x=baca(os.path.join(D,'mentah',nama+'.mp3'));W=ucapan(json.load(open(os.path.join(D,'mentah',nama+'.kata.json'),encoding='utf8'))['words']);k=rata(x,960)
        kuat=10**(KERAS/20)/np.sqrt(np.mean(x[k>.01]**2));i=0;L=[]
        for kode,teks in r['kalimat'].items():
            q=[polos(t) for t in teks.split() if polos(t)];g=W[i:i+len(q)]
            if [polos(w['text']) for w in g]!=q:sys.exit(f'{nama} {kode}: naskah "{teks}" tidak sama dengan yang terdengar "{" ".join(w["text"] for w in g)}". Rekam ulang atau betulkan potong.json.')
            L.append((kode,g));i+=len(q)
        # Batas antar kalimat diambil di titik paling hening di antara dua kalimat.
        B=[0]
        for (_,a),(_,b) in zip(L,L[1:]):
            m=int(max(a[-1]['start'],a[-1]['end']-.25)*R);n=max(m+960,int((b[0]['start']+.05)*R));z=k[m:n];d=np.flatnonzero(z<=max(z.min()*1.5,10**(-52/20)));B.append(m+int(d[len(d)//2]))
        B.append(len(x))
        for (kode,g),b0,b1 in zip(L,B,B[1:]):
            if kode[0]=='-':continue
            s=x[b0:b1]*kuat;m=np.flatnonzero(rata(s,480)>10**(-46/20));a0=max(0,m[0]-600);s=s[a0:min(len(s),m[-1]+2400)].copy()
            s[:240]*=np.linspace(0,1,240);f=min(1400,len(s)//4);s[-f:]*=np.linspace(1,0,f);aw=(b0+a0)/R
            sf.write(os.path.join(O,kode+'.wav'),s,R,subtype='PCM_24')
            hasil[kode]={'siapa':r['siapa'],'lama':round(len(s)/R,3),'puncak':round(float(20*np.log10(np.abs(s).max())),1),'kata':[[w['text'],round(max(0,w['start']-aw),3),round(max(0,w['end']-aw),3)] for w in g],'amplop':amplop(s)}
            print(kode,hasil[kode]['lama'],hasil[kode]['puncak'],' '.join(w['text'] for w in g))
    json.dump(hasil,open(J,'w',encoding='utf8'),ensure_ascii=False)
main()
