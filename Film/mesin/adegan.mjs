// Alat untuk film yang disutradarai bidikan demi bidikan. Semua gerak dihitung langsung dari waktu,
// jadi potongan film bisa digambar oleh beberapa pekerja sekaligus dan hasilnya tetap sama.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createCanvas,loadImage} from './rig/mesh.mjs'
import {muatBoneka,gambarBoneka,duduk} from './rig/boneka.mjs'
import {waktuTaksiran,kedip,kelopak} from './akting.mjs'
import {pasangLogo} from './tulisan.mjs'
const {min,max,sin,cos,PI,exp,abs,floor,round,sqrt,hypot}=Math
export const W=1920,H=1080
export const sat=x=>min(1,max(0,x)),mulus=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)},lerp=(a,b,t)=>a+(b-a)*t
const FILM=new URL('../',import.meta.url)
export const berkas=p=>fileURLToPath(new URL(p,FILM))
export {createCanvas,loadImage,duduk,muatBoneka}

// Jalur gerak: daftar [detik, nilai]. Setiap perubahan mulai pelan, bertenaga di tengah, lalu berhenti pelan tanpa memantul.
const langkahPegas=(t,f,z)=>{if(t<=0)return 0;z=min(.995,max(.94,z));const w=2*PI*f,d=w*sqrt(max(1e-4,1-z*z));return 1-exp(-z*w*t)*(cos(d*t)+z*w/d*sin(d*t))}
export function jalur(kunci,{f=1.45,z=.98}={}){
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
 lelah:{M:'b7',S:'b2',A:'b2',O:'b4',E:'b2'}, // bicara pelan tanpa senyum (scene 5)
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
// bibir = [[detik, bentuk]] dari mesin/bahan-suara/bibir.py: sudah dicocokkan huruf demi huruf dengan rekaman. kata = [[teks, mulai, selesai]] dalam waktu film.
function dariBibir(u){
 const e=u.amplop||[],keras=(a,b)=>{let m=0;for(let i=max(0,floor((a-u.a)*100));i<min(e.length,(b-u.a)*100);i++)m=max(m,e[i]);return m}
 // Tekanan kalimat: hanya kata yang paling terasa, berjarak minimal 0,75 detik, supaya kepala tidak mengangguk di tiap kata.
 const pilih=[],calon=u.kata.map(([w,a,b])=>({t:a+.05,n:keras(a,b)*(.5+min(.6,b-a))})).sort((x,y)=>y.n-x.n)
 for(const c of calon)if(pilih.every(t=>abs(t-c.t)>.75))pilih.push(c.t)
 const n=e.length,rata=e.map((_,i)=>{let s=0,k=0;for(let j=max(0,i-3);j<=min(n-1,i+3);j++){const w=4-abs(j-i);s+=e[j]*w;k+=w}return s/k}),atas=[...rata].sort((x,y)=>y-x)[floor(n*.06)]||1
 return {...u,b:u.b,keras:t=>{const x=(t-u.a)*100,i=max(0,min(n-2,floor(x)));return sat((rata[i]+(rata[i+1]-rata[i])*sat(x-i))/atas)},mulut:[...u.bibir.map(([t,b])=>[u.a+t,b]),[u.b,'M']],tekan:pilih.sort((a,b)=>a-b)}
}
export function siapkanUcapan(daftar){
 return daftar.map(u=>{
  if(u.bibir)return dariBibir(u)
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
 let k=0;for(const s of u.tekan)k+=.62*exp(-(((t-s-.05)/.17)**2));k=1-exp(-k)
 // Seperti anime: bentuk mulut berganti langsung. Dari tertutup ke terbuka atau sebaliknya lewat satu bentuk kecil, dua bingkai.
 const kini=u.mulut[i][1],lalu=i?u.mulut[i-1][1]:'M',antara=!u.bibir&&t-u.mulut[i][0]<.032&&(kini==='M')!==(lalu==='M')&&kini!=='S'&&lalu!=='S'
 return {kini:antara?'S':kini,lama:null,campur:1,tekan:k,u}
}

// Pemain: menggabungkan jalur gerak dengan napas, kedipan, anggukan kecil saat bicara dan rambut yang menyusul.
// lengan = [[detik, pose, {masuk0, masuk1, lama}]]. Pose sebaiknya berganti tepat di potongan gambar. masuk = sudut awal lengan bawah (radian)
// yang lalu naik pelan ke tempatnya, jadi gerakan terasa datang, bukan muncul tiba-tiba. pudar = lama pudaran bila pose berganti di tengah bidikan.
// ayun = {siku0,siku1}: jalur atau fungsi sudut lengan bawah. Lengan berputar kaku di engselnya.
const haluskan=u=>{u=sat(u);return u*u*u*(u*(u*6-15)+10)}
function lenganPada(kunci,t){
 let i=0;while(i+1<kunci.length&&kunci[i+1][0]<=t)i++
 const [s,n,o={}]=kunci[i],u=t-s,r={kini:n,lama:null,campur:1,masuk:[0,0]}
 if(i&&o.pudar&&u<o.pudar&&kunci[i-1][1]!==n){r.lama=kunci[i-1][1];r.campur=haluskan(u/o.pudar)}
 const e=1-haluskan((u/(o.lama||.55))*.5+.5)
 r.masuk=[(o.masuk0||0)*2*e,(o.masuk1||0)*2*e];return r
}
// Lambaian halus: mulai dan berhenti pelan. n = banyak ayunan bolak-balik.
export const lambai=(a,b,n,kuat)=>t=>{const u=(t-a)/(b-a);if(u<=0||u>=1)return 0;const j=mulus(0,.28,u)*(1-mulus(.62,1,u));return kuat*j*sin(2*PI*n*u)}
export const gabung=(...f)=>t=>f.reduce((n,g)=>n+g(t),0)
// Tekanan suara untuk anggukan kepala: naik turun lembut, juga di awal dan akhir kalimat.
function tekanan(ucapan,siapa,t){let k=0;for(const u of ucapan)if(u.siapa===siapa&&t>u.a-.6&&t<u.b+.7)for(const s of u.tekan)k+=.62*exp(-(((t-s-.05)/.17)**2));return 1-exp(-k)}
// ---------- Akting tenang (dipakai mulai adegan 2) ----------
// Badan diam saat tidak ada alasan bergerak. Setiap gerak punya awal dan akhir yang halus, tanpa ayunan terus-menerus:
// mata melirik lebih dulu, lalu kepala menoleh sambil sedikit menunduk dan berkedip, badan ikut belakangan, rambut menyusul lalu berhenti.
// potong = detik potongan gambar. Pose, wajah, dan sikap yang ditulis dekat potongan (0,24 detik) digeser tepat ke potongan, supaya tidak ada yang melompat di tengah bidikan.
const langkahLembut=(t,d)=>haluskan(t/d), tabelRambut=new Map()
// Jarak rambut dari kepala saat kepala bergerak satu langkah selama d detik: tertinggal, lewat sedikit, lalu diam. Dihitung sekali per lama gerak.
function ikutRambut(t,d){
 const k=d.toFixed(2);let T=tabelRambut.get(k)
 if(!T){const w=2*PI*1.55,z=.36,h=1/480;T=[];let y=0,v=0;for(let i=0;i<(d+3)*480;i++){const x=langkahLembut(i*h,d);v+=(w*w*(x-y)-2*z*w*v)*h;y+=v*h;if(i%4===0)T.push(y-x)}tabelRambut.set(k,T)}
 const u=t*120;if(u<=0||u>=T.length-1)return 0;const i=u|0;return T[i]+(T[i+1]-T[i])*(u-i)
}
const kePotong=(t,potong)=>{let b=null;for(const p of potong)if(abs(p-t)<.24&&(b===null||abs(p-t)<abs(b-t)))b=p;return b}
// Daftar perubahan [mulai, selisih, lama]. Di potongan gambar 85% sikap baru langsung ada, sisanya mendarat pelan.
function perubahan(kunci,potong){
 const r=[];for(let i=1;i<kunci.length;i++){const [t,v,o={}]=kunci[i],s=v-kunci[i-1][1];if(!s)continue;const p=kePotong(t,potong),d=o.lama||min(1.5,1.2/(o.f||1.45)+.10+.12*min(1.5,abs(s)))
  if(p!==null)r.push([p,s*.85,0],[p,s*.15,1.1]);else r.push([t,s,d])}
 return {awal:kunci[0][1],ubah:r}
}
const nilaiPada=(J,t,geser=0)=>{let v=J.awal;for(const [s,x,d] of J.ubah)v+=d?x*langkahLembut(t-s-geser,d):t>=s?x:0;return v}
function pemainTenang(o,{ucapan=[],siapa,biji=0,wajah=[[0,'b1']],gerak={},dasar={},hidup=1,mulut='biasa',lengan=null,ayun={},potong=[],rambutPanjang=1}){
 const W=wajah.map(([t,n])=>[kePotong(t,potong)??t,n]),L=lengan?.map(([t,...x])=>[kePotong(t,potong)??t,...x]),w=ganti(W),J={},fungsi={}
 for(const [n,k] of Object.entries(gerak))typeof k==='function'?fungsi[n]=k:J[n]=perubahan(k,potong)
 const ay=Object.fromEntries(Object.entries(ayun).map(([n,k])=>[n,typeof k==='function'?k:jalur(k,{f:1.1})])),perlu=new Set(['b1','b2','b3','b4','b5','b6',...wajah.map(x=>x[1])]);if(mulut!=='biasa')Object.values(MULUT[mulut]).forEach(x=>perlu.add(x))
 const diPotong=t=>potong.some(p=>abs(p-t)<.001),toleh=(J.toleh?.ubah||[]).filter(([,s,d])=>d&&abs(s)>=.4)
 // Kedipan: saat wajah berganti di tengah bidikan, dan di tengah tolehan besar. Selain itu kedipan alami.
 const kedipan=[...W.slice(1).filter((x,i)=>x[1]!==W[i][1]&&!diPotong(x[0])).map(x=>x[0]),...toleh.map(([t,,d])=>t+d*.42)].sort((a,b)=>a-b).reduce((n,k)=>n.length&&k-n.at(-1)<1?n:[...n,k],[])
 return {perlu:[...perlu],siap:()=>Promise.all([...[...perlu].map(x=>o.kepala(x)),...(L?[...new Set(L.map(x=>x[1]))].map(x=>o.pose(x)):[])]),pose(t){
  const m=mulutPada(ucapan,siapa,t),q=t+biji*2.31,e=w(t),p={...dasar},napas=sin(q*2*PI*.23)
  for(const n in J)p[n]=nilaiPada(J[n],t);for(const n in fungsi)p[n]=fungsi[n](t)
  let tek=0;for(const u of ucapan)if(u.siapa===siapa&&t>u.a-1&&t<u.b+1)for(const s of u.tekan){const x=t-s-.04;tek+=.8*exp(-((x/(x<0?.15:.30))**2))}tek=1-exp(-tek)
  p.napas=(p.napas||0)+napas*1.15;p.condong=(p.condong||0)*.85+tek*.007;p.tunduk=(p.tunduk||0)+tek*.15+.018*napas;p.miring=(p.miring||0)*.9+hidup*.004*sin(q*.47)
  p.toleh=(p.toleh||0)+hidup*.02*sin(q*.31+1)
  // Tolehan: kepala turun sedikit di tengah jalan, mata mendahului, badan ikut belakangan.
  let lirik=0;for(const [s,x,d] of J.toleh?.ubah||[]){if(!d)continue;const u=(t-s)/d;if(u>0&&u<1)p.tunduk+=min(.22,abs(x)*.22)*sin(PI*haluskan(u))**2;lirik+=x*(langkahLembut(t-s+.16,.20)-langkahLembut(t-s-.04,d));p.condong+=.024*x*langkahLembut(t-s-.16,d*1.25);p.miring+=.028*x*langkahLembut(t-s-.03,d*1.1)}
  p.lirik=max(-1,min(1,lirik*1.15+(p.lirik||0)))
  // Rambut punya berat sendiri: tertinggal, lewat sedikit, lalu diam.
  let rb=0;for(const [n,k] of [['toleh',.55],['miring',4.5],['condong',3.5],['tunduk',.12]])for(const [s,x,d] of J[n]?.ubah||[])if(d)rb+=k*x*ikutRambut(t-s,d)
  p.rambut=(p.rambut||0)+rambutPanjang*.62*Math.tanh(rb/.62)
  if(L){const l=lenganPada(L,t),d=n=>ay[n]?ay[n](t):0;l.putar=[l.masuk[0]+d('siku0')+tek*.010,l.masuk[1]+d('siku1')-tek*.010];p.lengan=l}
  p.wajah=e.kini;p.wajahLama=diPotong(t-e.sejak)?null:e.lama;p.campur=p.wajahLama?e.campur:1
  const tutup=['b8','e1','b6','e7','f2','f7'].includes(e.kini)
  p.kedip=tutup?0:max(kedip(q,biji,kedipan.map(k=>k+biji*2.31)),...kedipan.map(k=>kelopak(t-k)))
  if(tutup)p.lirik=0
  if(m){
   p.mulut=MULUT[mulut==='lelah'?mulut:'biasa'][m.kini];p.mulutLama=null;p.campurMulut=1
   // Bukaan mulut: membesar pelan saat huruf mulai, mengikuti keras suara, lalu mengecil sebelum bibir rapat. Tokoh kalem (mulut:'datar') membuka lebih kecil.
   const u=m.u;if(u.bibir&&m.kini!=='M'){
    let i=0;while(i+1<u.mulut.length&&u.mulut[i+1][0]<=t)i++
    const L=u.keras(t+.02),[a,b]={A:[.46,.54],E:[.42,.38],S:[.55,.45],O:[.62,.38]}[m.kini],lalu=u.mulut[i-1]?.[1],habis=(u.mulut[i+1]?.[0]??u.b)-t,nanti=u.mulut[i+1]?.[1]
    let g=(a+b*L)*(mulut==='datar'?.70:mulut==='biasa'?1:.88);if(!lalu||lalu==='M')g*=.55+.45*mulus(-.01,.055,t-u.mulut[i][0]);else if(m.kini==='A')g*=.78+.22*mulus(0,.05,t-u.mulut[i][0]);if(!nanti||nanti==='M')g*=.55+.45*mulus(0,.055,habis)
    if(u.teriak)g=min(1.5,g*2.1) // kalimat yang diteriakkan: mulut terbuka lebih besar dari ukuran biasa
    p.buka=round(max(.32,g)*16)/16
   }
  }
  return p
 }}
}
export function pemain(o,pilihan){
 if(pilihan.tenang)return pemainTenang(o,pilihan)
 const {ucapan=[],siapa,biji=0,kedipan=null,wajah=[[0,'b1']],gerak={},tangan0,tangan1,dasar={},hidup=1,mulut='biasa',lengan=null,ayun={}}=pilihan
 const gantiWajah=wajah.slice(1).filter((x,i)=>x[1]!==wajah[i][1]).map(x=>x[0]).reduce((n,k)=>n.length&&k-n.at(-1)<.7?n:[...n,k],[]),w=ganti(wajah),g=Object.fromEntries(Object.entries(gerak).map(([n,k])=>[n,typeof k==='function'?k:jalur(k)])),t0=tangan0&&jalur(tangan0,{f:1.9,z:.74}),t1=tangan1&&jalur(tangan1,{f:1.8,z:.76})
 const nilai=(n,t)=>g[n]?g[n](t):dasar[n]||0,ay=Object.fromEntries(Object.entries(ayun).map(([n,k])=>[n,typeof k==='function'?k:jalur(k,{f:1.8})])),perlu=new Set(['b1','b2','b3','b4','b5','b6',...wajah.map(x=>x[1])])
 if(mulut!=='biasa')Object.values(MULUT[mulut]).forEach(x=>perlu.add(x))
 return {perlu:[...perlu],siap:()=>Promise.all([...[...perlu].map(x=>o.kepala(x)),...(lengan?[...new Set(lengan.map(x=>x[1]))].map(x=>o.pose(x)):[])]),pose(t){
  const m=mulutPada(ucapan,siapa,t),q=t+biji*2.31,e=w(t),napas=sin(q*2*PI*.27),p={...dasar}
  for(const n in g)p[n]=g[n](t)
  const tek=tekanan(ucapan,siapa,t),ayun=hidup*(.009*sin(q*.83)+.005*sin(q*1.37+1))
  p.napas=(p.napas||0)+napas;p.bahu0=(p.bahu0||0)+napas*2.4+tek*2.6;p.bahu1=(p.bahu1||0)+napas*2.2+tek*2.2
  p.condong=(p.condong||0)+ayun*.5+tek*.006;p.miring=(p.miring||0)+ayun*1.2+hidup*.007*sin(q*1.1+2)
  p.tunduk=(p.tunduk||0)+tek*.20+hidup*.05*sin(q*.77);p.toleh=(p.toleh||0)+hidup*.07*sin(q*.61+1)
  // Rambut dan kain tertinggal sedikit dari gerak kepala dan badan.
  const dulu=t-.11,beda=n=>nilai(n,t)-nilai(n,dulu)
  p.rambut=(p.rambut||0)-beda('miring')*4-beda('toleh')*.55-beda('condong')*3-(p.hadapKepala!==undefined?beda('hadapKepala')*.35:0)+.05*sin(q*1.2)*hidup
  p.kain=(p.kain||0)-beda('condong')*2+.05*sin(q*.9)*hidup
  if(t0){p.tangan0={...dasar.tangan0,...t0(t)};p.tangan0.y+=napas*.004-tek*.010}
  if(t1){p.tangan1={...dasar.tangan1,...t1(t)};p.tangan1.y+=napas*.004-tek*.008}
  if(lengan){
   const l=lenganPada(lengan,t),d=n=>ay[n]?ay[n](t):0
   l.putar=[l.masuk[0]+d('siku0')+hidup*.008*sin(q*1.05),l.masuk[1]+d('siku1')-hidup*.008*sin(q*1.05+.8)];p.lengan=l
  }
  p.wajah=e.kini;p.wajahLama=e.lama;p.campur=e.campur
  // Ekspresi baru dibuka dengan satu kedipan, seperti di anime: menutup sebelum wajahnya berganti, membuka pelan sesudahnya.
  // Gerak mulut (bisik, kunyah) jangan ditulis sebagai ekspresi, karena tiap pergantian akan ikut berkedip. Pakai p.mulut.
  // kedipan = daftar detik kedipan sendiri untuk adegan ramai, supaya tidak ada yang berkedip bersamaan.
  const tutup=['b8','e1','b6','e7','f2','f7'].includes(e.kini)
  p.kedip=tutup?0:kedipan?max(0,...kedipan.map(k=>kelopak(t-k))):max(kedip(q,biji,gantiWajah.map(k=>k+biji*2.31)),...gantiWajah.map(k=>kelopak(t-k)))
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
export const cahaya=({kiri=1.06,kanan=.94,atas=1.03,bawah=.92}={})=>(d,w,h,x0=0,y0=0,K=[x0,y0,w,h])=>{
 // K = kotak tetap milik tokoh di layar, supaya terang tubuhnya tidak berubah saat tangan bergerak atau kamera mendekat.
 const fx=Float32Array.from({length:w},(_,x)=>kiri+(kanan-kiri)*sat((x+x0-K[0])/K[2]))
 for(let y=0;y<h;y++){const v=atas+(bawah-atas)*sat((y+y0-K[1])/K[3]);for(let x=0,i=y*w*4;x<w;x++,i+=4){if(!d[i+3])continue;const f=v*fx[x];d[i]*=f;d[i+1]*=f*(.995);d[i+2]*=f*.985}}
}
export function vinyet(c,kuat=.30){const g=c.createRadialGradient(W/2,H*.47,H*.45,W/2,H*.5,H*1.08);g.addColorStop(0,'rgba(12,8,18,0)');g.addColorStop(1,`rgba(12,8,18,${kuat})`);c.fillStyle=g;c.fillRect(0,0,W,H)}

// Subtitle, kartu nama dan logo ada di tulisan.mjs, karena dipakai juga oleh editor.
export {subtitle,kartuNama,ikon,logo} from './tulisan.mjs'
export async function siapkanLogo(){pasangLogo(await loadImage(berkas('bahan/logo-2d.png')))}
// Bingkai kamera perekam dengan lampu REC. Sudut kanan atas sengaja kosong karena itu tempat logo.
export function bingkaiRekam(c,t,mulai=0,kuat=1){
 c.save();c.globalAlpha=kuat;c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=5;const p=70,l=86
 for(const [x,y,a,b] of [[p,p,1,1],[p,H-p,1,-1],[W-p,H-p,-1,-1]]){c.beginPath();c.moveTo(x+l*a,y);c.lineTo(x,y);c.lineTo(x,y+l*b);c.stroke()}
 if(t%1.1<.72){c.fillStyle='#ff3434';c.beginPath();c.arc(p+52,p+54,15,0,7);c.fill()}
 c.fillStyle='#fff';c.font='600 40px Bahnschrift';c.fillText('REC',p+82,p+68)
 const d=max(0,t-mulai),j=n=>String(floor(n)).padStart(2,'0');c.font='500 34px Consolas';c.fillText('00:'+j(d/60)+':'+j(d%60)+':'+j(d%1*24),p+36,H-p-34);c.restore()
}
