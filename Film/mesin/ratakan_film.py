# Meratakan suara seluruh film gabungan. Jalankan sesudah gabung.mjs dan sebelum lengkap.mjs. Gambar tidak disentuh.
#   python Film/mesin/ratakan_film.py <nama-episode>          ukur, ratakan, tulis ke editor/proyek-awal.json dan editor/ratakan.json
#   python Film/mesin/ratakan_film.py <nama-episode> --ukur   hanya mengukur
# Yang diratakan (menurut telinga, bobot K, bagian diam tidak dihitung):
#   1. setiap kalimat disamakan dengan nilai tengah semua kalimat. Teriakan dan tawa boleh 1,5 dB lebih keras.
#   2. suasana tiap scene paling pelan 23 dB di bawah dialog, jadi tidak ada scene yang tiba-tiba sepi.
#   3. dialog minimal 12,5 dB di atas jumlah suara lain. Hanya efek dan musik pendek yang memang menutupi kalimat itu yang diturunkan.
# Boleh diulang: angka yang sudah ditambahkan disimpan di "rata" tiap potongan dan dihitung ulang dari awal.
import json,os,re,sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np,soundfile as sf
from scipy.signal import lfilter
SR,BL=48000,4800;ED=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'episode',sys.argv[1],'editor');PJ=os.path.join(ED,'proyek-awal.json')
BEDA,SUASANA,BEBAS,TERIAK=12.5,23,.5,1.5;p=json.load(open(PJ,encoding='utf8'));G=p['penguat'];db=lambda d:10**(d/20)
def K(x):a=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x,axis=0);return lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],a,axis=0)
def baca(f):
    x,r=sf.read(os.path.join(ED,f),always_2d=True,dtype='float32');assert r==SR,f;return np.repeat(x,2,1) if x.shape[1]==1 else x
nama=sorted({s['berkas'] for s in p['suara']})
with ThreadPoolExecutor(4) as e:C=dict(zip(nama,e.map(baca,nama)))
N=int(sum((g['b']-g['a'])/g.get('laju',1) for g in p['gambar'])/60*SR)//BL+10
def energi(s): # tenaga tiap 0,1 detik di garis waktu film, tanpa "rata"
    a=int(round(s.get('a',0)*SR));x=C[s['berkas']][a:a+int(round(s['lama']*SR))];q=np.arange(len(x))/SR;m,h=max(s.get('muncul') or 0,.004),max(s.get('hilang') or 0,.004)
    g=s.get('dasar',1)*db(-s.get('rata',0))*s.get('keras',1)*p['jalur'][s['jalur']]['keras'];x=K(x*(g*np.clip(np.minimum(np.minimum(1,q/m),(len(x)/SR-q)/h),0,1))[:,None]);i=int(round(s['mulai']*SR));k0=i//BL;v=np.zeros(((len(x)+i%BL)//BL+1)*BL);v[i%BL:i%BL+len(x)]=(x**2).sum(1)
    return k0,v.reshape(-1,BL).mean(1)
with ThreadPoolExecutor(4) as e:E=list(e.map(energi,p['suara']))
S=p['suara'];rata=np.zeros(len(S));lv=lambda e:-.691+10*np.log10(np.mean(e)+1e-12)+G
def jumlah(jalur,r):
    y=np.zeros(N)
    for i,s in enumerate(S):
        if s['jalur'] in jalur:k,v=E[i];n=min(len(v),N-k);y[k:k+n]+=v[:n]*10**(r[i]/10)
    return y
D=sorted([i for i,s in enumerate(S) if s['jalur']=='dialog'],key=lambda i:S[i]['mulai']);J={i:slice(int(S[i]['mulai']*10),int(np.ceil((S[i]['mulai']+S[i]['lama'])*10))) for i in D}
def bareng(i):return [j for j in D if j!=i and min(S[i]['mulai']+S[i]['lama'],S[j]['mulai']+S[j]['lama'])-max(S[i]['mulai'],S[j]['mulai'])>.5*min(S[i]['lama'],S[j]['lama'])] # kalimat yang diucapkan berdua
def keras(i,r=0): # kalimat yang diucapkan bersamaan diukur sebagai satu suara, supaya jumlahnya tidak terlalu keras
    k,v=E[i];q=bareng(i)
    if q:
        n0=min(E[j][0] for j in [i]+q);v=np.zeros(max(E[j][0]+len(E[j][1]) for j in [i]+q)-n0)
        for j in [i]+q:v[E[j][0]-n0:E[j][0]-n0+len(E[j][1])]+=E[j][1]
    return lv(v[v>v.max()*.05])+r
def porsi(n,i,r): # bagian tenaga potongan n dari semua suara lain selama kalimat i
    k,v=E[n];y=np.zeros(N);m=min(len(v),N-k);y[k:k+m]=v[:m]*10**(r[n]/10);return y[J[i]].mean()/max(1e-15,jumlah(['suasana','efek','musik'],r)[J[i]].mean())
def beda(r):d=jumlah(['dialog'],r);l=jumlah(['suasana','efek','musik'],r);return {i:lv(d[J[i]][d[J[i]]>d[J[i]].max()*.05])-lv(l[J[i]]) for i in D}
scene=lambda s:s['id'].split('-')[0]
def laporan(r,judul):
    B=beda(r);print('\n'+judul)
    for k in dict.fromkeys(scene(S[i]) for i in D):
        v=np.array([keras(i,r[i]) for i in D if scene(S[i])==k]);b=[B[i] for i in D if scene(S[i])==k];a=jumlah(['suasana'],r);t=[int(min(S[i]['mulai'] for i in D if scene(S[i])==k)*10),int(max(S[i]['mulai'] for i in D if scene(S[i])==k)*10)];print(f"  {k}: {len(v)} kalimat, tengah {np.median(v):.1f}, paling pelan {v.min():.1f}, paling keras {v.max():.1f} | dialog di atas suara lain paling sedikit {min(b):.1f} dB | suasana {-.691+10*np.log10(np.median(a[t[0]:t[1]])+1e-12)+G:.1f}")
    return B
lama=np.array([s.get('rata',0) for s in S]);laporan(lama,'Sekarang' if not lama.any() else 'Sekarang (sudah pernah diratakan)')
if '--ukur' in sys.argv:sys.exit()
target=float(np.median([keras(i) for i in D]))
for i in D: # 1. kalimat
    t=S[i]['nama'];huruf=re.sub('[^A-Za-z]','',t);T=target+(TERIAK if (len(huruf)>6 and huruf.isupper()) or 'haha' in t.lower() else 0);d=T-keras(i);rata[i]=0 if abs(d)<=BEBAS else max(-3,min(3,d-np.sign(d)*.2))
for k in dict.fromkeys(scene(s) for s in S): # 2. suasana
    q=[i for i,s in enumerate(S) if s['jalur']=='suasana' and scene(s)==k]
    if not q:continue
    a=jumlah(['suasana'],rata);t0=int(min(S[i]['mulai'] for i in q)*10);t1=int(max(S[i]['mulai']+S[i]['lama'] for i in q)*10);naik=target-SUASANA-(-.691+10*np.log10(np.median(a[t0:t1])+1e-12)+G)
    if naik>.5:rata[q]+=min(5,naik)
for _ in range(6): # 3. suara lain yang menutupi kalimat
    B=beda(rata);ubah=0
    for i in D:
        if B[i]>=BEDA-.05:continue
        a,b=S[i]['mulai'],S[i]['mulai']+S[i]['lama']
        for n,s in enumerate(S):
            if s['mulai']<b and s['mulai']+s['lama']>a and (s['jalur']=='efek' or s['jalur']=='musik' and s['lama']<12) and rata[n]>-8 and porsi(n,i,rata)>.05:rata[n]=max(-8,rata[n]-min(2.5,(BEDA-B[i])*1.1));ubah=1
    if not ubah:break
B=laporan(rata,'Sesudah diratakan');print('\nYang diubah lebih dari 0,5 dB:')
for i,s in enumerate(S):
    if abs(rata[i])>.5:print(f"  {s['id']:13s}{s['mulai']:6.1f}  {rata[i]:+.1f} dB  {s['nama'][:44]}")
sisa=[(S[i]['id'],round(B[i],1)) for i in D if B[i]<12];print('\nMasih di bawah 12 dB:',sisa or 'tidak ada')
for i,s in enumerate(S):
    s['dasar']=round(s.get('dasar',1)*db(rata[i]-s.get('rata',0)),5)
    if rata[i] or 'rata' in s:s['rata']=round(float(rata[i]),3)
json.dump({s['id']:s['rata'] for s in S if s.get('rata')},open(os.path.join(ED,'ratakan.json'),'w',encoding='utf8'),indent=0)
with open(PJ+'.baru','w',encoding='utf8',newline='') as f:json.dump(p,f,ensure_ascii=False,indent=1)
os.replace(PJ+'.baru',PJ);print('Ditulis:',PJ)
