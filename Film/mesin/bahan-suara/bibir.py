# Mencocokkan bentuk bibir dengan rekaman, huruf demi huruf.
# Pakai: python bibir.py <folder dialog> [--gambar keluar.png kode ...]
# Membaca dialog.json (teks dan waktu tiap kata) dan <kode>.wav, lalu menulis bibir.json: {kode: [[detik, bentuk], ...]}.
# Bentuk: M tertutup, S terbuka kecil, A terbuka lebar, O bulat, E gigi terlihat. Dibaca pemain() lewat siapkanUcapan({bibir}).
# Kalau ada kalimat yang meleset, tulis urutan yang benar di bibir-koreksi.json (bentuknya sama); isinya selalu menang.
import json,os,re,sys
import numpy as np
from scipy.io import wavfile
H=.01
# Kata yang huruf e-nya dibaca seperti pada "besok" (é). Selain ini e dibaca pepet (seperti "sejak").
E_KERAS={'besti','rame','sore','budek','capek','jelek','oke','merem','kare','sate','bebek','cewek','dek','deh','sreg','meja','nenek','pelan-pelan','eh','merek','es','joget','teh','tempe','cabe','gede','geng','live'}
KHUSUS={'live':['l','a','i','f'],'besti':['b','é','s','t','i'],'nggak':['ng','g','a','k'],'eh':['é','h'],'oke':['o','k','é'],'ketemu':['k','ə','t','ə','m','u'],'rame':['r','a','m','é'],'budek':['b','u','d','é','k'],'buset':['b','u','s','é','t'],'gede':['g','ə','d','é'],'bang':['b','a','ng'],'casting':['k','a','s','t','i','ng'],'jon':['j','o','n']}
def bunyi(kata):
    w=re.sub(r'[^a-z\-]','',kata.lower()).strip('-')
    if '-' in w:return sum((bunyi(x) for x in w.split('-')),[])
    if w in KHUSUS:return KHUSUS[w]
    w=re.sub(r'([aiueo])\1+',r'\1',w);r=[];i=0;keras=w in E_KERAS
    while i<len(w):
        if w[i:i+2] in('ng','ny','sy','kh'):r.append(w[i:i+2]);i+=2;continue
        c=w[i];r.append({'e':'é' if keras or i==len(w)-1 else 'ə','c':'c','q':'k','x':'s','v':'f','z':'s'}.get(c,c));i+=1
    return r
VOKAL='aiuoéə'
# sasaran: keras (0 = paling keras, dB/40 ke bawah), desis, bukaan (F1), depan (F2); bobot tiap ciri; lama rata-rata dan sebaran (bingkai 10 md)
def sasaran(p):
    V={'a':(.06,0,.95,.45),'ə':(.16,0,.50,.45),'é':(.12,0,.48,.80),'i':(.18,.05,.12,.95),'o':(.12,0,.50,.10),'u':(.20,0,.15,.08)}
    if p in V:return V[p],(1.6,1.0,1.8,1.4),(9,5) if p!='ə' else (6,3)
    if p in('m','n','ng','ny'):return (.32,0,.10,.40),(1.8,1.0,1.0,.25),(7,3)
    if p in('s','c','sy'):return (.50,.95,.3,.8),(.8,3.0,0,0),(9,4)
    if p in('p','t','k'):return (.85,.35,.3,.5),(2.2,.3,0,0),(7,3.5)
    if p in('b','d','g','j'):return (.55,.15,.12,.4),(1.8,.4,.5,0),(6,3)
    if p in('h','f','kh'):return (.55,.4,.4,.5),(1.4,.8,0,0),(6,3)
    return (.24,0,.32,.45),(1.4,.8,.8,.3),(5,2.5)   # l r w y
def ciri(x,sr):
    n=int(sr*.025);h=int(sr*H);N=len(x)//h+1;x=np.pad(x,(n//2,n));F=np.stack([x[i*h:i*h+n] for i in range(N)])*np.hanning(n);S=np.abs(np.fft.rfft(F,1024*(2 if sr>30000 else 1)))**2
    f=np.fft.rfftfreq(1024*(2 if sr>30000 else 1),1/sr);p=lambda a,b:S[:,(f>=a)&(f<b)].sum(1)+1e-12
    e=10*np.log10(p(80,8000));puncak=np.percentile(e,96);keras=np.clip((puncak-e)/40,0,1.3)
    desis=np.clip(p(3800,11000)/p(80,11000)*2.2,0,1)
    suara=(keras<.45)&(desis<.35)
    b1=10*np.log10(p(550,1100)/p(150,500));b2=10*np.log10(p(1700,3200)/p(600,1500))
    def ratakan(v):
        a,b=np.percentile(v[suara],[7,93]) if suara.sum()>20 else (v.min(),v.max()+1);return np.clip((v-a)/(b-a+1e-6),0,1)
    halus=lambda v:np.convolve(np.pad(v,1,'edge'),[.25,.5,.25],'valid')
    return np.stack([halus(keras),halus(desis),halus(ratakan(b1)),halus(ratakan(b2))],1)
def cocokkan(x,sr,kata):
    C=ciri(x,sr);N=len(C);U=[('sil',None,None)]
    for k,(w,a,b) in enumerate(kata):
        B=bunyi(w)
        for i,p in enumerate(B):U.append((p,a/H if i==0 else None,b/H if i==len(B)-1 else None))
        U.append(('sil',None,None))
    K=len(U);INF=1e9;D=np.full((K+1,N+1),INF);D[0,0]=0;asal=np.zeros((K+1,N+1),int)
    for k,(p,awal,akhir) in enumerate(U):
        if p=='sil':biaya=np.clip(.80-C[:,0],0,1)*3.4;mu,sd,mx=0,1e9,N
        else:
            t,w,(mu,sd)=sasaran(p);biaya=(np.abs(C-np.array(t))*np.array(w)).sum(1);mx=70 if p in VOKAL else 24
        J=np.concatenate([[0],np.cumsum(biaya)])
        for d in range(0 if p=='sil' else 2 if p not in VOKAL else 3,min(mx,N)+1):
            s=np.arange(0,N-d+1);e=s+d;v=D[k,s]+J[e]-J[s]
            if p!='sil':v=v+(.5*((d-mu)/sd)**2 if d<mu else .5*((d-mu)/(sd*(2.6 if p in VOKAL else 1.6)))**2*.6)*.9
            if awal is not None:v=v+.02*np.maximum(0,np.abs(s-awal)-4)**2
            if akhir is not None:v=v+.006*np.maximum(0,np.abs(e-akhir)-6)**2
            baik=v<D[k+1,e];D[k+1,e]=np.where(baik,v,D[k+1,e]);asal[k+1,e]=np.where(baik,d,asal[k+1,e])
    r=[];e=N
    for k in range(K,0,-1):d=asal[k,e];r.append((U[k-1][0],(e-d)*H,e*H));e-=d
    return [q for q in r[::-1] if q[2]>q[1]],C
def bentuk(B,C):
    r=[]
    for i,(p,a,b) in enumerate(B):
        keras=C[int(a/H):max(int(a/H)+1,int(b/H)),0].min();lama=b-a
        if p=='sil':
            if lama>=.11 or i in(0,len(B)-1):r.append([a,b,'M',2])
        elif p in 'mbp':r.append([a,b,'M',3])
        elif p=='a':r.append([a,b,'A' if keras<.42 and lama>=.04 else 'S',2])
        elif p in 'ou' or p=='w':r.append([a,b,'O',2])
        elif p=='i':r.append([a,b,'E' if lama>=.06 else 'S',1])
        elif p in 'éə':r.append([a,b,'S',1])
        elif p in('s','c','sy','j','f','y'):r.append([a,b,'E' if lama>=.07 else 'S',0])
        elif p in('t','d','n','ny','l','r'):r.append([a,b,'S',0])
        # k g h ng: mulut tetap pada bentuk vokal di dekatnya
    return r
def rapikan(r,akhir):
    # Bibir mendahului suara 0,03 detik. Tiap bentuk bertahan minimal 0,065 detik; yang penting (bibir rapat, vokal) menang atas huruf kecil.
    L=[[max(0,a-.03),b-.03,s,q] for a,b,s,q in r];i=0
    gabung=lambda L:[x for k,x in enumerate(L) if k==0 or x[2]!=L[k-1][2]]
    for k in range(len(L)-1):L[k][1]=L[k+1][0]
    if L:L[-1][1]=akhir
    while True:
        P=[]
        for x in L:
            if P and P[-1][2]==x[2]:P[-1][1]=x[1];P[-1][3]=max(P[-1][3],x[3])
            else:P.append(list(x))
        L=P;pendek=[k for k in range(len(L)) if L[k][1]-L[k][0]<.065 and len(L)>1]
        if not pendek:break
        k=min(pendek,key=lambda k:(L[k][3],L[k][1]-L[k][0]));x=L[k]
        if x[3]>=2:   # bibir rapat dan vokal jangan hilang: pinjam waktu dari tetangga yang lebih panjang
            kurang=.066-(x[1]-x[0]);kiri=L[k-1] if k else None;kanan=L[k+1] if k+1<len(L) else None
            ruang=lambda t:0 if t is None else (t[1]-t[0])-.066
            if ruang(kiri)>=kurang and (ruang(kiri)>=ruang(kanan) or x[2]=='M'):x[0]-=kurang;kiri[1]=x[0];continue
            if ruang(kanan)>=kurang:x[1]+=kurang;kanan[0]=x[1];continue
        if k==0:L[1][0]=x[0]
        elif k==len(L)-1:L[k-1][1]=x[1]
        elif L[k-1][3]<=L[k+1][3] and L[k+1][3]<3:L[k+1][0]=x[0]
        else:L[k-1][1]=x[1]
        L.pop(k)
    r=[[round(a,3),s] for a,b,s,q in L]
    if r and r[0][1]!='M' and r[0][0]>.02:r.insert(0,[0,'M'])
    return r
def baca(p):
    sr,x=wavfile.read(p);x=x.astype(float)/(np.iinfo(x.dtype).max if x.dtype.kind=='i' else 1);return (x.mean(1) if x.ndim>1 else x),sr
if __name__=='__main__':
    F=sys.argv[1];D=json.load(open(os.path.join(F,'dialog.json'),encoding='utf8'));gambar=sys.argv[4:] if '--gambar' in sys.argv else [];hasil={};simpan={};kf=os.path.join(F,'bibir-koreksi.json');koreksi=json.load(open(kf,encoding='utf8')) if os.path.exists(kf) else {}
    for k,d in D.items():
        if gambar and k not in gambar:continue
        x,sr=baca(os.path.join(F,k+'.wav'));B,C=cocokkan(x,sr,d['kata']);hasil[k]=koreksi.get(k) or rapikan(bentuk(B,C),d['lama']);simpan[k]=(x,sr,B)
        lama=[(p,round(a,2),round(c,2)) for p,a,c in B if p not in VOKAL and p!='sil' and c-a>=.2]
        if lama and not gambar and k not in koreksi:print('periksa',k,lama)
    if not gambar:json.dump(hasil,open(os.path.join(F,'bibir.json'),'w',encoding='utf8'),ensure_ascii=False);print(len(hasil),'kalimat dicocokkan')
    else:
        from PIL import Image,ImageDraw,ImageFont
        W,T=1900,250;im=Image.new('RGB',(W,T*len(gambar)),'white');g=ImageDraw.Draw(im);f=ImageFont.truetype('arial.ttf',17);WARNA={'M':'#444','S':'#7aa','A':'#d33','O':'#36c','E':'#c90'}
        for n,k in enumerate(gambar):
            x,sr,B=simpan[k];l=len(x)/sr;h=int(sr*l/W)or 1;w=int(sr*.012);S=np.stack([np.abs(np.fft.rfft(np.pad(x,(w,w*2))[i*h:i*h+w*2]*np.hanning(w*2))) for i in range(W)],1);b=int(5000/(sr/2)*len(S));S=20*np.log10(S[:b][::-1]+1e-5);S=np.clip((S-S.max()+65)/65,0,1);im.paste(Image.fromarray((255-S*255).astype('uint8')).resize((W,170)),(0,n*T+22));X=lambda t:int(t/l*W)
            for p,a,c in B:
                g.line([(X(a),n*T+22),(X(a),n*T+192)],fill='#e22' if p!='sil' else '#2a2')
                if p!='sil':g.text(((X(a)+X(c))//2-4,n*T+2),p,fill='black',font=f)
            Q=hasil[k]+[[l,'M']]
            for (a,s),(c,_) in zip(Q,Q[1:]):g.rectangle([X(a),n*T+196,X(c),n*T+226],fill=WARNA[s]);g.text(((X(a)+X(c))//2-5,n*T+201),s,fill='white',font=f)
            for q,a,c in D[k]['kata']:g.text((X(a),n*T+229),k+' '+q,fill='#06c',font=f)
        im.save(sys.argv[3])
