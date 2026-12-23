# Menanam helm ke semua gambar kepala Joko, hasilnya baju baru 'rangka-kurir-helm'.
import json,shutil,os,glob,numpy as np
from PIL import Image,ImageFilter
FILM=__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..')).replace('\\','/')  # folder Film, di mana pun proyek ini disimpan
D=FILM+'/tokoh-anime/Joko/potongan/';B=FILM+'/bahan/properti/'
kiri,atas,kanan=100,70,90;k=1.15;ax,ay,bx,by=345,245,322,232
os.makedirs(D+'helm',exist_ok=True);T=D+'rangka-kurir-helm/';shutil.copytree(D+'rangka-kurir',T,dirs_exist_ok=True)
def tempel(n,uk):
    h=Image.open(B+n).convert('RGBA');h=h.resize((round(h.width*k),round(h.height*k)),Image.LANCZOS);o=Image.new('RGBA',uk);o.paste(h,(round(bx-ax*k)+kiri,round(by-ay*k)+atas));return o
def ke(x,y):return (x-ax)*k+bx+kiri,(y-ay)*k+by+atas
for f in glob.glob(D+'kepala-*.png'):
    i=Image.open(f).convert('RGBA');uk=(i.width+kiri+kanan,i.height+atas);m=Image.new('RGBA',uk);m.paste(i,(kiri,atas))
    dep,bel=tempel('helm-depan.png',uk),tempel('helm-belakang.png',uk)
    a=np.asarray(m).astype(np.float32).copy();Y,X=np.mgrid[:uk[1],:uk[0]]
    # Rambut di luar tepi helm sebelah kanan dan di atas helm dibuang.
    batas=np.interp(Y[:,0],[ke(0,200)[1],ke(0,240)[1],ke(0,280)[1],ke(0,330)[1],ke(0,380)[1],ke(0,420)[1],ke(0,450)[1]],[ke(470,0)[0],ke(464,0)[0],ke(459,0)[0],ke(463,0)[0],ke(466,0)[0],ke(456,0)[0],ke(440,0)[0]])
    lebih=np.clip((X-batas[:,None])/3+.5,0,1)*np.clip((ke(0,462)[1]-Y)/10,0,1);a[...,3]*=1-lebih
    a[...,3]*=np.clip((Y-ke(0,120)[1])/3,0,1)
    # Bayangan pet helm di dahi.
    d=np.asarray(dep.split()[3].filter(ImageFilter.GaussianBlur(9))).astype(np.float32)/255;b=np.roll(d,16,0);a[...,:3]*=(1-.42*b)[...,None]*np.array([1,1,1])
    m=Image.fromarray(a.clip(0,255).astype(np.uint8));o=Image.alpha_composite(Image.alpha_composite(bel,m),dep);o.save(D+'helm/'+os.path.basename(f))
l=Image.open(T+'leher.png').convert('L');n=Image.new('L',(l.width+kiri+kanan,l.height+atas),255);n.paste(l,(kiri,atas));n.save(T+'leher.png')
r=json.load(open(D+'rangka-kurir/rangka.json'));K=r['kepala'];s=K['s']
K['folder']='helm/';K['pos']=[K['pos'][0]-kiri*s,K['pos'][1]-atas*s];K['ukuran']=[n.width,n.height];K['poros']=[K['poros'][0]+kiri,K['poros'][1]+atas];K['dagu']=[K['dagu'][0]+kiri,K['dagu'][1]+atas]
K['mulut']=[K['mulut'][0]+kiri,K['mulut'][1]+atas,*K['mulut'][2:]];a=K['mata'];K['mata']=[a[0]+kiri,a[1]+atas,a[2]+kiri,a[3]+atas];a=K['leher'];K['leher']=[a[0]+kiri,a[1]+kiri,a[2]+atas,a[3]+atas]
assert not K.get('rambutLeher');json.dump(r,open(T+'rangka.json','w'));print('kepala',n.size)
