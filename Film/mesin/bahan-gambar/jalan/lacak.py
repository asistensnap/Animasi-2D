# Ukur berapa titik telapak yang menapak bergeser di tiap bingkai video. Kotak telapaknya khusus untuk video ini; video lain: lihat gambarnya, lalu ganti angkanya.
import numpy as np,json
from PIL import Image
G={}
def B(f):
    if f not in G:G[f]=np.asarray(Image.open(f'b3/{f:03d}.png').convert('RGB')).astype(np.int16)
    return G[f]
def cocok(f,h,k,dx,dy=range(-6,7)):
    x0,y0,x1,y1=k;P=B(f)[y0:y1,x0:x1]
    # hanya titik sepatu (bukan hijau) yang dihitung
    M=(P[...,1]-np.maximum(P[...,0],P[...,2]))<70;best=None
    def e(a,b):
        d=np.abs(P-B(h)[y0+b:y1+b,x0+a:x1+a]).mean(2);return np.minimum(d,90)[M].mean()
    for a in dx:
        for b in dy:
            q=e(a,b)
            if best is None or q<best[0]:best=(q,a,b)
    q,a,b=best;l,r=e(a-1,b),e(a+1,b);s=l+r-2*q;return q,a+(.5*(l-r)/s if s>0 else 0),b
def lacak(a,b,k,batas=(-20,6)):
    v={};s=1 if b>a else -1;k=list(k);sisa=0;R=range(batas[0],batas[1]+1) if s>0 else range(-batas[1],-batas[0]+1);t=[]
    for f in range(a,b,s):
        q,dx,dy=cocok(f,f+s,k,R);v[f if s>0 else f-1]=dx*s;z=dx+sisa;g=int(round(z));sisa=z-g;k[0]+=g;k[2]+=g;k[1]+=dy;k[3]+=dy;t.append(f'{f+s}:{dx:.1f}({q:.0f})')
    print(' '.join(t),k);return v
V={}
print('B 0-11');V.update(lacak(0,11,(700,890,815,985)))
print('B 18-14 mundur');V.update(lacak(18,14,(615,890,728,975)))
print('A 18-20');a=lacak(20,18,(810,905,935,1000));print('A 20-33');V.update(a);V.update(lacak(20,33,(810,905,935,1000)))
print('B 33-35');V.update(lacak(35,33,(925,900,1050,985)))
print('B 65-77');V.update(lacak(65,77,(1118,890,1248,985)))
print('kaki akhir 77-95');V.update(lacak(95,77,(1210,880,1325,975)))
q,sb,dy=cocok(35,65,(925,900,1050,985),range(160,230));print('sambung 35->65',q,sb,dy)
for f in (11,12,13):V[f]=np.interp(f,[10,14],[V[10],V[14]])
json.dump(dict(v={str(k):float(x) for k,x in V.items()},sambung=float(sb),dy=int(dy)),open('lacak2.json','w'));print({k:round(float(x),1) for k,x in sorted(V.items())})
