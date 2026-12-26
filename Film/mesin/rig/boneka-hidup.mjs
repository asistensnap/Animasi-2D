// SALINAN dari boneka.mjs (26 Desember 2026) untuk film ini dan sesudahnya. Bedanya hanya tiga: p.ubahPose (tangan, kaki, bahu bergerak di dalam gambar pose), pergantian pose yang larut di dua sisi, dan catatan pemeriksa diambil dari boneka.mjs.
// Tokoh bergambar anime di atas rangka lentur. Satu tokoh = badan, dua lengan, dua kaki, panggul atau rok, kepala.
// Semua letak memakai satuan titik gambar pose (tinggi tokoh sekitar 1400). Tokoh digambar menghadap kanan,
// lalu dicerminkan bila menghadap kiri.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createCanvas,loadImage,Tekstur,Lembar,lukisJaring,petakKotak,garisTulang,duaTulang,bagiAlfa,jarak} from './mesh.mjs'
const {min,max,abs,sin,cos,atan2,PI,hypot,exp,round,floor,ceil}=Math
const sat=x=>min(1,max(0,x)),mulus=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)},lerp=(a,b,t)=>a+(b-a)*t
const AKAR=fileURLToPath(new URL('../../tokoh-anime/',import.meta.url))
const TANGAN=['lemas','buka','kepal','tunjuk']

// Satu bagian lentur. Titik jaring dihitung sekali pada letak asli, lalu dipindah mengikuti garis tulang yang baru.
function jaringTulang(tek,titik,h,{bahu,lebar,kolom=7,atas=8,bawah=8,ujung=6,cap=3}){
 const [S,E,W]=titik,sudut=atan2(W[1]-E[1],W[0]-E[0]),tangan=h-W[1]+6
 const g=garisTulang(S,E,W,{bahu,tangan,sudut}),q=[]
 for(let i=0;i<cap;i++)q.push(-1+i/cap)
 for(let i=0;i<atas;i++)q.push(i/atas)
 for(let i=0;i<bawah;i++)q.push(1+i/bawah)
 for(let i=0;i<=ujung;i++)q.push(2+i/ujung*.9999)
 const asal=[]
 for(const u of q){const {p,n}=g(u);for(let k=0;k<kolom;k++){const v=(k/(kolom-1)*2-1)*lebar;asal.push([u,v,p[0]+n[0]*v,p[1]+n[1]*v])}}
 // Setengah tebal lengan di siku, diukur dari gambarnya.
 const {p:pe,n:ne}=g(1),isi=d=>{const x=round(pe[0]+ne[0]*d),y=round(pe[1]+ne[1]*d);return x>=0&&y>=0&&x<tek.w&&y<tek.h&&tek.tingkat[0].data[(y*tek.w+x)*4+3]>128};let tebal=8;while(tebal<lebar&&(isi(tebal)||isi(-tebal)))tebal+=2
 return {tek,asal,idx:petakKotak(q.length,kolom),L1:jarak(S,E),L2:jarak(E,W),bahu,tangan,kolom,sudut,g,tebal}
}
function pasangTulang(J,S,E,W,sudut,s,{lebar=1,bahu=1,cermin=false,tempel=null}={}){
 const g=garisTulang(S,E,W,{bahu:J.bahu*s*bahu,tangan:J.tangan*s,sudut,lentur:.42}),v=new Float32Array(J.asal.length*4)
 // Sisi dalam tekukan dipotong tepat di garis lipatan. Gambarnya ikut terpotong, tidak dimampatkan.
 const p1=max(1,jarak(S,E)),p2=max(1,jarak(E,W)),a1=[(E[0]-S[0])/p1,(E[1]-S[1])/p1],a2=[(W[0]-E[0])/p2,(W[1]-E[1])/p2],belok=atan2(a1[0]*a2[1]-a1[1]*a2[0],a1[0]*a2[0]+a1[1]*a2[1]),th=min(6,Math.tan(abs(belok)/2)),lipat=mulus(.22,.60,abs(belok))
 // Pangkal lengan menempel pada badan (arah tempel), lalu berangsur mengikuti lengan. Ujung bahu tidak ikut berputar.
 const td=tempel===null?null:[sin(tempel),cos(tempel)]
 let lalu=-9,t
 J.asal.forEach(([u,w,tu,tv],i)=>{
  if(u!==lalu){t=g(u);lalu=u}
  let d=w*s*lebar*(cermin?-1:1)
  const dalam=d*(belok>=0?1:-1),m=u>0&&u<2?lipat*mulus(-.05,.5,dalam/(J.tebal*s)):0
  let X=0,Y=0
  if(m>0){
   const dd=max(0,dalam)*th,atas=u<1,a=atas?max(0,min(u*p1,p1-dd)):min(p2,max((u-1)*p2,dd)),[bx,by]=atas?a1:a2,P=atas?S:E,g0=J.g(atas?a/p1:min(1.9999,1+a/p2))
   X=P[0]+bx*a-by*d;Y=P[1]+by*a+bx*d;tu=lerp(tu,g0.p[0]+g0.n[0]*w,m);tv=lerp(tv,g0.p[1]+g0.n[1]*w,m)
  }
  // Sisi dalam tekukan dirapatkan supaya kain tidak terlipat terbalik.
  if(t.lengkung&&d*t.lengkung>.82)d=.82/t.lengkung
  v[i*4]=lerp(t.p[0]+t.n[0]*d,X,m);v[i*4+1]=lerp(t.p[1]+t.n[1]*d,Y,m);v[i*4+2]=tu;v[i*4+3]=tv
  if(td&&u<.36){const q=(1-mulus(-.25,.36,u))*.94,l=u<0?u*J.bahu*s*bahu:u*p1,e=w*s*lebar*(cermin?-1:1);v[i*4]=lerp(v[i*4],S[0]+td[0]*l-td[1]*e,q);v[i*4+1]=lerp(v[i*4+1],S[1]+td[1]*l+td[0]*e,q)}
 })
 return v
}

// ---------- Pose lengan utuh ----------
// Badan, bahu dan lengan digambar menyatu untuk tiap gerakan (pose-<nama>.png) dan TIDAK pernah dilenturkan.
// Lengan bawah yang boleh bergerak adalah lapisan sendiri (pose-<nama>-lengan<j>.png, dibuat lapis_lengan.py):
// seluruh lengan bawah berputar kaku di engselnya, jadi baju dan dada tidak ikut tertarik dan lengan tidak bergelombang.
const petak=(x0,y0,x1,y1,kb,nb)=>{const t=[];for(let r=0;r<nb;r++)for(let k=0;k<kb;k++)t.push([lerp(x0,x1,k/(kb-1)),lerp(y0,y1,r/(nb-1))]);return {titik:t,idx:petakKotak(nb,kb)}}
function jaringPose(q,B){
 const letak={x0:B.pos[0]+q.dx*B.s,y0:B.pos[1]+q.dy*B.s,s:q.s*B.s}
 const lapis=(q.lapis||[]).map(l=>{
  const [a,b,c,d]=l.kotak,m=petak(a,b,c,d,max(2,ceil((c-a)/7)+1),max(2,ceil((d-b)/7)+1))
  return {...l,...m,bobot:m.titik.map(([x,y])=>mulus(l.dari,l.dari+l.lebar,(x-l.poros[0])*l.arah[0]+(y-l.poros[1])*l.arah[1]))}
 })
 return {...(q.duduk?petak(0,0,q.w,q.h,3,ceil(q.h/14)+1):petak(0,0,q.w,q.h,2,2)),...letak,lapis}
}
const putarDi=(x,y,P,a)=>{const c=cos(a),s=sin(a),dx=x-P[0],dy=y-P[1];return [P[0]+dx*c-dy*s,P[1]+dx*s+dy*c]}
const ujungPose=(P,j,sudut)=>{const s=P.sendi?.[j];if(!s)return null;const l=P.jaring.lapis.find(l=>l.j===j),r=p=>l&&sudut?putarDi(...p,l.poros,sudut):p;return {W:r(s[2]),H:r(s[3]),S:s[0]}}

const gudang=new Map()
// Garis tepi leher pada gambar badan diwarnai kulit; garis leher yang tampak hanya milik kepala.
function hapusGarisLeher(im){
 const w=im.width,H=im.height,c=createCanvas(w,H),g=c.getContext('2d');g.drawImage(im,0,0);const k=g.getImageData(0,0,w,H),d=k.data
 const kulit=i=>d[i+3]>220&&d[i]>150&&d[i]-d[i+1]>25&&d[i]-d[i+1]<88&&d[i]-d[i+2]>40&&d[i]-d[i+2]<128,ruas=y=>{ // ruas kulit terpanjang di baris y
  let A=0,B=-1,a=-1;for(let x=0;x<=w;x++){if(x<w&&kulit((y*w+x)*4)){if(a<0)a=x}else if(a>=0){if(x-a>B-A+1){A=a;B=x-1}a=-1}}return [A,B]}
 // Leher = baris teratas yang kulitnya lebar dan di kanan-kirinya langsung kosong.
 let y0=-1,X=0;for(let y=0;y<H*.35;y++){const [a,b]=ruas(y);if(b-a>70){y0=y;X=(a+b)/2;break}}if(y0<0)return im
 let tepi=-1 // garis kiri dibiarkan sebagai tepi leher; garis kanan jatuh tepat di bawah dagu, jadi dihapus
 for(let y=max(0,y0-8);y<y0+76;y++){const [a,b]=ruas(y);if(b-a<40||a>X||b<X)continue
  const j=(y*w+b-2)*4,warnai=q=>{const i=(y*w+q)*4;d[i]=d[j];d[i+1]=d[j+1];d[i+2]=d[j+2]};let x=b-2,n=0
  while(x<w-1&&d[(y*w+x)*4+3]>12&&n<26){x++;n++}
  if(n<26){for(let q=b-2;q!==x;q++)warnai(q);tepi=b;continue}
  if(tepi<0||abs(b-tepi)>16)continue
  for(let q=b+1;q<b+16&&q<w;q++)if(kulit((y*w+q)*4)&&kulit((y*w+min(w-1,q+2))*4)){for(let u=b-1;u<=q+1;u++)warnai(u);tepi=b;break}
 }
 g.putImageData(k,0,0);return c
}
// Besar kepala terhadap badan. Gambar aslinya ada yang berkepala terlalu besar, jadi disamakan: tinggi kepala dengan rambut sekitar 28 sampai 30 cm.
const BESAR_KEPALA={'Alin/rangka':.83,'Joko/rangka-kurir-helm':.81}
const PAD_LEHER=120 // sama dengan PAD di leher_menyatu.py
function buangUjung(im,hapus){
 if(!hapus)return im
 const a=createCanvas(im.width,im.height),g=a.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,im.width,im.height)
 const b=createCanvas(im.width,im.height),h=b.getContext('2d');h.drawImage(hapus,0,0);const m=h.getImageData(0,0,im.width,im.height).data
 for(let i=0;i<m.length;i+=4)if(m[i])d.data[i+3]*=1-m[i]/255
 g.putImageData(d,0,0);return a
}
// menyatu: leher milik badan saja, kepala dipotong tepat di garis rahang (bahan-gambar/leher_menyatu.py). Pakai ini untuk semua tokoh baru.
// salinan: tokoh yang sama dengan batas kerah sendiri, misalnya saat berdiri dan duduk. cermin: kepala menoleh ke arah sebaliknya sepanjang bidikan.
export async function muatBoneka(nama,baju='rangka',{salinan='',cermin=false,menyatu=false,naik=0}={}){
 const kunci=nama+'/'+baju+'/'+salinan+(menyatu?'/menyatu':'')+(naik?'/naik'+naik:'')
 if(gudang.has(kunci))return gudang.get(kunci)
 const dir=AKAR+nama+'/potongan/'+baju+'/',R=JSON.parse(fs.readFileSync(dir+'rangka.json','utf8')),T={}
 const bk=BESAR_KEPALA[nama+'/'+baju];if(bk){const K=R.kepala;K.pos=[0,1].map(i=>K.pos[i]+K.poros[i]*K.s*(1-bk));K.s*=bk}
 if(naik)R.kepala.pos=[R.kepala.pos[0],R.kepala.pos[1]-naik*R.kepala.s] // kepala dinaikkan supaya lehernya terlihat (hanya untuk leher menyatu)
 for(const n of ['badan','bawah','kaki',...TANGAN.map(t=>'lengan-'+t)])T[n]=Tekstur.dariGambar(await loadImage(dir+n+'.png'))
 if(fs.existsSync(dir+'bahu.png'))T.bahu=Tekstur.dariGambar(await loadImage(dir+'bahu.png'))
 const it=await loadImage(dir+'leher.png'),ct=createCanvas(it.width,it.height),gt=ct.getContext('2d');gt.drawImage(it,0,0);const topeng=gt.getImageData(0,0,it.width,it.height).data
 const wajah={},dirK=AKAR+nama+'/potongan/',folderK=menyatu?'menyatu/':R.kepala.folder||'',dirW=dirK+folderK
 // Ekspresi yang punya versi tanpa mulut (bahan-gambar/wajah_polos.py) ikut memuat versi itu dan bentuk bibirnya, dipakai saat bicara.
 const kepala=async sel=>{if(!sel.endsWith('-polos')&&!wajah[sel+'-polos']&&fs.existsSync(dirW+'kepala-'+sel+'-polos.png')){await kepalaSatu(sel+'-polos');for(const b of ['b1','b2','b3','b4','b5'])wajah['mulut-'+b]??=Tekstur.dariGambar(await loadImage(dirW+'mulut-'+b+'.png'))}
  if(sel==='b2'&&R.kepala.bibir&&!wajah['b1-tanpa']&&fs.existsSync(dirW+'kepala-b1-tanpa.png')){await kepalaSatu('b1-tanpa');for(const b of ['b2','b3','b4','b5'])wajah['bibir-'+b]=Tekstur.dariGambar(await loadImage(dirW+'bibir-'+b+'.png'))}
  return kepalaSatu(sel)}
 const kepalaSatu=async sel=>wajah[sel]??=await (async()=>{
  if(menyatu&&!fs.existsSync(dirW+'kepala-'+sel+'.png'))throw Error('Wajah '+nama+' '+sel+' belum punya versi tanpa leher. Tambahkan garis rahangnya di mesin/bahan-gambar/leher_menyatu.py lalu jalankan.')
  const im=await loadImage(dirW+'kepala-'+sel+'.png'),c=createCanvas(im.width,im.height),g=c.getContext('2d')
  if(R.kepala.balik){g.translate(im.width,0);g.scale(-1,1)}
  g.drawImage(im,0,0);g.setTransform(1,0,0,1,0,0)
  if(menyatu)return Tekstur.dariGambar(c)
  // Leher di atas kulit badan memudar, di atas kerah dibuang (leher.png dari siapkan.py). Rambut tetap utuh.
  const [x0,x1,y0]=R.kepala.leher,d=g.getImageData(0,0,im.width,im.height),utuh=R.kepala.rambutLeher
  // dagu-<ekspresi>.png (bahan-gambar/dagu_utuh.py): bagian dagu yang tidak boleh ikut memudar, supaya garisnya tidak putus di atas kerah.
  const pd=dir+'dagu-'+sel.replace('-polos','')+'.png';let dagu=null;if(fs.existsSync(pd)){const e=createCanvas(im.width,im.height),q=e.getContext('2d');q.drawImage(await loadImage(pd),0,0);dagu=q.getImageData(0,0,im.width,im.height).data}
  if(!sel.endsWith('-polos')){/* tiap ekspresi memakai lehernya sendiri, supaya garis rahang wajah lain tidak mengintip */const e=createCanvas(im.width,im.height);e.getContext('2d').putImageData(d,0,0);o.leher[sel]=Tekstur.dariGambar(e)}
  const lk=im.width,tk=im.height,xa=min(lk-1,x1);for(let y=max(0,floor(y0)-60);y<tk;y++)for(let x=max(0,floor(x0));x<=xa;x++){
   const i=(y*lk+x)*4,f=max(dagu?dagu[i]/255:0,min(topeng[i]/255,o.kerah?o.kerah(x,y):1));if(f>=1)continue
   const r=d.data[i],h=d.data[i+1],b=d.data[i+2]
   if(R.kepala.leherKulit&&!(r>185&&r-h<72&&h>125||h>r-14&&h>110))continue
   if(utuh&&r+h+b<230&&utuh[y*lk+x])continue
   d.data[i+3]*=f
  }
  g.putImageData(d,0,0)
  return Tekstur.dariGambar(c)
 })()
 // Wajah yang arah kepalanya berbeda dari b6 (mata tertutup) tidak berkedip: kelopaknya akan meleset dan kacamatanya berbayang.
 const D=menyatu&&fs.existsSync(dirW+'dagu.json')?JSON.parse(fs.readFileSync(dirW+'dagu.json','utf8')):{},tanpaKedip=new Set(Object.keys(D).filter(n=>D.b6&&hypot(D[n][0]-D.b6[0],D[n][1]-D.b6[1])>20))
 const o={nama,R,T,kepala,wajah,tanpaKedip,menyatu,leher:{},skala:R.cm/ (R.tinggi-60)}
 // Pose lengan utuh dimuat bila diminta: await o.pose('pangku'), lalu o.pose2.pangku siap dipakai.
 const DP=fs.existsSync(dir+'pose.json')?JSON.parse(fs.readFileSync(dir+'pose.json','utf8')):null
 o.kursi=DP?._kursi||null // letak kursi pada pose duduk utuh (bahan-gambar/duduk_utuh.py)
 o.pose2={};o.pose=async(n,ubah)=>{
  if(o.pose2[n])return o.pose2[n];if(!DP?.[n])throw Error('Pose lengan tidak ada: '+nama+' '+n)
  const q=DP[n];let im=await loadImage(dir+'pose-'+n+'.png');if(R.kepala.rahang)im=hapusGarisLeher(im);if(ubah)im=ubah(im,q)
  // Leher menyatu: ujung leher badan yang bergaris potong dibuang, sambungannya ke atas digambar di belakang badan.
  const adaHapus=menyatu&&fs.existsSync(dir+'pose-'+n+'-hapus.png'),hapus=adaHapus?await loadImage(dir+'pose-'+n+'-hapus.png'):null
  if(menyatu)im=buangUjung(im,hapus)
  if(!o.kerah&&!menyatu){ // kerah, handuk atau baju selalu di depan leher kepala, tetapi tidak pernah menutup dagu
   const lebar=im.width,tinggi=im.height,k=createCanvas(lebar,tinggi),g=k.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,im.width,im.height).data,B=R.badan,K=R.kepala,J={x:B.pos[0]+q.dx*B.s,y:B.pos[1]+q.dy*B.s,s:q.s*B.s}
   const baju=(x,y)=>{if(cermin)x=2*K.poros[0]-x;x=round((K.pos[0]+x*K.s-J.x)/J.s);y=round((K.pos[1]+y*K.s-J.y)/J.s);if(x<0||y<0||x>=lebar||y>=tinggi)return 0;const i=(y*lebar+x)*4,r=d[i],h=d[i+1],b=d[i+2];return d[i+3]>150&&!(r>150&&r-h>25&&r-h<88&&r-b>40&&r-b<128)?1:0}
   const mx=(K.mata[0]+K.mata[2])/2,my=(K.mata[1]+K.mata[3])/2,rx=(K.mata[2]-K.mata[0])*.63,ry=K.dagu[1]-my+6
   if(K.rahang){ // batas rahang digambar khusus: di bawahnya hanya leher gambar badan yang tampak, jadi garis leher tidak dobel
    const e=createCanvas(K.ukuran[0],K.ukuran[1]),h=e.getContext('2d');h.fillStyle='#fff';h.beginPath();h.moveTo(K.rahang[0][0]-200,0);for(const p of K.rahang)h.lineTo(...p);h.lineTo(K.rahang.at(-1)[0]+200,0);h.fill();const a=h.getImageData(0,0,...K.ukuran).data
    const isi=(x,y)=>{x=round((K.pos[0]+x*K.s-J.x)/J.s);y=round((K.pos[1]+y*K.s-J.y)/J.s);return x<0||y<0||x>=lebar||y>=tinggi?0:d[(y*lebar+x)*4+3]>150?1:0}
    o.kerah=(x,y)=>{let n=0,m=0;for(let u=-2;u<=2;u+=2)for(let v=-2;v<=2;v+=2){n+=isi(x+u,y+v);const X=x+u*.5|0,Y=y+v*.5|0;m+=X<0||Y<0||X>=e.width||Y>=e.height?0:a[(Y*e.width+X)*4+3]/255}return max(m/9,1-n/9)}
   }else o.kerah=(x,y)=>{const muka=1-mulus(.96,1.03,hypot((x-mx)/rx,(y-my)/ry));if(muka>=1)return 1;let n=0;for(let a=-2;a<=2;a+=2)for(let b=-2;b<=2;b+=2)n+=baju(x+a,y+b);return max(muka,1-n/9)}
   // Batas kerah sama untuk semua ekspresi, jadi tiap titik cukup dihitung sekali.
   const hitung=o.kerah,[kw,kh]=K.ukuran,peta=new Float32Array(kw*kh).fill(-1);o.kerah=(x,y)=>{if(x<0||y<0||x>=kw||y>=kh)return hitung(x,y);const i=y*kw+x;return peta[i]>=0?peta[i]:(peta[i]=hitung(x,y))}
  }
  const L=q.lapis?.length?q.lapis:null,muat=async(f,olah)=>{let g=await loadImage(dir+'pose-'+n+f+'.png');if(olah&&R.kepala.rahang)g=hapusGarisLeher(g);if(olah&&ubah)g=ubah(g,q);if(olah&&menyatu)g=buangUjung(g,hapus);return Tekstur.dariGambar(g)}
  const leher=adaHapus?Tekstur.dariGambar(await loadImage(dir+'pose-'+n+'-leher.png')):null
  return o.pose2[n]={...q,nama:n,tek:Tekstur.dariGambar(im),depan:q.depan?await muat('-depan'):null,jaring:jaringPose(q,R.badan),leher,
   badan:L?await muat('-badan',true):null,depanBadan:L&&q.depan&&q.depanSisa?await muat('-depanbadan'):null,lengan:L?await Promise.all(L.map(l=>muat('-lengan'+l.j))):null}
 }
 const L=R.lengan,K=R.kaki
 o.lengan={};for(const t of TANGAN)o.lengan[t]=jaringTulang(T['lengan-'+t],L.titik,L.h,{bahu:L.titik[0][1]+4,lebar:max(...L.titik.map(p=>p[0]),T['lengan-'+t].w-min(...L.titik.map(p=>p[0])))+6,kolom:9,atas:16,bawah:16})
 o.kaki=jaringTulang(T.kaki,K.titik,K.h,{bahu:K.titik[0][1]+4,lebar:max(...K.titik.map(p=>p[0]),T.kaki.w-min(...K.titik.map(p=>p[0])))+6,kolom:9})
 o.tapak=(K.telapak-K.titik[2][1])*K.s
 // Panjang tungkai mengikuti jarak panggul ke mata kaki pada gambar pose.
 o.tungkai=[[K.dekatP,K.dekatT],[K.jauhP,K.jauhT]].map(([P,T])=>{const n=jarak(P,[T[0],T[1]-o.tapak])*1.003,r=o.kaki.L1/(o.kaki.L1+o.kaki.L2);return {paha:n*r,betis:n*(1-r)}})
 o.paha=o.tungkai[0].paha;o.betis=o.tungkai[0].betis
 o.atas=o.lengan.lemas.L1*L.s;o.bawah=o.lengan.lemas.L2*L.s
 // Badan: jaring kotak biasa
 const B=T.badan,nb=15,kb=9;o.jbadan=[];for(let r=0;r<nb;r++)for(let k=0;k<kb;k++)o.jbadan.push([k/(kb-1)*B.w,r/(nb-1)*B.h]);o.ibadan=petakKotak(nb,kb)
 const W=T.bawah,nw=33,kw=21;o.jbawah=[];for(let r=0;r<nw;r++)for(let k=0;k<kw;k++)o.jbawah.push([k/(kw-1)*W.w,r/(nw-1)*W.h]);o.ibawah=petakKotak(nw,kw)
 const [hw,hh]=R.kepala.ukuran,nh=19,kh=17;o.jkepala=[];for(let r=0;r<nh;r++)for(let k=0;k<kh;k++)o.jkepala.push([k/(kh-1)*hw,r/(nh-1)*hh]);o.ikepala=petakKotak(nh,kh)
 o.dada=[R.pinggang[0],R.lehery]
 gudang.set(kunci,o)
 return o
}

// Pose tenang. Semua angka boleh diganti sebagian.
// Duduk di bangku setinggi `bangku` cm. Paha mengarah ke depan dan sedikit ke penonton.
export function duduk(o,{bangku=45,maju=.60,buka=0,tapak=0}={}){
 const K=o.R.kaki,sat=(o.R.tinggi-60)/o.R.cm,berdiri=K.dekatT[1]-K.dekatP[1],turun=berdiri-(bangku+9)*sat,h=(bangku+9)*sat-o.tapak
 const kaki=(j,mx,my)=>{const P0=j?K.jauhP:K.dekatP,T0=j?K.jauhT:K.dekatT,x=P0[0]+mx*o.paha,y=P0[1]+turun+my*o.paha
  return {lutut:[x-P0[0],y-P0[1]],x:x-T0[0]-o.paha*.02+tapak,y:min(26,y+o.betis*.98-(T0[1]-o.tapak)),putar:0}}
 return {pinggulY:turun,kaki0:kaki(0,maju-.05-buka,.24),kaki1:kaki(1,maju+buka,.10)}
}

export const TENANG={
 x:0,y:0,condong:0,bungkuk:0,pinggulX:0,pinggulY:0,miringPinggul:0,napas:0,bahu0:0,bahu1:0,
 toleh:0,tunduk:0,miring:0,rambut:0,kain:0,maju:0,
 // Tangan: letak pergelangan dari bahu dalam bagian panjang lengan. x ke arah hadap, y ke bawah. pendek = lengan mengarah ke kamera.
 tangan0:{x:-.10,y:.98,pendek:0,siku:1,tekuk:0,bentuk:'lemas'},
 tangan1:{x:.10,y:.98,pendek:0,siku:-1,tekuk:0,bentuk:'lemas'},
 // Kaki: geser mata kaki dari tempat berdiri, sudut telapak
 kaki0:{x:0,y:0,putar:0},kaki1:{x:0,y:0,putar:0},duduk:0,
 wajah:'b1',wajahLama:null,campur:1,mulut:null,mulutLama:null,campurMulut:1,kedip:0,lirik:0
}

// Menyatukan ekspresi, mulut dan kedipan menjadi satu gambar kepala pada ukuran yang diperlukan.
// Bibir bicara dari lapisan bibir-b2..b5 (bahan-gambar/bibir_lapis.py), dirapatkan ke bibir atas sebesar g. Dagu dan pipi tidak ikut bergerak.
function tempelBibir(D,w,h,s,T,[mx,ya,yb,hw],g){
 const gx=g>1?1+(g-1)*.75:lerp(.84,1,g),lb=hw*1.3*max(1,gx),x0=max(0,floor((mx-lb)*s)),x1=min(w,(mx+lb)*s|0),y0=max(0,floor((ya-14)*s)),y1=min(h,(ya+(yb+14-ya)*g+2)*s|0),d=T.data
 for(let y=y0;y<y1;y++){
  const v=(y+.5)/s,Y=(v<=ya?v:ya+(v-ya)/g)*s-.5,j=Y|0,b=Y-j;if(j<0||j>=h-1)continue
  for(let x=x0;x<x1;x++){
   const X=(mx+((x+.5)/s-mx)/gx)*s-.5,i=X|0,a=X-i;if(i<0||i>=w-1)continue
   const q=(j*w+i)*4,r=q+w*4,A=(1-a)*(1-b),B=a*(1-b),C=(1-a)*b,E=a*b,al=(d[q+3]*A+d[q+7]*B+d[r+3]*C+d[r+7]*E)/255;if(al<.004)continue
   const o=(y*w+x)*4,n=1-al;for(let k=0;k<4;k++)D[o+k]=d[q+k]*A+d[q+4+k]*B+d[r+k]*C+d[r+4+k]*E+D[o+k]*n
  }
 }
}
// Mulut yang dilukis garis demi garis pada ukuran layar (p.lukisMulut = {w: setengah lebar, h: bukaan, r: bulat 0..1}, titik gambar kepala).
// Tebal garisnya tetap berapa pun bukaannya, jadi bibir tidak pernah gepeng. Dasarnya wajah '<ekspresi>-bicara' tanpa mulut dan tanpa bayangan bibir bawah (bahan-gambar/mulut_lukis.py).
// kepala.mulutLukis di rangka.json: x,y = tengah garis bibir saat rapat, atas = batas teratas, bayang = [x,y,setengah lebar] bayangan di bawah bibir.
function lukisBibir(D,w,h,s,{x:cx,y:y0,atas,bayang,garis=3},{w:W,h:B,r}){
 const x0=max(0,floor((cx-90)*s)),x1=min(w,ceil((cx+90)*s)),a0=max(0,floor((atas-14)*s)),b0=min(h,ceil((y0+80)*s)),lw=x1-x0,lh=b0-a0,k=createCanvas(lw,lh),g=k.getContext('2d')
 g.setTransform(s,0,0,s,-x0,-a0);g.lineJoin=g.lineCap='round'
 const yt=max(atas,y0-B*.36),yb=yt+B,N=28,P=[],bez=(a,b,c,d,t)=>{const u=1-t;return a*u*u*u+3*b*u*u*t+3*c*u*t*t+d*t*t*t}
 const lx=cx-W,rx=cx+W*.97,ly=lerp(y0+1,yt+B*.16,mulus(12,34,B)),ry=ly-3,at=(yt-.25*(ly+ry)/2)/.75,bw=(yb-.25*(ly+ry)/2)/.75
 for(let i=0;i<N;i++){ // atas dari kiri ke kanan, lalu bawah dari kanan ke kiri. Bulat: elips yang sedikit miring.
  const t=i/N,q=[bez(lx,lx+W*.45,rx-W*.50,rx,t),bez(ly,at,at,ry,t)],e=PI+PI*t;P[i]=[q,[cx+4+W*cos(e)+B*.05*-sin(e),(yt+yb)/2+B/2*sin(e)]]
  const v=[bez(rx,rx-W*.16,lx+W*.52,lx,t),bez(ry,bw,bw,ly,t)],f=PI*t;P[N+i]=[v,[cx+4+W*cos(f)+B*.05*-sin(f),(yt+yb)/2+B/2*sin(f)]]
 }
 const T=P.map(([a,b])=>[lerp(a[0],b[0],r),lerp(a[1],b[1],r)]),jalur=()=>{g.beginPath();T.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath()}
 // Bayangan bibir bawah ikut turun saat mulut membuka.
 const [bx,by,bl]=bayang,yB=by+max(0,yb-y0)*.70,lB=bl*lerp(1,.80,r);g.fillStyle='rgb(190,117,89)';g.beginPath();g.moveTo(bx-lB,yB);g.quadraticCurveTo(bx,yB+3,bx+lB,yB);g.quadraticCurveTo(bx+lB*.5,yB+10.5,bx,yB+10.5);g.quadraticCurveTo(bx-lB*.55,yB+10.5,bx-lB,yB);g.fill()
 g.strokeStyle='rgb(48,27,20)';g.lineWidth=1.7;g.beginPath();g.moveTo(bx-lB*.82,yB+.6);g.quadraticCurveTo(bx,yB+3.2,bx+lB*.82,yB+.6);g.stroke()
 g.save();jalur();g.clip();g.fillStyle='rgb(98,49,47)';g.fillRect(cx-90,atas-14,180,100)
 if(B>9){ // lidah
  const ty=yb-B*lerp(.46,.40,r),tw=W*lerp(.80,.95,r),tx=cx-W*.06+4*r;g.fillStyle='rgb(158,76,73)';g.beginPath();g.ellipse(tx,ty+B*.42,tw,B*.47,0,0,2*PI);g.fill();g.strokeStyle='rgb(30,17,15)';g.lineWidth=1.5;g.stroke();g.fillStyle='rgb(198,101,95)';g.beginPath();g.ellipse(tx-W*.03,ty+B*.52,tw*.90,B*.46,0,0,2*PI);g.fill()
 }
 if(r<.6){ // gigi atas
  const tg=min(8.5,max(3.4,B*.32))*(1-r/.6);g.fillStyle='rgb(243,239,232)';g.beginPath();for(let i=2;i<=N-2;i++)g.lineTo(T[i][0],T[i][1]-3);for(let i=N-2;i>=2;i--){const u=i/N;g.lineTo(T[i][0],T[i][1]+tg*min(1,sin(PI*u)*1.7))}g.closePath();g.fill();g.strokeStyle='rgb(30,17,15)';g.lineWidth=1.2;g.beginPath();for(let i=2;i<=N-2;i++){const u=i/N;g.lineTo(T[i][0],T[i][1]+tg*min(1,sin(PI*u)*1.7))}g.stroke()
 }
 g.restore();jalur();g.strokeStyle='rgb(20,14,12)';g.lineWidth=garis;g.stroke()
 const d=g.getImageData(0,0,lw,lh).data;for(let y=0;y<lh;y++)for(let x=0;x<lw;x++){const q=(y*lw+x)*4,a=d[q+3]/255;if(!a)continue;const o=((y+a0)*w+x+x0)*4;for(let i=0;i<3;i++)D[o+i]=d[q+i]*a+D[o+i]*(1-a);D[o+3]=d[q+3]+D[o+3]*(1-a)}
}
function susunWajah(o,p,skala){
 const K=o.R.kepala,ambil=n=>o.wajah[n]?.ambil?.(skala)
 const A=ambil(p.wajah);if(!A)throw Error('Wajah belum dimuat: '+o.nama+' '+p.wajah)
 // Kelopak menutup tegas seperti anime, tidak memudar pelan.
 const kedip=max(0,min(1,(p.kedip-.38)*4.2))
 const B=p.wajahLama&&p.campur<1?ambil(p.wajahLama):null,M=p.mulut?ambil(p.mulut):null,N=p.mulutLama&&p.campurMulut<1?ambil(p.mulutLama):null,P=kedip>.02&&!o.tanpaKedip?.has(p.wajah)?ambil('b6'):null
 const kunci=[A.s,p.wajah,B?p.wajahLama+p.campur.toFixed(2):'',p.mulut||'',N?p.mulutLama+p.campurMulut.toFixed(2):'',P?kedip.toFixed(2):'',(p.lirik||0).toFixed(2),p.mulut&&K.bibir?(p.buka??1).toFixed(2):'',p.lukisMulut?Object.values(p.lukisMulut).map(x=>x.toFixed(2)).join('/'):''].join()
 if(o.siap?.kunci===kunci)return o.siap.t
 const {w,h,s}=A;let D
 const oles=(T,x0,y0,x1,y1,topeng)=>{
  for(let y=max(0,floor(y0*s));y<min(h,y1*s);y++)for(let x=max(0,floor(x0*s));x<min(w,x1*s);x++){
   const f=topeng((x+.5)/s,(y+.5)/s);if(f<=.004)continue
   const i=(y*w+x)*4;for(let k=0;k<4;k++)D[i+k]+=(T.data[i+k]-D[i+k])*f
  }
 }
 const [mx,my,rx,ry]=K.mulut,elips=(x,y)=>1-mulus(.80,1.12,hypot((x-mx)/rx,(y-my)/ry))
 // Satu wajah lengkap dengan bibirnya. Wajah polos: hanya bibir yang ditempel. Wajah lain: daerah mulut diganti seluruhnya.
 const olesMulut=(T,f)=>oles(T,mx-rx*1.2,my-ry*1.2,mx+rx*1.2,my+ry*1.2,(x,y)=>elips(x,y)*f)
 const satu=(nama,T)=>{
  if(p.lukisMulut){const dasar=ambil(nama+'-bicara');if(!dasar)throw Error('Wajah '+o.nama+' '+nama+'-bicara belum dimuat (bahan-gambar/mulut_lukis.py)');D=new Uint8ClampedArray(dasar.data);lukisBibir(D,w,h,s,K.mulutLukis,p.lukisMulut);return D}
  // Bukaan mulut mengikuti keras suara (p.buka): wajah tanpa mulut, lalu bibirnya ditempel dengan bukaan yang pas.
  const lapis=p.buka&&p.mulut&&p.mulut!=='b1'&&!K.balik?ambil('bibir-'+p.mulut):null
  if(lapis){const polos=ambil(nama+'-polos');D=new Uint8ClampedArray((polos||T).data);if(!polos)olesMulut(ambil('b1-tanpa'),1);tempelBibir(D,w,h,s,lapis,K.bibir,max(.3,min(1.5,p.buka)));return D}
  const polos=p.mulut&&!K.balik?ambil(nama+'-polos'):null,m=polos&&ambil('mulut-'+p.mulut),l=polos&&N?ambil('mulut-'+p.mulutLama):null
  D=new Uint8ClampedArray((m&&(!N||l)?polos:T).data)
  if(m&&(!N||l)){
   const f=l?p.campurMulut:1,y0=max(0,floor((my-ry*1.3)*s)),y1=min(h,(my+ry*1.3)*s),x0=max(0,floor((mx-rx*1.3)*s)),x1=min(w,(mx+rx*1.3)*s)
   for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*w+x)*4,a=1-m.data[i+3]/255,b=l?1-l.data[i+3]/255:1;if(a===1&&b===1)continue;for(let k=0;k<4;k++){const d=D[i+k],v=m.data[i+k]+d*a;D[i+k]=l?(l.data[i+k]+d*b)*(1-f)+v*f:v}}
  }else{if(N)olesMulut(N,1);if(M)olesMulut(M,N?p.campurMulut:1)}
  return D
 }
 if(B){const b=satu(p.wajahLama,B),a=satu(p.wajah,A),f=p.campur;for(let i=0;i<a.length;i++)a[i]=b[i]+(a[i]-b[i])*f}else satu(p.wajah,A)
 // Lirikan: bola mata digeser di dalam kelopaknya. kepala.biji di rangka.json = [[x,y,rx,ry],...] titik tengah dan besar bola mata.
 if(p.lirik&&K.biji)for(const [ex,ey,rx,ry] of K.biji){
  const RX=rx*2.3,RY=ry*1.55,g=max(-1,min(1,p.lirik))*rx*.62,x0=max(0,floor((ex-RX)*s)),x1=min(w,(ex+RX)*s|0),y0=max(0,floor((ey-RY)*s)),y1=min(h,(ey+RY)*s|0),lama=new Uint8ClampedArray((x1-x0+1)*4)
  for(let y=y0;y<y1;y++){
   lama.set(D.subarray((y*w+x0)*4,(y*w+x1)*4))
   for(let x=x0;x<x1;x++){const r=hypot(((x+.5)/s-ex)/RX,((y+.5)/s-ey)/RY),f=1-mulus(.42,1,r);if(f<=.004)continue;const u=max(0,min(x1-x0-1.001,x-x0-g*s*f)),i=u|0,q=u-i,o=(y*w+x)*4;for(let k=0;k<4;k++)D[o+k]=lama[i*4+k]*(1-q)+lama[i*4+4+k]*q}
  }
 }
 if(P){const [a,b,c,d]=K.mata,f=sat(kedip),z=12;oles(P,a-z,b-z,c+z,d+z,(x,y)=>f*mulus(a-z,a+z*.4,x)*(1-mulus(c-z*.4,c+z,x))*mulus(b-z,b+z*.4,y)*(1-mulus(d-z*.4,d+z,y)))}
 const t={s,w,h,data:D};o.siap={kunci,t}
 return t
}

let lembar=null
// c: kanvas yang sudah digeser sehingga (0,0) = titik lantai di tengah kaki, satuan titik pose. arah 1 kanan, -1 kiri.
// Untuk mesin/periksa.mjs: saat aktif, tokoh tidak dilukis, hanya letak kepala, pose dan wajahnya yang dicatat.
import {catatan} from './boneka.mjs'
export {catatan}
export function gambarBoneka(c,o,pose,{arah=1,terang=[1,1,1],barangBelakang,barangTengah,barang,barangDepan,tanpaKaki=false,tanpaBawah=false,sorot=null}={}){
 const p={...TENANG,...pose,tangan0:{...TENANG.tangan0,...pose.tangan0},tangan1:{...TENANG.tangan1,...pose.tangan1},kaki0:{...TENANG.kaki0,...pose.kaki0},kaki1:{...TENANG.kaki1,...pose.kaki1}}
 const M=c.getTransform(),W=c.canvas.width,H=c.canvas.height,{R}=o
 // Pose utuh (badan sampai sepatu satu gambar): letak panggul mengikuti sol sepatu, sehingga selalu menapak di lantai.
 const utuh=p.lengan&&o.pose2[p.lengan.kini]?.utuh?o.pose2[p.lengan.kini]:null
 if(utuh){const J=utuh.jaring;p.pinggulX+=(R.kaki.dekatT[0]+R.kaki.jauhT[0])/2-J.x0-utuh.tapak[0]*J.s;p.pinggulY+=R.kaki.dekatT[1]-J.y0-utuh.tapak[1]*J.s}
 if(!lembar||lembar.w!==W||lembar.h!==H){lembar=new Lembar(W,H);lembar.kanvas=createCanvas(W,H);lembar.g=lembar.kanvas.getContext('2d')}
 const L=lembar;L.bersih()
 const tengahX=(R.kaki.dekatT[0]+R.kaki.jauhT[0])/2,lantai=R.kaki.dekatT[1]
 // titik pose -> titik layar
 const ka=M.a*arah,kb=M.b*arah,kc=M.c,kd=M.d,ke=M.e+M.a*p.x+M.c*p.y,kf=M.f+M.b*p.x+M.d*p.y,skala=hypot(M.a,M.b)
 const kirim=v=>{for(let i=0;i<v.length;i+=4){const x=v[i]-tengahX,y=v[i+1]-lantai;v[i]=ka*x+kc*y+ke;v[i+1]=kb*x+kd*y+kf}return v}
 const keLayar=q=>[ (q[0]-tengahX)*arah+p.x, q[1]-lantai+p.y ]
 const lukis=(tek,v,idx,warna)=>lukisJaring(L,tek.ambil?tek.ambil(skala*(tek.kali||1)):tek,kirim(v),idx,{warna:warna?warna.map((x,k)=>x*terang[k]):terang})

 // Panggul
 const pusat=[(R.kaki.dekatP[0]+R.kaki.jauhP[0])/2,R.kaki.dekatP[1]],mp=p.miringPinggul,cm=cos(mp),sm=sin(mp)
 const panggul=(x,y)=>{const dx=x-pusat[0],dy=y-pusat[1];return [pusat[0]+dx*cm-dy*sm+p.pinggulX,pusat[1]+dx*sm+dy*cm+p.pinggulY]}
 // Tulang punggung melengkung dari pinggang ke leher.
 const [px,py]=R.pinggang,tinggiBadan=py-R.lehery,cd=p.condong,bk=p.bungkuk,N=20,tulang=[[0,0,mp+cd*.35]]
 for(let i=1;i<=N;i++){const t=i/N,a=mp+cd*lerp(.35,1,mulus(0,.7,t))+bk*mulus(.35,1,t),q=tulang[i-1],d=tinggiBadan/N;tulang.push([q[0]+sin(a)*d,q[1]-cos(a)*d,a])}
 const dasar=panggul(px,py)
 // Pose gambar: badan atas condong utuh dari pinggul dan bernapas sangat pelan. Tidak ada bagian baju yang melar sendiri.
 const kaku=!!p.lengan,sudutKaku=kaku?(utuh?0:mp+cd+bk*.5):0,porosKaku=[px,utuh?lantai:py+70],dasarKaku=utuh?[px+p.pinggulX,lantai+p.pinggulY]:panggul(...porosKaku),naik=1+(utuh?.0016:.0034)*p.napas+(p.tegak||0),cK=cos(sudutKaku),sK=sin(sudutKaku)
 // Pose duduk utuh: kaki dan pinggul diam di kursi. Dari pangkuan ke dada condongnya bertambah halus, jadi badan selalu menyatu dengan kaki.
 const duduk=p.lengan&&o.pose2[p.lengan.kini]?.duduk?o.pose2[p.lengan.kini]:null
 const badan=(x,y)=>{
  if(duduk){const [ex,ey]=duduk.engsel,[t0,t1]=duduk.tekuk,w=1-mulus(t1,t0,y),a=sudutKaku*w,ca=cos(a),sa=sin(a),dx=x-ex,dy=(y-ey)*(1+(naik-1)*w);return [ex+dx*ca-dy*sa+p.pinggulX*w,ey+dx*sa+dy*ca+p.pinggulY*w]}
  if(kaku){const dx=x-porosKaku[0],dy=(y-porosKaku[1])*naik;return [dasarKaku[0]+dx*cK-dy*sK,dasarKaku[1]+dx*sK+dy*cK]}
  if(y>=py+70)return panggul(x,y)
  const t=(py-y)/tinggiBadan
  let q
  if(t<=0)q=tulang[0]
  else if(t>=1){const a=tulang[N],d=(t-1)*tinggiBadan;q=[a[0]+sin(a[2])*d,a[1]-cos(a[2])*d,a[2]]}
  else{const f=t*N,i=min(N-1,floor(f)),u=f-i,a=tulang[i],b=tulang[i+1];q=[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)]}
  const dx=(x-px)*(1+.012*p.napas*mulus(.15,.6,t)*(1-mulus(.85,1.05,t))),cx=cos(q[2]),sx=sin(q[2])
  let X=dasar[0]+q[0]+dx*cx,Y=dasar[1]+q[1]+dx*sx+(t<0?(y-py):0)*1
  // Napas dan bahu yang terangkat
  Y-=(3.2*p.napas)*mulus(.2,.9,t)
  const kiri=sat((px-x)/ (abs(R.lengan.dekat[0]-px))),kanan=sat((x-px)/abs(R.lengan.jauh[0]-px)),ab=mulus(.45,.9,t)*(1-mulus(1.02,1.2,t)*.6)
  Y-=ab*(p.bahu0*mulus(.25,1,kiri)+p.bahu1*mulus(.25,1,kanan))
  if(t<0){const r=mulus(0,1,-t*tinggiBadan/70),h=panggul(x,y);X=lerp(X,h[0],r);Y=lerp(Y,h[1],r)}
  return [X,Y]
 }

 // Kaki
 const Kk=R.kaki,kaki=[0,1].map(j=>{
  const P0=j?Kk.jauhP:Kk.dekatP,T0=j?Kk.jauhT:Kk.dekatT,k=j?p.kaki1:p.kaki0,P=k.pangkal?[P0[0]+k.pangkal[0],P0[1]+k.pangkal[1]]:panggul(...P0)
  const A=[T0[0]+k.x,T0[1]-o.tapak+k.y],s=j?.985:1
  if(k.lutut){const E=[P0[0]+k.lutut[0]+p.pinggulX*.3,P0[1]+k.lutut[1]];return {P,E,A,putar:k.putar}}
  const q=duaTulang(P,A,o.tungkai[j].paha,o.tungkai[j].betis,-1)
  return {P,E:q.E,A:q.W,putar:k.putar}
 })
 const rok=R.bawah.rok,kakiDuduk=!!p.kaki0.lutut
 // Segitiga yang terjepit di lipatan siku atau lutut memakai gambar kasar, supaya garis tepinya tidak jadi bintik.
 const lukisLentur=(J,v,warna,alfa=1)=>{
  const rapi=[],jepit=[],ix=J.idx
  for(let q=0;q<ix.length;q+=3){
   const a=ix[q]*4,b=ix[q+1]*4,d=ix[q+2]*4,A=(v[b]-v[a])*(v[d+1]-v[a+1])-(v[d]-v[a])*(v[b+1]-v[a+1]),B=(v[b+2]-v[a+2])*(v[d+3]-v[a+3])-(v[d+2]-v[a+2])*(v[b+3]-v[a+3])
   ;(abs(A)<abs(B)*.16?jepit:rapi).push(ix[q],ix[q+1],ix[q+2])
  }
  const w=warna?warna.map((x,k)=>x*terang[k]):terang;kirim(v)
  if(jepit.length)lukisJaring(L,J.tek.ambil(skala*.13),v,jepit,{warna:w,alfa})
  lukisJaring(L,J.tek.ambil(skala),v,rapi,{warna:w,alfa})
 }
 const gambarKaki=j=>{
  const k=kaki[j],J=o.kaki,s=Kk.s*(j?.985:1)
  let v
  if(rok){
   // Hanya betis yang terlihat. Bagian atasnya tertutup rok.
   const [S,E,Wt]=Kk.titik,L1=J.L1*s,d=[(k.A[0]-k.E[0]),(k.A[1]-k.E[1])],h=hypot(...d)||1
   const a=o.kaki.L1+o.kaki.L2,b0=[k.A[0]-d[0]/h*a*s,k.A[1]-d[1]/h*a*s],m=[k.A[0]-d[0]/h*o.kaki.L2*s,k.A[1]-d[1]/h*o.kaki.L2*s]
   v=pasangTulang(J,b0,m,k.A,PI/2+k.putar,s)
  }else v=pasangTulang(J,k.P,k.E,k.A,PI/2+k.putar,s)
  lukisLentur(J,v,j?[.925,.92,.94]:null)
 }
 // Lengan
 const Lg=R.lengan,lengan=[0,1].map(j=>{
  const q=j?p.tangan1:p.tangan0,S=badan(...(j?Lg.jauh:Lg.dekat)),n=o.atas+o.bawah,pj=1-(q.pendek||0)*.42
  const w=q.titik?q.titik:[S[0]+q.x*n,S[1]+q.y*n]
  const u=duaTulang(S,w,o.atas*pj,o.bawah*pj,q.siku>=0?1:-1)
  const sudut=atan2(u.W[1]-u.E[1],u.W[0]-u.E[0])+max(-.95,min(.95,q.tekuk||0))
  return {S,E:u.E,W:u.W,sudut,q}
 })
 const gambarLengan=(j)=>{
  const a=lengan[j],s=Lg.s*(j?.97:1),w=j?[.90,.89,.92]:null,satu=b=>{const J=o.lengan[b];return pasangTulang(J,a.S,a.E,a.W,a.sudut,s,{cermin:!!j,tempel:(j?.05:-.05)-tulang[N][2]*.8})}
  const b=a.q.bentuk||'lemas'
  if(a.q.bentukLama&&a.q.campur<1&&a.q.bentukLama!==b){
   const J=o.lengan[a.q.bentukLama];lukisLentur(J,satu(a.q.bentukLama),w)
   lukisLentur(o.lengan[b],satu(b),w,a.q.campur)
  }else lukisLentur(o.lengan[b],satu(b),w)
  if(!j&&o.T.bahu)gambarBadan(o.T.bahu)
 }
 const gambarBawah=()=>{
  const B=R.bawah,v=new Float32Array(o.jbawah.length*4)
  const xn=Kk.dekatP[0],xf=Kk.jauhP[0],yh=Kk.dekatP[1],akhir=B.pos[1]+B.h*B.s
  o.jbawah.forEach(([u,w],i)=>{
   const x=B.pos[0]+u*B.s,y=B.pos[1]+w*B.s
   let q=panggul(x,y),geser=0
   if((rok||kakiDuduk)&&y>yh-60){
    // Rok mengikuti kedua tungkai, setiap sisi ditarik tungkai yang terdekat.
    const m=sat((x-xn)/(xf-xn)),satu=j=>{
     const k=kaki[j],P0=j?Kk.jauhP:Kk.dekatP,T0=j?Kk.jauhT:Kk.dekatT,La=o.tungkai[j].paha,d=y-P0[1],dx=x-lerp(P0[0],T0[0],sat(d/(T0[1]-o.tapak-P0[1])))
     if(d<=0)return [k.P[0]+dx,k.P[1]+d,0]
     const h1=hypot(k.E[0]-k.P[0],k.E[1]-k.P[1])||1,h2=hypot(k.A[0]-k.E[0],k.A[1]-k.E[1])||1
     const g=garisTulang(k.P,k.E,k.A,{bahu:60,tangan:60,sudut:PI/2,lentur:.42}),t=d<La?g(d/La):g(1+(d-La)/o.tungkai[j].betis)
     // Kain di sisi dalam lutut dipotong tepat di garis lipatan; gambarnya digeser, bukan dimampatkan.
     const a1=atan2(k.E[1]-k.P[1],k.E[0]-k.P[0]),a2=atan2(k.A[1]-k.E[1],k.A[0]-k.E[0]),bx=cos(a1)+cos(a2),by=sin(a1)+sin(a2),nb=t.n[0]*bx+t.n[1]*by
     let e=dx;if(abs(nb)>1e-4){const m=((t.p[0]-k.E[0])*bx+(t.p[1]-k.E[1])*by)/nb;if(m*dx>0&&abs(m)<abs(dx))e=m}
     return [t.p[0]-t.n[0]*e,t.p[1]-t.n[1]*e,e-dx]
    }
    const a=satu(0),b=satu(1),n=mulus(0,1,m),f=mulus(yh-60,yh+40,y)
    const r=[lerp(a[0],b[0],n),lerp(a[1],b[1],n)];q=[lerp(q[0],r[0],f),lerp(q[1],r[1],f)];geser=lerp(a[2],b[2],n)*f/B.s
   }
   const e=sat((y-yh)/(akhir-yh));q[0]+=p.kain*26*e*e*(rok?1:.2)
   v[i*4]=q[0];v[i*4+1]=q[1];v[i*4+2]=u+geser;v[i*4+3]=w
  })
  lukis(o.T.bawah,v,o.ibawah)
 }
 const gambarBadan=(tek=o.T.badan)=>{
  const B=R.badan,v=new Float32Array(o.jbadan.length*4)
  o.jbadan.forEach(([u,w],i)=>{
   const x=B.pos[0]+u*B.s,y=B.pos[1]+w*B.s,q=badan(x,y),e=mulus(py-40,B.pos[1]+o.T.badan.h*B.s,y)
   v[i*4]=q[0]+p.kain*9*e;v[i*4+1]=q[1];v[i*4+2]=u;v[i*4+3]=w
  })
  lukis(tek,v,o.ibadan)
 }
 // Pose lengan utuh. pl = {kini, lama, campur, putar:[sudut0,sudut1]}
 const pl=p.lengan,susun=pl&&(()=>{
  const P=o.pose2[pl.kini];if(!P)throw Error('Pose lengan belum dimuat: '+o.nama+' '+pl.kini)
  const daftar=[];if(pl.lama&&pl.campur<1&&!!o.pose2[pl.lama].duduk===!!P.duduk)daftar.push({P:o.pose2[pl.lama],alfa:1-mulus(.5,1,pl.campur)})
  daftar.push({P,alfa:daftar.length?mulus(0,.6,pl.campur):1});return daftar
 })()
 const gambarPose=(depan=false)=>{for(const {P,alfa} of susun){
  const J=P.jaring,s=J.s,oles=(tek,m,ubah)=>{const v=new Float32Array(m.titik.length*4);m.titik.forEach(([u,w],i)=>{const [a,b]=ubah?ubah(u,w,i):[u,w],r=badan(J.x0+a*s,J.y0+b*s);v[i*4]=r[0];v[i*4+1]=r[1];v[i*4+2]=u-(m.kotak?.[0]||0);v[i*4+3]=w-(m.kotak?.[1]||0)});lukisJaring(L,tek.ambil(skala*s),kirim(v),m.idx,{warna:terang,alfa})}
  if(p.ubahPose){const m=P.jaringHidup??=petak(0,0,P.w,P.h,30,Math.round(P.h/26)),tek=depan?P.depan:P.tek;if(tek)oles(tek,m,(u,w)=>p.ubahPose(P.nama,u,w));continue}
  if(p.getar){ // p.getar = {kotak:[x0,y0,x1,y1] titik gambar pose, pudar, geser:[dx,dy,putar]}
   const {kotak:[x0,y0,x1,y1],pudar,geser:[dx,dy,a]}=p.getar,m=P.jaringHalus??=petak(0,0,P.w,P.h,18,Math.round(P.h/22)),mx=(x0+x1)/2,my=(y0+y1)/2,tek=depan?P.depan:P.tek
   if(tek)oles(tek,m,(u,w)=>{const f=1-mulus(0,pudar,hypot(max(x0-u,0,u-x1),max(y0-w,0,w-y1)));return [u+(dx-(w-my)*a)*f,w+(dy+(u-mx)*a)*f]});continue
  }
  const gerak=P.lengan&&[0,1].some(j=>abs(pl.putar?.[j]||0)>1e-4)
  if(!gerak){const tek=depan?P.depan:P.tek;if(tek)oles(tek,J);continue}
  const utama=depan?P.depanBadan:P.badan;if(utama)oles(utama,J)
  J.lapis.forEach((l,k)=>{if(depan&&!l.depan)return;const a=pl.putar[l.j]||0;oles(P.lengan[k],l,(u,w,i)=>l.bobot[i]?putarDi(u,w,l.poros,a*l.bobot[i]):[u,w])})
 }}
 if(susun){const {P}=susun.at(-1);for(const j of[0,1]){const u=ujungPose(P,j,pl.putar?.[j]||0);if(!u)continue;const f=([x,y])=>badan(P.jaring.x0+x*P.jaring.s,P.jaring.y0+y*P.jaring.s),W=f(u.W),H=f(u.H);lengan[j]={...lengan[j],S:f(u.S),W,H,sudut:atan2(H[1]-W[1],H[0]-W[0])}}}
 const Kp=R.kepala,poros=badan(Kp.pos[0]+Kp.poros[0]*Kp.s,Kp.pos[1]+Kp.poros[1]*Kp.s),lean=kaku?sudutKaku:tulang[N][2],putarK=p.miring+lean*.35
 // hadapKepala 1 = searah badan, -1 = menoleh ke belakang. Di tengah putaran kepala menyempit sedikit.
 const hk=p.hadapKepala??1,hadap=(hk>=0?1:-1)*(.80+.20*min(1,abs(hk)))
 const kepalaDi=(u,w)=>{
  const [mx,my]=[Kp.mulut[0],(Kp.mata[1]+Kp.mata[3])/2],lebar=Kp.ukuran[0],rx=lebar*.42,ry=Kp.ukuran[1]*.40
  // Muka bergeser lebih jauh daripada tepi kepala, sehingga terasa bulat saat menoleh dan menunduk.
  const cxm=(mx+Kp.poros[0])/2,dx=(u-cxm)/rx,dy=(w-lerp(my,Kp.mulut[1],.45))/ry,f=exp(-(dx*dx*1.15+dy*dy*1.0)*1.25),leher=mulus(Kp.leher[2]-10,Kp.leher[3],w)
  let x=u+p.toleh*lebar*.052*f*(1-leher)+p.toleh*lebar*.012*(1-leher),y=w+p.tunduk*lebar*.055*f*(1-leher)+p.tunduk*lebar*.014*(1-leher)
  x+=p.toleh*dx*abs(dx)*-5
  // Rambut di tepi menyusul gerak kepala.
  const tepi=mulus(.55,1.1,hypot(dx*.95,dy*.85)),bawah=mulus(Kp.mata[1]-40,Kp.ukuran[1],w)
  x+=p.rambut*lebar*.05*tepi*(.25+.95*bawah)*(1-leher*.7)
  // p.angin = {kuat,t,fase}: rambut atas tertiup (kuat minus = ke kiri). Makin ke ujung makin jauh, dahi dan muka diam. Kosong = tidak ada angin.
  if(p.angin){const {kuat,t,fase=0}=p.angin,h=mulus(Kp.mata[1]-lebar*.10,Kp.mata[1]*.10,w),u2=u/lebar;x+=kuat*lebar*h*(.050*h+.020*sin(t*8.3+fase-u2*3.2-h*1.6)+.009*sin(t*13.7+fase*2+u2*5.1-h*2.4));y+=abs(kuat)*lebar*h*h*.010*sin(t*8.3+fase+1.1-u2*3.2)}
  const X=(x-Kp.poros[0])*Kp.s*hadap*lerp(1,1,leher),Y=(y-Kp.poros[1])*Kp.s,ca=cos(putarK),sa=sin(putarK),bebas=1-leher*.55
  return [poros[0]+(X*ca-Y*sa)*1,poros[1]+(X*sa*bebas+Y*ca)]
 }
 const gambarKepala=()=>{
  const t=susunWajah(o,p,skala*Kp.s),v=new Float32Array(o.jkepala.length*4)
  o.jkepala.forEach(([u,w],i)=>{const q=kepalaDi(u,w);v[i*4]=q[0];v[i*4+1]=q[1];v[i*4+2]=u;v[i*4+3]=w})
  lukisJaring(L,t,kirim(v),o.ikepala,{warna:terang})
 }
 // Leher utuh di belakang badan menutup celah di atas kerah saat kepala bergerak.
 const gambarLeher=()=>{
  if(o.menyatu){ // sambungan leher ikut badan persis, jadi tidak pernah bergeser dari kerahnya
   if(susun)for(const {P,alfa} of susun)if(P.leher){const J=P.jaring,s=J.s,t=P.leher,nx=6,ny=8,v=new Float32Array((nx+1)*(ny+1)*4);let i=0
    for(let r=0;r<=ny;r++)for(let k=0;k<=nx;k++){const u=k/nx*t.w,w=r/ny*t.h,q=badan(J.x0+u*s,J.y0+(w-PAD_LEHER)*s);v[i++]=q[0];v[i++]=q[1];v[i++]=u;v[i++]=w}
    lukisJaring(L,t.ambil(skala*s),kirim(v),petakKotak(ny+1,nx+1),{warna:terang,alfa})}
   return
  }
  // kepala.leherDari di rangka.json: pakai leher satu wajah untuk semua ekspresi.
  const leher=o.leher[Kp.leherDari]||o.leher[p.wajahLama&&p.campur<.5?p.wajahLama:p.wajah]||Object.values(o.leher)[0];if(!leher)return
  const kc=17,b0=max(0,floor((Kp.leher[2]-70)/(Kp.ukuran[1]/18))),v=new Float32Array(o.jkepala.length*4)
  o.jkepala.forEach(([u,w],i)=>{const q=kepalaDi(u,w);v[i*4]=q[0];v[i*4+1]=q[1];v[i*4+2]=u;v[i*4+3]=w})
  lukis(leher,v,o.ikepala.slice(b0*(kc-1)*6))
 }
 const kotakSorot=susun?(()=>{const [x,y]=panggul(...pusat),a=[x-300,y-(pusat[1]-R.lehery)-330,0,0,x+300,utuh?lantai:duduk?duduk.jaring.y0+duduk.h*duduk.jaring.s:y+110,0,0];kirim(a);return [min(a[0],a[4]),a[1],abs(a[4]-a[0]),a[5]-a[1]]})():undefined
 const tuang=()=>{
  // Lembar tokoh dipindah ke kanvas utama.
  if(L.x1<L.x0||L.y1<L.y0)return
  const w=L.x1-L.x0+1,h=L.y1-L.y0+1,d=L.g.createImageData(w,h)
  for(let y=0;y<h;y++){const a=((y+L.y0)*W+L.x0)*4;d.data.set(L.data.subarray(a,a+w*4),y*w*4)}
  if(sorot)sorot(d.data,w,h,L.x0,L.y0,kotakSorot)
  bagiAlfa(d.data,d.data)
  L.g.clearRect(0,0,W,H);L.g.putImageData(d,L.x0,L.y0)
  c.save();(c.murni||c.setTransform).call(c,1,0,0,1,0,0);c.drawImage(L.kanvas,L.x0,L.y0,w,h,L.x0,L.y0,w,h);c.restore();L.bersih()
 }
 const titik={bahu0:keLayar(lengan[0].S),bahu1:keLayar(lengan[1].S),tangan0:keLayar(lengan[0].W),tangan1:keLayar(lengan[1].W),sudut0:lengan[0].sudut,sudut1:lengan[1].sudut,ujung0:keLayar(lengan[0].H||lengan[0].W),ujung1:keLayar(lengan[1].H||lengan[1].W),
  kepala:keLayar(kepalaDi(Kp.ukuran[0]/2,Kp.mata[1])),ubun:keLayar(kepalaDi(Kp.ukuran[0]/2,20)),mulut:keLayar(kepalaDi(Kp.mulut[0],Kp.mulut[1])),panggul:keLayar(pusat),lutut0:keLayar(kaki[0].E),lutut1:keLayar(kaki[1].E),miringKepala:putarK*arah,arah}
 if(catatan.aktif){const v=new Float32Array([...kepalaDi(Kp.ukuran[0]/2,Kp.mata[1]),0,0,...kepalaDi(...Kp.dagu),0,0,...kepalaDi(Kp.ukuran[0]/2,20),0,0]);kirim(v);catatan.isi.push({nama:o.nama,mata:[v[0],v[1]],dagu:[v[4],v[5]],ubun:[v[8],v[9]],skala:skala*Kp.s,pose:p.lengan?.kini,pudar:p.lengan?.lama,wajah:p.wajah,menyatu:!!(o.menyatu||R.kepala.rahang)});return titik}
 const sela=f=>{if(f){tuang();c.save();f(c,titik);c.restore()}}
 sela(barangBelakang)
 if(susun){
  if(!tanpaKaki&&!utuh){gambarKaki(1);gambarKaki(0)}
  gambarLeher();if(!utuh&&!tanpaBawah)gambarBawah();gambarPose();gambarKepala();sela(barangTengah);sela(barang)
  if(barangTengah||barang)gambarPose(true)
  tuang();if(barangDepan){c.save();barangDepan(c,titik);c.restore()}
  return titik
 }
 if(!p.jauhDepan)gambarLengan(1)
 if(!tanpaKaki){gambarKaki(1);gambarKaki(0)}
 gambarLeher();gambarBawah();gambarBadan()
 // Rambut panjang jatuh di depan bahu, jadi lengan dekat digambar lebih dulu selama tangannya rendah.
 const dulu=R.rambutDepan&&!p.lenganDepan&&!barang
 if(dulu)gambarLengan(0)
 gambarKepala()
 sela(barangTengah)
 if(p.jauhDepan)gambarLengan(1)
 sela(barang)
 if(!dulu)gambarLengan(0)
 tuang()
 if(barangDepan){c.save();barangDepan(c,titik);c.restore()}
 return titik
}
