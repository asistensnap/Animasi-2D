# Memisahkan lengan bawah dan tangan dari badan pada gambar pose, supaya tangan bisa digerakkan KAKU di engselnya
# tanpa ikut menarik baju atau dada. Hasil: pose-<nama>-badan.png, pose-<nama>-lengan<j>.png, dan "lapis" di pose.json.
#   python lapis_lengan.py [lembar-periksa.jpg]
import json,os,sys
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
AKAR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','tokoh-anime')
# (tokoh, baju, pose, tangan 0 kiri gambar / 1 kanan gambar, engsel: E siku atau W pergelangan)
DAFTAR=[('BuYati','rangka',n,j,'E') for n,j in(('lihat',1),('tiga',1),('mana',0),('mana',1),('kibas',0),('kaget',1),('tunjuk',0))]
DAFTAR+=[('Sutradara','rangka',n,1,'E') for n in('dengar','lepas','jelas','acung','satu','catat')]
DAFTAR+=[('Joko','rangka-kurir-helm','bayar',1,'W'),('Joko','rangka-kurir-helm','pangku',0,'W')]
# Menit 2: python lapis_lengan.py m2 [lembar-periksa.jpg]. Titik bahu, siku, pergelangan, ujung tangan ditulis di sini juga.
M2={
 ('MpokOneng','duduk-sapa'):{0:([168,287],[111,579],[87,327],[61,178],'E')},
 ('MpokOneng','duduk-tiga'):{0:([130,287],[75,584],[52,335],[55,190],'E')},
 ('PakDarmo','duduk-permisi'):{1:([459,207],[515,405],[562,225],[565,75],'E')},
 ('Alin','duduk-kibas'):{1:([357,163],[395,385],[437,195],[465,60],'W')},
 ('Joni','duduk-sini'):{1:([485,153],[543,375],[686,261],[800,217],'W')},
 ('Joni','duduk-ambil'):{0:([200,150],[165,400],[132,308],[15,280],'W')},
 ('Joni','duduk-bangga'):{1:([450,150],[520,380],[585,190],[575,100],'W')},
 ('Joni','masadepan'):{1:([340,240],[460,240],[592,112],[680,45],'W')},
 ('Samsul','pasrah'):{0:([130,170],[130,380],[142,302],[80,275],'W'),1:([540,170],[590,380],[628,298],[715,290],'W')},
 ('Samsul','tanya'):{1:([440,140],[540,350],[557,212],[572,80],'W')},
}
def ruas(X,Y,a,b):
    d=np.subtract(b,a).astype(float);n=d@d or 1;f=((X-a[0])*d[0]+(Y-a[1])*d[1])/n;g=np.clip(f,0,1);return np.hypot(X-a[0]-d[0]*g,Y-a[1]-d[1]*g),f
def kulit(c):
    r,g,b=[c[...,i].astype(int) for i in range(3)];return (r>135)&(r-g>18)&(r-g<92)&(r-b>32)&(r-b<135)&(g>75)
def lapis(im,s,engsel,diBadan=False,batas=None):
    a=np.asarray(im);h,w=a.shape[:2];Y,X=np.mgrid[:h,:w];S,E,W,H=[np.array(p,float) for p in s]
    ada=a[...,3]>40;gelap=ada&(a[...,:3].max(-1)<92);isi=ada&~gelap
    dE,fE=ruas(X,Y,E,W);dH,_=ruas(X,Y,W,H+(H-W)*(.9 if engsel=='E' else .25));dekat=(dE<62)|(dH<95)
    # Bagian kulit yang dibatasi garis tinta. Bunga di baju tidak ikut karena tidak menyambung dengan lengan.
    lb,n=nd.label(isi&kulit(a));pilih=np.zeros(n+1,bool);inti=(dE<20)|(dH<26);
    if engsel=='W':inti=dH<26
    for i in np.unique(lb[inti&(lb>0)]):
        m=lb==i
        if m.sum()>25 and dekat[m].mean()>.6:pilih[i]=1
    k=pilih[lb]
    # Garis tinta, kuku, dan benda kecil yang dipegang ikut dengan tangannya.
    for _ in range(2):
        t=nd.binary_dilation(k,iterations=6)&gelap;u=nd.binary_fill_holes(k|t);k=u&ada
    lb2,n2=nd.label(ada&~k&(dH<170)&(~gelap));
    for i in range(1,n2+1):
        m=lb2==i;r=a[m][:,:3].mean(0)
        if m.sum()<4200 and ((engsel=='E' and r[2]>r[0]+18 and not nd.binary_dilation(m,iterations=14)[nd.binary_erosion(isi&~k&~m,iterations=6)].any()) or (m.sum()<60 and nd.binary_dilation(m,iterations=5)[k].any())):k|=m   # pena biru, kuku
    k|=nd.binary_dilation(k,iterations=5)&gelap&(dH<130);k=nd.binary_fill_holes(k)&ada
    # Serabut garis baju yang ikut terbawa dibuang.
    k&=nd.binary_dilation(nd.binary_opening(k,iterations=4),iterations=5)
    lb1,n1=nd.label(k);uk1=np.bincount(lb1.ravel());uk1[0]=0;k&=uk1[lb1]>250
    if engsel=='W':  # ritsleting dan garis abu-abu jaket di sela jari bukan bagian tangan
        c=a[...,:3].astype(int);abu=ada&(c.max(-1)-c.min(-1)<30)&(c.max(-1)>70)&(c.max(-1)<215);k&=~nd.binary_dilation(nd.binary_opening(abu,iterations=1),iterations=4)
        k=nd.binary_opening(k,iterations=2);lb5,_=nd.label(k);uk5=np.bincount(lb5.ravel());uk5[0]=0;k=lb5==uk5.argmax()
    if batas is not None:  # menit 2: hanya telapak di luar garis manset yang bergerak, lengan baju tetap di badan
        u=(H-W)/np.linalg.norm(H-W);k&=((X-W[0])*u[0]+(Y-W[1])*u[1]>batas)&(dH<120);lb5,_=nd.label(k);uk5=np.bincount(lb5.ravel());uk5[0]=0;k=lb5==uk5.argmax()
    dalam=np.zeros((h,w),bool)
    if engsel=='E':
        # Lengan bawah dipisah dari lengan atas menurut garis tintanya, bukan garis lurus, supaya ibu jari dan telapak tetap utuh.
        L=np.linalg.norm(W-E);v=(W-E)/L;u=(S-E)/np.linalg.norm(S-E);b=v-u;b/=np.linalg.norm(b) or 1;f=fE;sisi=(X-E[0])*b[0]+(Y-E[1])*b[1];dS,_=ruas(X,Y,S,E)
        kulitSemua=k&~gelap;lb4,n4=nd.label(k&~gelap&(f>.2));F=np.zeros((h,w),bool)
        for i in range(1,n4+1):
            m=lb4==i
            if (m&((dE<16)|(dH<40))).any() or np.minimum(dE,dH)[m].mean()<.6*dS[m].mean():F|=m
        F|=k&(f<=.2)&(sisi>-12);F|=nd.binary_dilation(F,iterations=5)&k&gelap;k=nd.binary_fill_holes(F)&k
        # Di dekat baju, garis tepi lengan hanya setebal garis aslinya; garis milik lengan baju dikembalikan ke badan.
        jk=nd.distance_transform_edt(~nd.binary_opening(k&~gelap,iterations=2));dkt=nd.binary_dilation(nd.binary_opening(isi&~k,iterations=2),iterations=9)
        k&=~(gelap&dkt&(jk>3.3));halus=np.where(dkt&gelap,np.clip(3.9-jk,0,1),1.)
        d=(X-E[0])*v[0]+(Y-E[1])*v[1];dari,lebar=-3,max(22,.36*L);U=k|(kulitSemua&(f<=.24));dalam=k&(((f<.32)&nd.binary_erosion(U,iterations=9))|((f<.26)&nd.binary_erosion(U,iterations=1)))
    else:
        v=(H-W)/np.linalg.norm(H-W);d=(X-W[0])*v[0]+(Y-W[1])*v[1];dari,lebar=-6,22
    # Bobot putar: 0 di engsel, penuh sesudahnya.
    q=np.clip((d-dari)/lebar,0,1);bobot=q*q*(3-2*q)
    gerak=k&(bobot>.02)
    lengan=a.copy();lengan[~(k|(nd.binary_dilation(k,iterations=2)&(a[...,3]<=40))),3]=0
    if engsel=='E':lengan[...,3]=(lengan[...,3]*halus).astype(np.uint8)
    # Badan: lengan yang bergerak dihapus, tepi baju di belakangnya diteruskan sedikit supaya tidak ada celah.
    baju=isi&~k;baju=nd.binary_opening(baju,iterations=2);tepi=nd.binary_dilation(baju,iterations=6)&ada
    diam=k&~gerak;pakai=(ada&~k)|diam|(nd.binary_dilation(diam,iterations=7)&k)|(nd.binary_closing(dalam|diam,iterations=16)&k)
    ix=nd.distance_transform_edt(~(nd.binary_erosion(baju,iterations=4)&(a[...,0]>200) if diBadan else baju|diam),return_distances=False,return_indices=True)
    badan=a.copy();ganti=k&~pakai;badan[ganti]=np.where((gelap[ganti]&(not diBadan))[:,None],a[ganti],a[ix[0][ganti],ix[1][ganti]])
    badan[...,3]=np.where(ganti&~tepi&(not diBadan),0,a[...,3]);badan[nd.binary_dilation(gerak,iterations=2)&~ada,3]=0
    if engsel=='E':  # tepi badan di balik lengan berhenti di garis tintanya, lalu dihaluskan satu piksel
        simpan=(badan[...,3]>30)&~(ganti&~gelap);bx=nd.distance_transform_edt(~simpan,return_distances=False,return_indices=True);g=ganti&~simpan
        badan[g]=badan[bx[0][g],bx[1][g]];al=np.clip(nd.gaussian_filter(simpan.astype(float),.9)*1.6-.25,0,1);tp=nd.binary_dilation(ganti,iterations=2)&ganti
        badan[tp,3]=(255*al[tp]).astype(np.uint8)
    # Sisa tepi tipis bekas lengan dibuang.
    lb3,_=nd.label(badan[...,3]>30);uk=np.bincount(lb3.ravel());uk[0]=0;badan[(lb3>0)&(uk[lb3]<900),3]=0
    y,x=np.nonzero(lengan[...,3]);z=[int(max(0,x.min()-3)),int(max(0,y.min()-3)),int(min(w,x.max()+4)),int(min(h,y.max()+4))]
    P=E if engsel=='E' else W;ar=v
    return badan,lengan,{'j':0,'kotak':z,'poros':[round(float(p),1) for p in P],'arah':[round(float(p),4) for p in ar],'dari':dari,'lebar':round(float(lebar),1)}
def main():
    lihat=[];kerja={};m2='m2' in sys.argv;daftar=DAFTAR
    if m2:
        sys.argv.remove('m2');daftar=[(t,'rangka',n,j,q[4]) for (t,n),L in M2.items() for j,q in L.items()]
        for (t,n),L in M2.items():
            f=os.path.join(AKAR,t,'potongan','rangka','pose.json');J=json.load(open(f));J[n]['sendi']=[list(L[j][:4]) if j in L else None for j in(0,1)];json.dump(J,open(f,'w'),indent=1)
    for tk,bj,n,j,en in daftar:kerja.setdefault((tk,bj,n),[]).append((j,en))
    for (tk,bj,n),L in kerja.items():
        D=os.path.join(AKAR,tk,'potongan',bj,'');J=json.load(open(D+'pose.json'));im=Image.open(D+f'pose-{n}.png').convert('RGBA');q=J[n];q['lapis']=[];bd=np.asarray(im).copy();dp=None
        if os.path.exists(D+f'pose-{n}-depan.png'):dp=np.asarray(Image.open(D+f'pose-{n}-depan.png').convert('RGBA')).copy()
        for j,en in L:
            b,l,g=lapis(im,q['sendi'][j],en,tk=='Joko' and n=='pangku',-16 if m2 and en=='W' else None);g['j']=j;hapus=b[...,3]<np.asarray(im)[...,3];beda=(b!=np.asarray(im)).any(-1);bd[beda]=b[beda]
            z=g['kotak'];Image.fromarray(l).crop(z).save(D+f'pose-{n}-lengan{j}.png')
            if dp is not None:  # lapisan depan (di atas meja atau paket): bagian lengan ini ikut dipisah
                m=(l[...,3]>0)&(dp[...,3]>0);g['depan']=bool(m.sum()>200);dp[m,3]=0;lb,_=nd.label(dp[...,3]>30);uk=np.bincount(lb.ravel());uk[0]=0;dp[(lb>0)&(uk[lb]<1200)|(lb==0),3]=0
            q['lapis'].append(g)
        Image.fromarray(bd).save(D+f'pose-{n}-badan.png')
        if dp is not None:Image.fromarray(dp).save(D+f'pose-{n}-depanbadan.png');q['depanSisa']=bool((dp[...,3]>0).sum()>200)
        json.dump(J,open(D+'pose.json','w'),indent=1)
        k=Image.new('RGBA',(im.width*2+30,im.height),(120,170,230,255));k.alpha_composite(Image.fromarray(bd),(0,0))
        for g in q['lapis']:k.alpha_composite(Image.open(D+f"pose-{n}-lengan{g['j']}.png"),(im.width+30+g['kotak'][0],g['kotak'][1]));print(tk,n,g['j'],g['kotak'],g['poros'],g.get('depan'),q.get('depanSisa'))
        k.thumbnail((640,330));r=Image.new('RGB',(640,350),'white');r.paste(k.convert('RGB'),(0,18));ImageDraw.Draw(r).text((4,3),f'{tk} {n}',fill='black');lihat.append(r)
    if len(sys.argv)>1:
        o=Image.new('RGB',(640*4,350*-(-len(lihat)//4)),'white')
        for i,r in enumerate(lihat):o.paste(r,(i%4*640,i//4*350))
        o.save(sys.argv[1],quality=90)
main()
