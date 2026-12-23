# Lapisan properti untuk adegan ruangan: helm depan/belakang, meja depan Sutradara, punggung Sutradara.
from potong import *
from PIL import ImageDraw,ImageFilter
FILM=__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..')).replace('\\','/')  # folder Film, di mana pun proyek ini disimpan
B=FILM+'/bahan/properti/'
def topeng(im,poli,buram=1.0,balik=False):
    m=Image.new('L',im.size,0)
    for p in poli:ImageDraw.Draw(m).polygon(p,fill=255)
    m=np.asarray(m.filter(ImageFilter.GaussianBlur(buram))).astype(np.float32)/255
    a=np.asarray(im.convert('RGBA')).copy();a[...,3]=(a[...,3]*(1-m if balik else m)).astype(np.uint8);return Image.fromarray(a)
h=Image.open(B+'helm.png').convert('RGBA')
lubang=[(240,250),(300,237),(350,229),(430,214),(452,214),(456,240),(451,280),(455,330),(459,380),(452,415),(432,447),(400,458),(400,592),(235,592),(240,500),(252,470),(259,440),(256,400),(246,350),(233,300),(236,262)]
topeng(h,[lubang],.8,True).save(B+'helm-depan.png');topeng(h,[[(0,0),(552,0),(552,440),(400,456),(300,430),(200,500),(0,500)]],.8).save(B+'helm-belakang.png')
m=Image.open(FILM+'/latar-anime/meja-sutradara.jpg').convert('RGBA');k=2688/2576;s=lambda p:[(x*k,y*k) for x,y in p]
topeng(m,[s([(376,1062),(2120,1062),(2362,1160),(2362,1200),(2232,1230),(2232,1449),(345,1449),(345,1225),(218,1196),(218,1158)]),s([(441,890),(476,838),(706,826),(781,842),(779,1097),(526,1129),(450,1100),(441,1085)]),s([(1754,922),(1812,915),(1871,922),(1862,1108),(1812,1114),(1768,1106)]),s([(1886,1056),(1901,1036),(2066,1025),(2198,1088),(2197,1140),(1990,1143)])],.9).save(B+'meja-depan.png')
w,al=kunci(baca(FILM+'/tokoh-anime/Sutradara/gambar-asli/belakang.jpg'));lb,b,_=komponen(al,40000);r=max(b,key=lambda z:z['luas']);A=al*nd.binary_dilation(lb==r['id'],iterations=5)
q=np.s_[max(0,r['y0']-12):r['y1']+12,max(0,r['x0']-12):r['x1']+12];simpan(B+'sutradara-belakang.png',w[q],A[q]);print('belakang',A[q].shape[::-1])
