# Mengukur keseimbangan suara satu menit yang sudah dicampur: tiap kalimat, seberapa jauh dialog di atas suara lain, dan keras suasana di selanya. Menurut telinga (bobot K).
# Pakai dari D:\Animasi 2D:  python Film/mesin/imbang_suara.py Film/episode/<nama-episode>/menit-5     Selisih tiap kalimat minimal 12 dB.
import json,sys,numpy as np,soundfile as sf
from scipy.signal import lfilter
SR=48000;ed=sys.argv[1].rstrip('/\\')+'/editor/';j=json.load(open(ed+'suara.json',encoding='utf8'));N=(int(max(p['mulai']+p['lama'] for p in j['potongan']))+2)*SR;B={k:np.zeros(N) for k in('dialog','suasana','efek','musik')};baca={}
for p in j['potongan']:
    if p['berkas'] not in baca:x,_=sf.read(ed+p['berkas']);baca[p['berkas']]=1;x=x.mean(1)*p['dasar'];i=int(round((p['mulai']-p['a'])*SR));B[p['jalur']][i:i+len(x)]+=x[:N-i]
def K(x):a=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x);return lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],a)
E={k:(K(v)**2).reshape(-1,4800).mean(1) for k,v in B.items()};lv=lambda e:10*np.log10(np.mean(e)+1e-12)
L=[(p['id'],p['mulai'],p['mulai']+p['lama'],p['nama']) for p in j['potongan'] if p['jalur']=='dialog'];L.sort(key=lambda q:q[1]);print('kalimat | dialog | suasana efek musik | selisih')
for i,a,b,n in L:
    s=slice(int(a*10),max(int(a*10)+1,int(b*10)));d=E['dialog'][s];w=d>d.max()*.05;lain=sum(E[k][s] for k in('suasana','efek','musik'));print(f"{i:4s}{a:6.1f}-{b:5.1f} {lv(d[w]):6.1f} | "+' '.join(f"{lv(E[k][s]):6.1f}" for k in('suasana','efek','musik'))+f" | {lv(d[w])-lv(lain):5.1f}  {n[:44]}")
print('sela tanpa kalimat, tiap detik (suasana/efek/musik):');t=0;O=[]
for t in np.arange(0,N/SR-1,1.):
    s=slice(int(t*10),int(t*10)+10)
    if E['dialog'][s].mean()<1e-6:O.append(f"{t:.0f}s {lv(E['suasana'][s]):.0f}/{lv(E['efek'][s]):.0f}/{lv(E['musik'][s]):.0f}")
print(' | '.join(O))
