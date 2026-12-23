// Alat untuk film yang disutradarai bidikan demi bidikan. Semua gerak dihitung langsung dari waktu,
// jadi potongan film bisa digambar oleh beberapa pekerja sekaligus dan hasilnya tetap sama.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createCanvas,loadImage} from './rig/mesh.mjs'
import {muatBoneka,gambarBoneka,duduk} from './rig/boneka.mjs'
import {waktuTaksiran,kedip} from './akting.mjs'
const {min,max,sin,cos,PI,exp,abs,floor,round,sqrt,hypot}=Math
export const W=1920,H=1080
export const sat=x=>min(1,max(0,x)),mulus=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)},lerp=(a,b,t)=>a+(b-a)*t
const FILM=new URL('../',import.meta.url)
export const berkas=p=>fileURLToPath(new URL(p,FILM))
export {createCanvas,loadImage,duduk,muatBoneka}

// Jalur gerak: daftar [detik, nilai]. Setiap perubahan diikuti seperti pegas, ada tenaga dan sedikit ayunan di akhir.
const langkahPegas=(t,f,z)=>{if(t<=0)return 0;const w=2*PI*f,d=w*sqrt(max(1e-4,1-z*z));return 1-exp(-z*w*t)*(cos(d*t)+z*w/d*sin(d*t))}
export function jalur(kunci,{f=2.1,z=.72}={}){
 const angka=typeof kunci[0][1]==='number'
 if(angka)return t=>{let v=kunci[0][1];for(let i=1;i<kunci.length;i++){if(kunci[i][0]>t)break;const o=kunci[i][2]||{};v+=(kunci[i][1]-kunci[i-1][1])*langkahPegas(t-kunci[i][0],o.f||f,o.z||z)}return v}
 // Nilai berupa objek: tiap angka punya pegas sendiri. Kunci yang tidak ditulis memakai nilai sebelumnya.
 const penuh=[];let lalu={};for(const [s,v,o] of kunci){lalu={...lalu,...v};penuh.push([s,lalu,o||{}])}
 const nama=[...new Set(penuh.flatMap(k=>Object.keys(k[1])))].filter(n=>typeof lalu[n]==='number')
 return t=>{
  const r={}
  for(const n of nama){let v=penuh[0][1][n]??0;for(let i=1;i<penuh.length;i++){if(penuh[i][0]>t)break;const o=penuh[i][2];v+=((penuh[i][1][n]??0)-(penuh[i-1][1][n]??0))*langkahPegas(t-penuh[i][0],o.f||f,o.z||z)}r[n]=v}
  // Bentuk tangan berganti lewat pudaran tiga bingkai di tengah gerakan.
  let b=penuh[0][1].bentuk,l=null,m=1
  for(let i=1;i<penuh.length;i++){const s=penuh[i][0]+.09;if(s>t)break;const n=penuh[i][1].bentuk;if(n!==b){l=b;b=n;m=sat((t-s)/.07)}}
  if(b){r.bentuk=b;r.bentukLama=l;r.campur=m}
  return r
 }
}
// Pilihan yang berganti (ekspresi): kembali {kini,lama,campur}
export const ganti=(kunci,lama=.034)=>t=>{let b=kunci[0][1],l=null,m=1,s=kunci[0][0];for(let i=1;i<kunci.length;i++){if(kunci[i][0]>t)break;if(kunci[i][1]!==b){l=b;b=kunci[i][1];s=kunci[i][0];m=sat((t-s)/lama)}}return {kini:b,lama:l,campur:m,sejak:t-s}}

// Bentuk mulut untuk tiap suasana hati.
const MULUT={
 biasa:{M:'b1',S:'b2',A:'b3',O:'b4',E:'b5'},
 datar:{M:'b1',S:'b2',A:'b2',O:'b4',E:'b2'},
 sedih:{M:'e8',S:'b2',A:'b3',O:'b4',E:'b2'},
 marah:{M:'e4',S:'b2',A:'b3',O:'b4',E:'b5'}
}
const golong=h=>'mbp'.includes(h)?'M':h==='a'?'A':'ouw'.includes(h)?'O':'ei'.includes(h)?'E':'S'
// Ucapan: {siapa,a,b,teks}. Kata dibentang supaya pas dengan panjang yang ditentukan.
// Bila ada amplop (keras suara rekaman tiap 1/100 detik), bibir mengikuti rekaman: huruf dibagi pada bagian yang bersuara,
// dan mulut menutup saat suaranya memang berhenti.
function dariRekaman(u){
 const e=u.amplop,N=e.length,h=e.map((x,i)=>(e[max(0,i-1)]+2*x+(e[i+1]??0))/4),c=[0]
 for(let i=0;i<N;i++)c.push(c[i]+(h[i]>.12?1:.03))
 const huruf=[],kata=[];let n=0
 for(const w of u.teks.toLowerCase().split(/\s+/)){kata.push(n);for(const x of w)if(/[a-z0-9]/.test(x)){const l='aiueo'.includes(x)?1.7:.65;huruf.push([n,golong(x)]);n+=l}}
 const bentuk=i=>{const v=c[i]/c[N]*n;let k=0;while(k+1<huruf.length&&huruf[k+1][0]<=v)k++;let b=huruf[k][1];if(h[i]<.10)b='M';else if(h[i]<.30&&(b==='A'||b==='O'))b='S';return b}
 const mulut=[];for(let i=0;i<N;i++){const b=bentuk(i),l=mulut.at(-1),t=u.a+i/100;if(!l||l[1]!==b){if(l&&t-l[0]<.065){if('AOEM'.includes(b))l[1]=b;continue}mulut.push([t,b])}}
 mulut.push([u.a+N/100,'M'])
 const tekan=kata.map(k=>{let i=0;while(i<N-1&&c[i]/c[N]*n<k)i++;while(i<N-1&&h[i]<.2)i++;return u.a+i/100+.04})
 return {...u,b:u.b??u.a+N/100,mulut,tekan}
}
export function siapkanUcapan(daftar){
 return daftar.map(u=>{
  if(u.amplop)return dariRekaman(u)
  const q=waktuTaksiran(u.teks),k=(u.b-u.a-.05)/q.lama,mulut=[],tekan=[]
  for(const [kata,a,b] of q.words){
   const A=u.a+a*k,B=u.a+b*k,berat=[...kata].map(h=>'aiueo'.includes(h)?1.6:.6),n=berat.reduce((s,x)=>s+x,0);let s=A
   ;[...kata].forEach((h,i)=>{const l=(B-A)*berat[i]/n;mulut.push([s,golong(h)]);s+=l})
   mulut.push([B,'M']);tekan.push(A+.05)
  }
  // Satu bentuk mulut bertahan paling sedikit 1/14 detik supaya tidak bergetar.
  const tipis=[];for(const m of mulut){const l=tipis.at(-1);if(l&&m[0]-l[0]<.07){if('AOE'.includes(m[1])||m[1]==='M')l[1]=m[1];continue}if(l&&l[1]===m[1])continue;tipis.push([...m])}
  return {...u,mulut:tipis,tekan}
 })
}
function mulutPada(ucapan,siapa,t){
 const u=ucapan.find(u=>u.siapa===siapa&&t>=u.a&&t<u.b+.12);if(!u)return null
 let i=-1;while(i+1<u.mulut.length&&u.mulut[i+1][0]<=t)i++
 if(i<0)return {kini:'M',lama:null,campur:1,tekan:0,u}
 let k=0;for(const s of u.tekan)if(t>s-.12)k=max(k,exp(-(((t-s-.05)/.085)**2)))
 // Seperti anime: bentuk mulut berganti langsung. Dari tertutup ke terbuka atau sebaliknya lewat satu bentuk kecil, dua bingkai.
 const kini=u.mulut[i][1],lalu=i?u.mulut[i-1][1]:'M',antara=t-u.mulut[i][0]<.032&&(kini==='M')!==(lalu==='M')&&kini!=='S'&&lalu!=='S'
 return {kini:antara?'S':kini,lama:null,campur:1,tekan:k,u}
}

// Pemain: menggabungkan jalur gerak dengan napas, kedipan, anggukan kecil saat bicara dan rambut yang menyusul.
// Pose lengan berganti seperti anime: lengan bergerak menuju pose baru, gambar berganti saat paling cepat (dua bingkai),
// lalu lengan menyusul masuk dan mengayun sedikit sebelum diam. ayun = {bahu0,siku0,tangan0,bahu1,...} jalur sudut tambahan.
// Kunci ketiga bernilai 1 = berganti tepat di potongan gambar, jadi tanpa gerak perantara.
const ANCANG=.095
function lenganPada(kunci,t){
 let i=0;while(i+1<kunci.length&&kunci[i+1][0]<=t)i++
 const [s,n,potong]=kunci[i],lalu=i&&!potong?kunci[i-1][1]:null,lanjut=kunci[i+1],r={kini:n,lama:null,dekat:null,k:0,campur:1,sejak:t-s,hentak:0}
 if(lanjut&&!lanjut[2]&&lanjut[1]!==n&&t>lanjut[0]-ANCANG){const f=(t-lanjut[0]+ANCANG)/ANCANG;r.dekat=lanjut[1];r.k=.55*f*f}
 else if(lalu&&lalu!==n){const u=t-s;r.dekat=lalu;r.k=u<.9?.46*exp(-u*11.5)*cos(u*15):0;r.hentak=u<.9?exp(-u*9)*sin(u*17):0;if(u<.034){r.lama=lalu;r.campur=.35+.65*u/.034}}
 return r
}
export function pemain(o,{ucapan=[],siapa,biji=0,wajah=[[0,'b1']],gerak={},tangan0,tangan1,dasar={},hidup=1,mulut='biasa',lengan=null,ayun={}}){
 const w=ganti(wajah),g=Object.fromEntries(Object.entries(gerak).map(([n,k])=>[n,typeof k==='function'?k:jalur(k)])),t0=tangan0&&jalur(tangan0,{f:1.9,z:.74}),t1=tangan1&&jalur(tangan1,{f:1.8,z:.76})
 const nilai=(n,t)=>g[n]?g[n](t):dasar[n]||0,ay=Object.fromEntries(Object.entries(ayun).map(([n,k])=>[n,typeof k==='function'?k:jalur(k,{f:3.2,z:.62})])),perlu=new Set(['b1','b2','b3','b4','b5','b6',...wajah.map(x=>x[1])])
 if(mulut!=='biasa')Object.values(MULUT[mulut]).forEach(x=>perlu.add(x))
 return {perlu:[...perlu],siap:()=>Promise.all([...[...perlu].map(x=>o.kepala(x)),...(lengan?[...new Set(lengan.map(x=>x[1]))].map(x=>o.pose(x)):[])]),pose(t){
  const m=mulutPada(ucapan,siapa,t),q=t+biji*2.31,e=w(t),napas=sin(q*2*PI*.27),p={...dasar}
  for(const n in g)p[n]=g[n](t)
  const tek=m?.tekan||0,ayun=hidup*(.012*sin(q*.93)+.008*sin(q*1.71+1))
  p.napas=(p.napas||0)+napas;p.bahu0=(p.bahu0||0)+napas*2.4+tek*2.6;p.bahu1=(p.bahu1||0)+napas*2.2+tek*2.2
  p.condong=(p.condong||0)+ayun*.5+tek*.008;p.miring=(p.miring||0)+ayun*1.3+hidup*.010*sin(q*1.31+2)
  p.tunduk=(p.tunduk||0)+tek*.34+hidup*.05*sin(q*.77);p.toleh=(p.toleh||0)+hidup*.07*sin(q*.61+1)
  // Rambut dan kain tertinggal sedikit dari gerak kepala dan badan.
  const dulu=t-.11,beda=n=>nilai(n,t)-nilai(n,dulu)
  p.rambut=(p.rambut||0)-beda('miring')*4-beda('toleh')*.55-beda('condong')*3-(p.hadapKepala!==undefined?beda('hadapKepala')*.35:0)+.05*sin(q*1.2)*hidup
  p.kain=(p.kain||0)-beda('condong')*2+.05*sin(q*.9)*hidup
  if(t0){p.tangan0={...dasar.tangan0,...t0(t)};p.tangan0.y+=napas*.004-tek*.010}
  if(t1){p.tangan1={...dasar.tangan1,...t1(t)};p.tangan1.y+=napas*.004-tek*.008}
  if(lengan){
   const l=lenganPada(lengan,t),d=n=>ay[n]?ay[n](t):0,h=hidup
   // Lengan yang terangkat ikut hidup: tangan mengayun pelan dan menekan pada suku kata yang keras.
   const s0=h*.020*sin(q*1.13)+tek*.050+d('siku0'),s1=h*-.020*sin(q*1.13+.8)-tek*.050+d('siku1'),b0=h*.007*sin(q*.93)+d('bahu0'),b1=h*-.007*sin(q*.93+.5)+d('bahu1')
   l.putar=[[b0,s0,s0+h*.022*sin(q*1.6+1)+tek*.04+d('tangan0')],[b1,s1,s1-h*.022*sin(q*1.6+2)-tek*.04+d('tangan1')]];p.lengan=l
   p.condong+=.010*l.hentak;p.bahu0+=3.2*l.hentak;p.bahu1+=3.2*l.hentak;p.rambut+=.16*l.hentak;p.kain+=.25*l.hentak
  }
  p.wajah=e.kini;p.wajahLama=e.lama;p.campur=e.campur
  // Ekspresi baru selalu dibuka dengan kedipan singkat, seperti di anime.
  const tutup=['b8','e1','b6','e7','f2','f7'].includes(e.kini)
  p.kedip=tutup?0:max(kedip(q,biji),e.lama?exp(-(((e.sejak-.03)/.045)**2)):0)
  if(m){const s=MULUT[mulut];p.mulut=s[m.kini];p.mulutLama=m.lama?s[m.lama]:null;p.campurMulut=m.campur}
  return p
 }}
}

// Latar dengan versi buram untuk bidikan dekat.
const simpan=new Map()
export async function gambar(p){if(!simpan.has(p))simpan.set(p,await loadImage(berkas(p)));return simpan.get(p)}
export async function latar(p,buram=0){
 const k=p+'|'+buram;if(simpan.has(k))return simpan.get(k)
 const im=typeof p==='string'?await gambar(p):p,c=createCanvas(im.width,im.height),g=c.getContext('2d')
 if(buram)g.filter=`blur(${buram}px)`
 g.drawImage(im,buram?-buram*2:0,buram?-buram*2:0,im.width+(buram?buram*4:0),im.height+(buram?buram*4:0));simpan.set(k,c);return c
}
// Kamera: pusat (x,y) dalam satuan layar 1920x1080 dan perbesaran z.
export const kamera=(c,x,y,z,putar=0)=>{c.translate(W/2,H/2);if(putar)c.rotate(putar);c.scale(z,z);c.translate(-x,-y)}

export function bayangan(c,x,y,rx,ry,kuat=.35){c.save();c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(28,22,30,${kuat})`);g.addColorStop(.55,`rgba(28,22,30,${kuat*.62})`);g.addColorStop(1,'rgba(28,22,30,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()}
// Cahaya dari satu sisi: menerangi sisi itu, meredupkan sisi lain dan bagian bawah.
export const cahaya=({kiri=1.06,kanan=.94,atas=1.03,bawah=.92}={})=>(d,w,h)=>{
 for(let y=0;y<h;y++){const v=atas+(bawah-atas)*y/h;for(let x=0,i=y*w*4;x<w;x++,i+=4){if(!d[i+3])continue;const f=v*(kiri+(kanan-kiri)*x/w);d[i]*=f;d[i+1]*=f*(.995);d[i+2]*=f*.985}}
}
export function vinyet(c,kuat=.30){const g=c.createRadialGradient(W/2,H*.47,H*.45,W/2,H*.5,H*1.08);g.addColorStop(0,'rgba(12,8,18,0)');g.addColorStop(1,`rgba(12,8,18,${kuat})`);c.fillStyle=g;c.fillRect(0,0,W,H)}

// Tulisan di layar
export function subtitle(c,ucapan,t){
 const u=ucapan.findLast(u=>t>=u.a-.02&&t<(u.sampai??u.b+.25));if(!u)return
 c.save();c.font='600 50px Bahnschrift, Arial';c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round'
 const kata=u.teks.split(' '),baris=[''];for(const k of kata){const s=baris.at(-1)?baris.at(-1)+' '+k:k;if(c.measureText(s).width>1180)baris.push(k);else baris[baris.length-1]=s}
 const a=sat((t-u.a+.02)/.08);c.globalAlpha=a
 baris.forEach((b,i)=>{const y=H-70-(baris.length-1-i)*62;c.lineWidth=13;c.strokeStyle='rgba(14,12,20,.92)';c.strokeText(b,W/2,y);c.fillStyle=u.siapa==='Sutradara'?'#ffe27a':'#ffffff';c.fillText(b,W/2,y)})
 c.restore()
}
const memantul=t=>t<=0?0:1-exp(-9*t)*cos(15*t)
export function kartuNama(c,{nama,peran,a,b,x,y,ikon,besar=1},t){
 if(t<a||t>b+.25)return
 const m=memantul(t-a),k=t>b?1-mulus(b,b+.22,t):1,s=max(.001,m*k)
 c.save();c.translate(x,y);c.rotate(-.035+.05*(1-min(1,m)));c.scale(s*besar,s*besar)
 c.font='700 78px "Arial Rounded MT Bold", Bahnschrift';const l1=c.measureText(nama).width;c.font='600 38px Bahnschrift, Arial';const l2=c.measureText(peran).width,l=max(l1,l2)+96+(ikon?96:0)
 const kotak=(X,Y,w,h,r)=>{c.beginPath();c.roundRect(X,Y,w,h,r)}
 kotak(8,12,l,170,30);c.fillStyle='rgba(12,14,34,.55)';c.fill()
 kotak(0,0,l,170,30);c.fillStyle='#16244f';c.fill();c.lineWidth=7;c.strokeStyle='#ffc52e';c.stroke()
 kotak(0,112,l,58,[0,0,30,30]);c.fillStyle='#ffc52e';c.fill()
 const tx=48+(ikon?96:0);c.textBaseline='alphabetic';c.font='700 78px "Arial Rounded MT Bold", Bahnschrift';c.fillStyle='#fff';c.fillText(nama,tx,86);c.font='600 38px Bahnschrift, Arial';c.fillStyle='#16244f';c.fillText(peran,tx,154)
 if(ikon){c.save();c.translate(78,58);ikon(c,t-a);c.restore()}
 c.restore()
}
export const ikon={
 cctv(c,t){c.rotate(.16*sin(t*2.6));c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#0b1430';c.fillStyle='#eef3fb';c.beginPath();c.roundRect(-40,-20,66,36,9);c.fill();c.stroke();c.fillStyle='#8fa7cf';c.beginPath();c.roundRect(20,-16,18,28,5);c.fill();c.stroke();c.fillStyle='#0b1430';c.beginPath();c.arc(30,-2,6,0,7);c.fill();c.fillStyle=t%1<.5?'#ff3b3b':'#7a1f1f';c.beginPath();c.arc(-26,-2,6,0,7);c.fill();c.beginPath();c.moveTo(-8,18);c.lineTo(-8,34);c.stroke()},
 paket(c,t){c.rotate(-.06+.05*sin(t*3));c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#0b1430';c.fillStyle='#c98d4f';c.beginPath();c.roundRect(-36,-26,72,54,6);c.fill();c.stroke();c.fillStyle='#f3dfb4';c.fillRect(-8,-26,16,54);c.strokeRect(-8,-26,16,54)}
}
let LOGO=null
export async function siapkanLogo(){LOGO=await loadImage(berkas('bahan/logo-2d.png'))}
export function logo(c,t,{besar=164,x=W-34,y=24}={}){if(!LOGO)return;c.save();c.globalAlpha=.96;c.translate(x-besar/2,y+besar*.46);c.rotate(.012*sin(t*1.4));const s=1+.012*sin(t*2.1);c.scale(s,s);c.imageSmoothingQuality='high';c.drawImage(LOGO,-besar/2,-besar*.46,besar,besar);c.restore()}
// Bingkai kamera perekam dengan lampu REC
export function bingkaiRekam(c,t,mulai=0,kuat=1){
 c.save();c.globalAlpha=kuat;c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=5;const p=70,l=86
 for(const [x,y,a,b] of [[p,p,1,1],[W-p,p,-1,1],[p,H-p,1,-1],[W-p,H-p,-1,-1]]){c.beginPath();c.moveTo(x+l*a,y);c.lineTo(x,y);c.lineTo(x,y+l*b);c.stroke()}
 if(t%1.1<.72){c.fillStyle='#ff3434';c.beginPath();c.arc(p+52,p+54,15,0,7);c.fill()}
 c.fillStyle='#fff';c.font='600 40px Bahnschrift';c.fillText('REC',p+82,p+68)
 const d=max(0,t-mulai),j=n=>String(floor(n)).padStart(2,'0');c.font='500 34px Consolas';c.fillText('00:'+j(d/60)+':'+j(d%60)+':'+j(d%1*24),p+36,H-p-34);c.restore()
}
