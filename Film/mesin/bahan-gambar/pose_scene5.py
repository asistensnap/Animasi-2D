# Pose dan benda untuk scene 5. Lengan, tangan dan benda yang dipegang selalu satu gambar dengan badannya.
#   python pose_scene5.py [adit nara yati benda ...]     Hasil: potongan/rangka/pose-<nama>.png (+ -leher, -hapus), pose.json, bahan/properti/*.png
# Yang ditulis hanya pose BARU. Pose dan kepala scene 1 sampai 4 tidak disentuh.
# s,tx,ty: ukuran dan letak gambar di rangka. Dicocokkan ke kerah dan leher pose set-santai yang sudah disetujui.
import json,sys,numpy as np
from scipy import ndimage as nd
import pose_scene3 as P3
import leher_menyatu as LM
from pose_scene4 import simpan,poligon,PROP
from potong import AKAR
from badan_utuh import potongan
P3.C=[]
def bersih(w,al): # garis hijau tipis bekas latar di tepi atas leher dijadikan warna kulit gelap yang netral
    r,g,b=w[...,0],w[...,1],w[...,2];tepi=nd.binary_dilation(al<.5,iterations=5)&(al>.02);w=w.copy();w[...,1]=np.where(tepi&(g>np.maximum(r,b)),np.maximum(r,b),g);return w,al
def sapu_cokelat(w,K): # sisa warna hijau latar di sela lidi dijadikan cokelat gelap
    w=w.copy();q=w[K];q[...,1]=np.minimum(q[...,1],q[...,0]*.75);q[...,2]=np.minimum(q[...,2],q[...,0]*.60);return w
def balik(w,al):return w[:,::-1].copy(),al[:,::-1].copy()
# potong = garis tempat ujung leher gambar dibuang, L dan R = garis tepi leher dari bawah ke atas. Semua dalam titik gambar yang disimpan (sudah menghadap kanan).
# Garis hitam dan garis hijau bekas potongan kepala di lembar aslinya ikut terbuang, lalu lehernya diteruskan ke belakang dagu.
def pasang(n,nama,w,al,s,tx,ty,potong,L,R,buang=None,depan=9):
    q=np.array(potong,float);h,W=al.shape;atas=[(L[1][0]-7,-9)]+[(x,y) for x,y in potong if L[1][0]-7<x<R[0][0]+depan]+[(R[0][0]+depan,float(np.interp(R[0][0]+depan,q[:,0],q[:,1]))),(R[0][0]+depan,-9)]
    atas.insert(1,(L[1][0]-7,float(np.interp(L[1][0]-7,q[:,0],q[:,1]))));al=al*(1-poligon((W,h),atas,.8))
    if buang:al=al*(1-poligon((W,h),buang,.5))
    P3.pasang(n,nama,w,al,s,tx,ty);K=json.load(open(f'{AKAR}/{n}/potongan/rangka/rangka.json',encoding='utf8'))['kepala'];ke=lambda P:[((tx+x*s-K['pos'][0])/K['s'],(ty+y*s-K['pos'][1])/K['s']) for x,y in P]
    c=dict(rata=True,potong=ke(potong),L=ke(L),R=ke(R));LM.pose(n,{**LM.T[n],'pose':{nama:c}});print('leher',n,nama,flush=True)
def adit():
    K=potongan('adit-duduk-1',2)
    pasang('Raka','duduk-naskah',*bersih(*K[0]),.80,27.6,229,[(195,22),(225,26),(270,46),(320,64),(345,68)],[(210,60),(217,25),(224,-60)],[(317,88),(322,56),(324,-40)]) # menghadap kanan, naskah di pangkuan
    pasang('Raka','duduk-condong-cermin',*balik(*bersih(*K[1])),.80,-57,220,[(296,24),(324,28),(360,46),(400,66),(436,86),(462,92)],[(303,86),(306,42),(318,-60)],[(412,102),(430,76),(418,-20)]) # arah:-1, badan condong, naskah digulung
    K=potongan('adit-menyapu-1',2)
    for nama,(w,al) in zip(['sapu-jauh-cermin','sapu-dekat-cermin'],K): # arah:-1. Badan dan sepatunya sama persis, hanya sapunya yang berpindah
        w,al=bersih(w,al);W=al.shape[1];puncak=int(np.where(al[:12].max(0)>.5)[0].mean());w=sapu_cokelat(w,(slice(690,None),slice(0,puncak-150)));g=lambda P:[(x-284+W-puncak,y) for x,y in P]
        pasang('Raka',nama,*balik(w,al),.95,245.6-(W-puncak+36)*.95,188,g([(262,24),(284,36),(296,54),(311,77),(326,97),(348,107),(362,108)]),g([(261,72),(268,32),(280,-60)]),g([(339,116),(347,96),(334,-20)]),g([(338,-9),(420,-9),(420,86),(372,86),(350,97),(338,97)]));tapak('Raka',nama,8,446)
def tapak(n,nama,x0,x1): # x0..x1 = kolom sepatunya di gambar yang disimpan
    f=f'{AKAR}/{n}/potongan/rangka/pose.json';J=json.load(open(f,encoding='utf8'));J[nama]['tapak'][0]=(x0+x1)/2;json.dump(J,open(f,'w',encoding='utf8'),ensure_ascii=False,indent=1)
def pindah_bunga(w,al,asal,ke,r=26): # bunga dipindah ke sisi lain, supaya setelah dibalik tetap di dada kiri Nara
    x,y=asal;a=w.copy();Y,X=np.mgrid[:a.shape[0],:a.shape[1]];k=np.s_[y-r-8:y+r+9,x-r-8:x+r+9];m=(np.hypot(X-x,Y-y)<r)[k];c=a[k].copy();q=c.copy();i=nd.distance_transform_edt(m,return_distances=False,return_indices=True);q=np.where(m[...,None],q[i[0],i[1]],q)
    for _ in range(600):q=np.where(m[...,None],np.stack([nd.uniform_filter(q[...,j],3) for j in range(3)],-1),q)
    isi=nd.binary_fill_holes(nd.binary_closing((np.abs(c-q).sum(-1)>60)&m));l,n=nd.label(isi);isi=l==1+int(np.argmax(nd.sum(isi,l,range(1,n+1))));f=nd.gaussian_filter(isi.astype(np.float32),.7)[...,None];a[k]=q # r harus melewati seluruh garis tepi bunga, kalau tidak tersisa titik gelap di kaus
    u,v=ke;t=np.s_[v-r-8:v+r+9,u-r-8:u+r+9];a[t]=a[t]*(1-f)+c*f;return a,al
def nara():
    K=potongan('nara-duduk-1',2);w,al=bersih(*K[0]);g=[(168,22),(185,28),(225,47),(262,62),(285,68)],[(178,60),(183,28),(187,-60)],[(259,78),(262,56),(254,-30)]
    pasang('Nara','duduk-naskah',w,al,.80,37.3,238,*g)
    w,al=pindah_bunga(w,al,(312,213),(186,208),30);pasang('Nara','duduk-naskah-cermin',w,al,.80,37.3,238,*g)
    K=potongan('nara-duduk-2',2)
    pasang('Nara','duduk-condong-cermin',*balik(*bersih(*K[1])),.80,-27,205,[(250,30),(269,34),(286,55),(306,77),(326,94),(344,101),(360,102)],[(236,48),(260,26),(275,-60)],[(345,106),(348,94),(330,-10)],depan=-3)
    K=potongan('nara-pengki-1',2)
    pasang('Nara','pengki-jongkok-cermin',*balik(*bersih(*K[0])),.90,216.5-(845-521)*.90,196,[(278,32),(297,36),(315,59),(335,80),(355,95),(373,101),(390,102)],[(270,54),(288,24),(300,-60)],[(373,106),(378,94),(356,-10)],depan=-3);tapak('Nara','pengki-jongkok-cermin',79,390)
    pasang('Nara','pengki-cermin',*balik(*bersih(*K[1])),1.0,216.5-(531-350)*1.0,234,[(130,24),(148,30),(180,46),(216,60),(236,66)],[(143,48),(146,24),(149,-60)],[(214,72),(215,52),(206,-30)])
def yati(): # Bu Yati dari belakang, sapu terayun jauh, dekat, lalu berhenti
    for nama,(w,al),x in zip(['jauh','dekat','diam'],potongan('yati-menyapu-belakang',3),(560,530,528)):
        w,al=bersih(w,al);w=sapu_cokelat(w,(slice(860,None),slice(x,None)))
        if nama!='diam': # mukanya tidak pernah terlihat: ujung bulu mata yang menonjol dari garis pipi dihapus
            tepi=lambda y:460+np.flatnonzero(al[y,460:520]>.5)[-1];A,B=214,230;a,b=tepi(A),tepi(B)
            for y in range(A+1,B):al[y,int(round(a+(b-a)*(y-A)/(B-A)))+1:520]=0
        simpan(PROP+f'yati-belakang-{nama}.png',w,al)
if __name__=='__main__':
    for a in sys.argv[1:] or ['adit','nara','yati']:globals()[a]()
