# Suara pembuka dan penutup. Musik pembuka = bahan/suara/6-efek/TOON Opening.mp3 (dari video pembuka lama pemilik film, atas permintaannya); bunyi lainnya buatan ElevenLabs
# (bahan/suara/9-buatan-elevenlabs) dan dentum rendah yang dihitung di sini.
#   python Film/pembuka-penutup/suara.py folder-keluar      menulis pembuka.wav dan penutup.wav (48 kHz)
# Waktunya dibaca dari pembuka-penutup.mjs, jadi kalau geraknya digeser bunyinya ikut.
import json,os,subprocess,sys
import numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
from fractions import Fraction
R=48000;SINI=os.path.dirname(os.path.abspath(__file__));BAHAN=os.path.join(SINI,'..','bahan','suara','9-buatan-elevenlabs')
W=json.loads(subprocess.check_output(['node',os.path.join(SINI,'pembuka-penutup.mjs'),'waktu','x'],text=True));A,Z=W['A'],W['Z']
simpan={}
def baca(n):
    if n not in simpan:
        x,r=sf.read(os.path.join(BAHAN,n+'.mp3'),always_2d=True);x=np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2]
        if r!=R:x=resample_poly(x,R//np.gcd(R,r),r//np.gcd(R,r),axis=0)
        simpan[n]=x/abs(x).max()
    return simpan[n]
def nada(x,k):   # k > 1 = lebih tinggi dan lebih pendek
    f=Fraction(1/k).limit_denominator(48);return resample_poly(x,f.numerator,f.denominator,axis=0)
db=lambda d:10**(d/20)
class Klip:
    def __init__(s,lama):s.n=int(lama*R);s.musik=np.zeros((s.n,2));s.efek=np.zeros((s.n,2))
    def taruh(s,ke,x,t):   # t = detik mulai bunyi di klip
        i=int(round(t*R));a=max(0,-i);b=min(len(x),s.n-i)
        if b>a:ke[i+a:i+b]+=x[a:b]
    def efek_(s,nama,t,puncak=0,d=0,k=1,arah=0,habis=None,balik=False,mulai=0):   # puncak = letak serangan di berkasnya; bunyinya digeser supaya serangan itu jatuh di t
        x=baca(nama)[int(mulai*R):];x=nada(x,k) if k!=1 else x.copy();p=(puncak-mulai)/k
        if balik:x=x[::-1].copy();p=len(x)/R-p
        if habis:n=int(habis*R);x=x[:n].copy();m=min(len(x),int(.05*R));x[-m:]*=np.linspace(1,0,m)[:,None]
        m=min(len(x),int(.003*R));x[:m]*=np.linspace(0,1,m)[:,None];x=x*db(d)*np.array([1-max(0,arah)*.6,1+min(0,arah)*.6]);s.taruh(s.efek,x,t-p)
    def dentum(s,t,d=-6,f0=95,f1=44,lama=.55):   # pukulan rendah
        n=int(lama*R);q=np.arange(n)/R;f=f1+(f0-f1)*np.exp(-q*22);x=np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-q*7.5)*np.minimum(1,q/.004);x[-480:]*=np.linspace(1,0,480);s.taruh(s.efek,np.repeat(x[:,None],2,1)*db(d),t)
    def kentongan(s,t,d=0,k=1,arah=0):   # ciri khas: ketukan bambu, dengan gema kecil supaya terdengar seperti di gang
        x=np.zeros((int(.9*R),2));a=nada(baca('kentongan-1')[:int(.42*R)],k);b=nada(baca('kentongan-2')[:int(.10*R)],k);a=a.copy();a[-2400:]*=np.linspace(1,0,2400)[:,None];x[:len(a)]+=a;x[:len(b)]+=b*.45
        n=int(.38*R);h=np.random.default_rng(4).standard_normal((n,2))*np.exp(-np.arange(n)/R*13)[:,None];h=sosfilt(butter(2,[350,3800],'bandpass',fs=R,output='sos'),h,axis=0);h/=np.sqrt((h**2).sum(0))
        w=np.stack([fftconvolve(x[:,i],h[:,i])[:len(x)] for i in (0,1)],1);x[int(.012*R):]+=.26*w[:-int(.012*R)];x[-4800:]*=np.linspace(1,0,4800)[:,None];s.taruh(s.efek,x*db(d)*np.array([1-max(0,arah)*.6,1+min(0,arah)*.6]),t-.003)
    def suasana(s,nama,rms,kurva,arah=None,mulai=0):   # bunyi panjang, kerasnya diatur dari rata-ratanya (dB); kurva dan arah (kiri -1, kanan 1) berubah menurut detik klip
        x=baca(nama)[int(mulai*R):][:s.n].copy();x*=db(rms)/np.sqrt((x[:int(1.5*R)]**2).mean());q=np.arange(len(x))/R;x*=db(np.interp(q,*zip(*kurva)))[:,None]
        if arah:g=np.interp(q,*zip(*arah));x*=np.stack([1-np.maximum(0,g)*.7,1+np.minimum(0,g)*.7],1)
        s.efek[:len(x)]+=x
    def lagu(s,nama,dari,kurva,akhir):   # dari = detik di berkas yang jatuh di detik 0 (boleh negatif); kurva = [(detik, dB), ...]
        x=baca(nama);x=(np.concatenate([np.zeros((int(-dari*R),2)),x]) if dari<0 else x[int(dari*R):])[:s.n].copy();q=np.arange(len(x))/R;x=x*db(np.interp(q,*zip(*kurva)))[:,None];x[:240]*=np.linspace(0,1,240)[:,None]
        a,b=akhir;x*=np.clip((b-q)/(b-a),0,1)[:,None]**1.5;s.musik[:len(x)]+=x
    def tulis(s,p,target):
        # Bising sangat rendah dibuang, lalu keras lembutnya disamakan dengan film dan puncaknya dijaga
        x=sosfilt(butter(2,28,'highpass',fs=R,output='sos'),s.musik+s.efek,axis=0);x*=db(target-keras(x));batas=db(-1.6);e=abs(x).max(1);jendela=int(.004*R)
        g=np.minimum(1,batas/np.maximum(e,1e-9));from_=np.lib.stride_tricks.sliding_window_view(np.pad(g,(jendela,jendela),constant_values=1),2*jendela+1).min(1);h=np.hanning(jendela*2+1);h/=h.sum();g=np.convolve(np.pad(from_,jendela,mode='edge'),h,'valid');x*=g[:,None]
        sf.write(p,x,R,subtype='PCM_24');print(os.path.basename(p),f'{len(x)/R:.2f} detik, {keras(x):.1f} LUFS, puncak {20*np.log10(abs(x).max()):.1f} dB, penahan puncak paling besar {20*np.log10(g.min()):.1f} dB')
def keras(x):   # keras rata-rata menurut BS.1770 (LUFS)
    from scipy.signal import lfilter
    y=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x,axis=0);y=lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],y,axis=0)
    n,h=int(.4*R),int(.1*R);z=np.array([(y[i:i+n]**2).mean(0).sum() for i in range(0,len(y)-n+1,h)]);L=-.691+10*np.log10(z+1e-12);k=z[L>-70];k=k[-.691+10*np.log10(k)>-.691+10*np.log10(k.mean())-10];return -.691+10*np.log10(k.mean())
KETUK=[1.05,1.05,1.25,.84]   # tinggi nada tok tok tok ... TOK saat logonya jadi
def ruang(x,campur,lama=.32,redam=15,biji=7):   # gema kecil seperti di dalam ruangan
    n=int(lama*R);h=np.random.default_rng(biji).standard_normal((n,2))*np.exp(-np.arange(n)/R*redam)[:,None];h=sosfilt(butter(2,[300,5200],'bandpass',fs=R,output='sos'),h,axis=0);h/=np.sqrt((h**2).sum(0));x=np.concatenate([x,np.zeros((n,2))])
    return x+campur*np.stack([fftconvolve(x[:,i],h[:,i])[:len(x)] for i in (0,1)],1)

def pembuka(p):
    # Musiknya "TOON Opening" milik pemilik film, dari detik 0 seperti di video pembuka lamanya. Atas permintaannya musik yang paling keras dan tidak dipelankan;
    # suara kucing "Subscribe!" tetap ada tetapi KUCING dB di bawah musik di saat yang sama
    k=Klip(A['habis']+.10);b=A['bicara']
    k.lagu('../6-efek/TOON Opening',0,[(0,0),(9,0)],(A['habis']-.45,A['habis']+.05))
    s=baca('subscribe-kartun');s=s*db(np.interp(np.arange(len(s))/R,[0,.50,.62],[5,5,0]))[:,None];x=ruang(nada(s,A['cepat']),.10);i=int(b*R);j=slice(i+int(.15*R),i+int(1.45*R));d=keras(k.musik[j])-keras(x[j.start-i:j.stop-i])
    k.taruh(k.efek,x*db(d+KUCING),b);print(f'musik saat kucing bicara {keras(k.musik[j]):.1f} LUFS, kucing {keras(k.efek[j]):.1f} LUFS')
    k.tulis(p,MUSIK)
KUCING,MUSIK=-5,-13.5   # MUSIK = keras pembuka (LUFS), disamakan dengan dialog film
def penutup(p):
    k=Klip(Z['habis']);h=Z['puncak'];g=Z['gang'];r=Z['redup'];v=Z['vespa']+(1920-670)/(Z['laju']*60)   # v = saat Vespa tepat di tengah layar
    # Adegan gang: suasana siang, Vespa datang dari kanan lalu pergi ke kiri, langkah Alin dan Bu Yati tepat di tiap pijakan (detiknya dibaca dari videonya)
    k.suasana('suasana-gang-siang',-31,[(0,-30),(.5,0),(r,0),(h-.3,-14),(h,-60),(20,-60)])
    m=baca('vespa-pergi');n=int((v+.1)*R);d=np.zeros((n+R,2));w=np.hanning(int(.40*R))[:,None];rng=np.random.default_rng(3)
    for a in range(0,n,int(.20*R)):q=int(rng.uniform(.02,.32)*R);d[a:a+len(w)]+=m[q:q+len(w)]*w   # mesin yang mendekat = potongan awal rekamannya disambung-sambung
    d=nada(d[:n],1.05);q=np.arange(len(d))/R;d*=(db(np.interp(q,[0,.5,v-.5,v],[-34,-21,-3,0]))*np.clip((v-q)/.12+.5,0,1))[:,None];y=m*np.clip(np.arange(len(m))/R/.12,0,1)[:,None];y=np.concatenate([np.zeros((int((v-.06)*R),2)),y])[:k.n]
    x=np.zeros((k.n,2));x[:len(d)]+=d;x[:len(y)]+=y;q=np.arange(k.n)/R;e=np.interp(q,[0,Z['vespa'],v,v+1.6,20],[.9,.8,0,-.85,-.95]);x*=np.stack([1-np.maximum(0,e)*.7,1+np.minimum(0,e)*.7],1)*db(np.interp(q,[0,r,r+.8,20],[0,0,-30,-60]))[:,None]
    x*=db(-19)/np.sqrt((x[int((v-.4)*R):int((v+.4)*R)]**2).mean());k.efek+=x
    for i,t in enumerate([1.84,2.52,3.17,3.80,4.45,5.15,5.75]):k.efek_('langkah-sandal-'+'34'[i%2],g+t,(.083,.237)[i%2],-11-max(0,t-4.9)*5,1.08,min(.9,.05+(t-2)*.24))
    for i,t in enumerate([2.06,2.68,3.23,3.83,4.32,4.93,5.47,6.08]):k.efek_('langkah-sandal-'+'21'[i%2],g+t,(.196,.217)[i%2==0],-12.5-max(0,t-5.3)*5,.86,min(.9,-.1+(t-2)*.22))
    # Musik dan bunyinya sama dengan contoh pertama (pilihan pemilik film, 24 Desember 2026): musik gang santai, musik logo, kentongan, dan ketawa kecil saat tokohnya mengintip
    k.lagu('musik-gang-santai',0,[(0,-40),(.35,-9),(r-.2,-9),(h-.9,-22),(h-.2,-50),(20,-60)],(h-.3,h-.1))
    k.lagu('penutup-musik',4.0-h,[(0,4),(r,6),(h-.30,2),(h-.02,0),(h,0),(20,0)],(Z['habis']-.75,Z['habis']-.02))
    k.efek_('sapuan-cair-2',Z['sapu']+.36,.27,-8);k.efek_('sapuan-cair-1',Z['sapu']+.55,.16,-15,.85)
    k.efek_('kilau-2',Z['garis']+.05,0,-19)
    for i,t in enumerate(Z['tok']):k.kentongan(t,-4,KETUK[i],(i-1)*.2)
    k.efek_('sapuan-cair-1',h-.02,.16,-16,.8,balik=True);k.kentongan(h,-1,KETUK[3]);k.dentum(h,-5);k.efek_('letup',h+.01,.11,-10,.6)
    k.efek_('kilau-1',Z['kilau']+.1,0,-17);k.efek_('letup',Z['sembunyi']+.34,.11,-8,.55)
    k.efek_('lompat',Z['intip']+.03,.13,-10,1.12);k.efek_('letup',Z['kedipIntip']+.08,.11,-12,2);k.efek_('sapuan-cair-2',Z['habisTutup']-.20,.27,-18,1.2);k.efek_('letup',Z['habisTutup']-.05,.11,-9,.8,habis=.17)
    k.tulis(p,-15)
if __name__=='__main__':
    os.makedirs(sys.argv[1],exist_ok=True);pembuka(os.path.join(sys.argv[1],'pembuka.wav'));penutup(os.path.join(sys.argv[1],'penutup.wav'))
