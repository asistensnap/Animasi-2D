# Campuran suara scene sekarang dibandingkan dengan yang dikunci. python Film/mesin/banding_suara_kunci.py Film/episode/<nama> 1 2 3
import sys,os,glob,numpy as np,soundfile as sf
os.chdir(sys.argv[1])
for n in sys.argv[2:]:
    a=f'menit-{n}/suara/campuran-menit-{n}.wav';q=glob.glob(f'kunci/scene-{n}/**/campuran-menit-{n}.wav',recursive=True)
    if not q:print(n,'tidak ada kunci');continue
    x,r=sf.read(a,dtype='float32');y,_=sf.read(q[0],dtype='float32')
    if len(x)!=len(y):print(n,'PANJANG BEDA',len(x)/r,len(y)/r);continue
    d=np.abs(x-y);d=d.max(1) if d.ndim>1 else d;w=np.array([d[i:i+r].max() for i in range(0,len(d),r)]);t=np.where(w>.002)[0]
    print(n,'sama' if not len(t) else 'BEDA di detik '+' '.join(map(str,t[:30]))+f' (terbesar {w.max():.3f})')
