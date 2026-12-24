// Pembuka dan penutup tetap Baget Animation. Dipakai sama di setiap film, tanpa layar hitam.
// Pembuka (5 detik) = atap rumah sore hari seperti video pembuka lama milik pemilik film: bapak bersarung melambai, kucing bilang "Subscribe!". Penutup (12 detik) = adegan Gang Holiwud
// (Vespa Joni dan Samsul lewat, Bu Yati dan Alin berjalan pergi) lalu logo, dan selesai tepat saat lingkarannya menutup.
//   node Film/pembuka-penutup/pembuka-penutup.mjs gambar pembuka folder 0.5 2.5      gambar ukuran penuh di detik itu
//   node Film/pembuka-penutup/pembuka-penutup.mjs lembar penutup papan.jpg [detik]   papan gambar kecil
//   node Film/pembuka-penutup/pembuka-penutup.mjs video pembuka keluar.mp4 [--film folder]   video 1080p tanpa suara
// --gabung = setelan video yang sama dengan film gabungan, dipakai oleh editor/lengkap.mjs supaya bisa disambung tanpa dikompres ulang.
// --film folder = gambar film (0001.jpg, 0002.jpg, ...) di baliknya. Pembuka memakai 0001.jpg saja (gambar pertama film, muncul lembut di setengah
// detik terakhir; filmnya baru berjalan sesudah pembuka habis). Penutup memakai detik terakhir film mulai 0001.jpg.
// Semua waktu ada di A (pembuka) dan Z (penutup); suara.py membacanya dari sini, jadi bunyi selalu jatuh di geraknya.
// Gambar di bahan/gerak: pembuka-atap/0001.jpg sampai 0300.jpg (60 per detik; dibuat dengan gambar-atap/), penutup-gang-jalan/0001.jpg dan seterusnya (60 per detik;
// latarnya satu gambar diam, hanya orangnya yang bergerak), penutup-gang-jalan-kosong.jpg, penutup-vespa.png dan penutup-vespa-velg.png (satu gambar tajam).
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import '../../scripts/local-env.mjs'
import {binary} from '../../scripts/common.mjs'
import {createCanvas,loadImage} from '../mesin/rig/mesh.mjs'
import {tulisan} from './tulisan.mjs'
import {BENTUK,HURUF,NAVY,tanganKiri,tanganKanan} from '../mesin/logo.mjs'
const {PI,sin,cos,exp,min,max,floor,round,abs,hypot,atan2}=Math
export const W=1920,H=1080,FPS=60
const GARIS='#101a3a',KUNING='#ffc52e',BAYANG='#ef9d1c',BIRU='#3f9cf0'

// ---------- Waktu ----------
// Pembuka memakai musik "TOON Opening" milik pemilik film mulai detik 0, seperti di video pembuka lamanya. Pukulan musiknya di 0,47 (gumpalan putih dan
// "Subscribe!" keluar, kucing mulai bicara), 0,88 (huruf besar, suku kata "skraib") dan 3,77 (pukulan akhir, "Terima Kasih!" lengkap); film muncul lembut 4,5 sampai 5,0.
// bicara = detik rekaman kucing dimulai, cepat = rekamannya dipercepat sekian kali. Gerak bibirnya sudah dipaskan ke suara itu di gambar pembuka-atap, jadi
// kalau bicara atau cepat diubah, gambarnya harus dibuat lagi (Film/pembuka-penutup/gambar-atap).
export const A={bicara:.30,cepat:1.232,puncak:3.77,buka:4.50,habis:5.00}
const TULISAN=false // pemilik film tidak mau tulisan apa pun di pembuka; true = tulisan "Subscribe!" dan "Terima Kasih!" muncul lagi
// Adegan gang mulai 0,25; Vespa masuk dari kanan 0,75 dan selalu bergeser 12 titik penuh tiap bingkai (tidak pernah setengah titik, jadi tetap tajam);
// gang meredup 6,2; tiga ketukan 6,75 7,0 7,25; puncak logo 8,0; tokoh bersembunyi 9,84; lingkarannya habis menutup di 11,93 dan klipnya selesai di 12,0.
export const Z={sapu:0,gang:.25,vespa:.75,laju:12,redup:6.20,garis:6.45,tok:[6.75,7.00,7.25],puncak:8.00,lambai:8.42,ombak:8.55,kilau:8.95,kedip:[9.30],sembunyi:9.84,tutup:10.12,intip:10.76,kedipIntip:11.24,habisTutup:11.93,habis:12.00}
const GERAK=fileURLToPath(new URL('../bahan/gerak/',import.meta.url))

// ---------- Alat ----------
const sat=x=>min(1,max(0,x)),u01=(a,b,t)=>sat((t-a)/(b-a)),halus=(a,b,t)=>{const u=u01(a,b,t);return u*u*(3-2*u)},lerp=(a,b,u)=>a+(b-a)*u
const keluar=(a,b,t,n=3)=>1-(1-u01(a,b,t))**n,masuk=(a,b,t,n=2)=>u01(a,b,t)**n,dua=(a,b,t)=>{const u=u01(a,b,t);return u<.5?4*u*u*u:1-(-2*u+2)**3/2}
const pantul=(t,f=2.6,d=7.5)=>t<=0?0:1-exp(-d*t)*cos(2*PI*f*t) // muncul melewati ukurannya sedikit, lalu diam
const denyut=(t,d=8,f=0)=>t<0?0:exp(-d*t)*(f?cos(2*PI*f*t):1)
const acak=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-floor(x)}
const kanvas=()=>{const k=createCanvas(W,H),c=k.getContext('2d');c.imageSmoothingQuality='high';return [k,c]}
const bulat=(c,x,y,r)=>{c.beginPath();c.arc(x,y,max(0,r),0,7)}

// ---------- Bagian logo. Semua memakai koordinat logo asli (tengahnya di 483,455) ----------
const isi=(c,warna,f,garis=9)=>{c.beginPath();f(c);if(garis){c.lineWidth=garis;c.strokeStyle=GARIS;c.lineJoin=c.lineCap='round';c.stroke()}c.fillStyle=warna;c.fill()}
const poros=(c,x,y,sx,sy=sx,r=0)=>{c.translate(x,y);if(r)c.rotate(r);c.scale(max(.0001,sx),max(.0001,sy));c.translate(-x,-y)}
function awan(c){
 isi(c,'#2b4fae',BENTUK.awan,18);c.save();c.beginPath();BENTUK.awan(c);c.clip()
 for(const [w,...e] of [['#4a92e6',560,320,130,120,.2],['#223f92',170,620,130,130,0],['#223f92',560,790,170,90,0],['#3b78d2',760,480,110,120,0]]){c.fillStyle=w;c.beginPath();c.ellipse(...e,0,7);c.fill()}
 c.restore()
}
// Tokoh kuning. kiri/kanan = putaran tangan, kedip 0..1, lihat = [x,y] geseran bola mata, jambul = goyangan, buka = lebar mulut
function tokoh(c,{kiri=0,kanan=0,kedip=0,lihat=[0,0],jambul=0,buka=1,bawah=640}={}){
 c.save();c.translate(480,196);c.rotate(jambul);c.translate(-480,-196);isi(c,KUNING,c=>c.ellipse(468,136,56,25,-.60,0,7),12);isi(c,KUNING,c=>c.ellipse(514,176,52,25,-.16,0,7),12);c.restore()
 const badan=c=>BENTUK.badan(c,{kiri,kanan,bawah});isi(c,KUNING,badan,14);c.save();c.beginPath();badan(c);c.clip();c.fillStyle=BAYANG
 c.beginPath();c.moveTo(560,180);c.bezierCurveTo(560,300,520,390,430,420);c.bezierCurveTo(360,440,260,430,190,400);c.lineTo(190,bawah+20);c.lineTo(560,bawah+20);c.closePath();c.globalAlpha=.55;c.fill()
 const [bx,by]=tanganKanan(660,408,kanan),[kx,ky]=tanganKiri(170,430,kiri);c.beginPath();c.ellipse(bx,by,70,24,kanan,0,7);c.fill();c.beginPath();c.ellipse(kx,ky,60,46,.5+kiri,0,7);c.fill();c.globalAlpha=1
 c.fillStyle='rgba(255,255,255,.55)';const [px,py]=tanganKiri(150,342,kiri),[qx,qy]=tanganKanan(664,326,kanan)
 c.beginPath();c.ellipse(345,226,16,44,.62,0,7);c.fill();c.beginPath();c.ellipse(px,py,8,20,.4+kiri,0,7);c.fill();c.beginPath();c.ellipse(qx,qy,18,7,-.1+kanan,0,7);c.fill();c.restore()
 for(const [x,y,r] of [[390,246,38],[482,288,34]]){
  // Berkedip: matanya gepeng menjadi garis lengkung, bukan ditutup lingkaran
  if(kedip>.8){c.beginPath();c.moveTo(x-r*.95,y+r*.30);c.quadraticCurveTo(x,y-r*.42,x+r*.95,y+r*.30);c.lineWidth=12;c.lineCap='round';c.strokeStyle=GARIS;c.stroke();continue}
  const ry=r*(1-.92*kedip),yy=y+r*.12*kedip,mata=c=>c.ellipse(x,yy,r*(1+.05*kedip),ry,0,0,7);isi(c,'#fff',mata,9);c.save();c.beginPath();mata(c);c.clip();const X=x+7+lihat[0]*r*.34,Y=yy+(11+lihat[1]*r*.34)*(1-kedip)
  c.fillStyle='#1f6fe8';bulat(c,X,Y,r*.52);c.fill();c.fillStyle='#0b1638';bulat(c,X,Y,r*.29);c.fill();c.fillStyle='#fff';bulat(c,X-6,Y-8,r*.15);c.fill()
  c.restore()
 }
 c.save();poros(c,400,300,1,buka);isi(c,'#4a0f1c',BENTUK.mulut,9);c.beginPath();BENTUK.mulut(c);c.clip();c.fillStyle='#f2545b';c.beginPath();c.ellipse(392,366,54,26,.32,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(354,284);c.lineTo(398,306);c.lineTo(388,326);c.quadraticCurveTo(366,320,352,302);c.fill();c.restore()
 isi(c,BIRU,BENTUK.selendang,10)
}
function papan(c){
 c.save();c.translate(0,12);isi(c,'#0c1433',BENTUK.papan,22);c.restore();isi(c,NAVY,BENTUK.papan,16);c.save();c.beginPath();BENTUK.papan(c);c.clip();c.strokeStyle='#3a62c4';c.lineWidth=12;c.beginPath();BENTUK.papan(c);c.stroke();c.restore()
}
// Huruf. lebar = lebar seluruh tulisan (jaraknya dihitung), atau jarak = jarak tetap antar huruf. Hasilnya letak tiap huruf.
export function susunHuruf(teks,{x,y,lebar,jarak,tinggi,tebal,tengah=false,spasi=.55}){
 const k=tinggi-tebal,hrf=[...teks];if(lebar)jarak=(lebar-tebal-hrf.reduce((s,h)=>s+HURUF[h][0]*k,0))/(hrf.length-1)
 let q=0,j=0;const L=[];let kata=0;for(const h of hrf){if(h===' '){q+=spasi*tinggi;kata++;j=0;continue}const l=HURUF[h][0]*k;L.push({h,q,l,kata,j:j++});q+=l+jarak}
 const total=q-jarak+tebal,x0=(tengah?x-total/2:x)+tebal/2;return {k,y,tinggi,tebal,total,huruf:L.map(o=>({...o,x:x0+o.q,X:x0+o.q+o.l/2,Y:y+tinggi/2}))}
}
function tulis(c,S,lapis,ubah=()=>({})){ // ubah(i,huruf) = {s,sx,sy,r,dx,dy,a} untuk tiap huruf; s 0 berarti belum ada
 const U=S.huruf.map((o,i)=>({s:1,r:0,dx:0,dy:0,a:1,...ubah(i,o)}))
 for(const [w,warna,dx,dy] of lapis)S.huruf.forEach((o,i)=>{
  const g=U[i];if(g.s<=.01||g.a<=0)return;c.save();c.globalAlpha*=g.a;c.translate(o.X+g.dx,o.Y+g.dy);c.rotate(g.r);c.scale(g.s*(g.sx??1),g.s*(g.sy??1));c.translate(-o.X+o.x+dx,-o.Y+S.y+S.tebal/2+dy);c.scale(S.k,S.k)
  c.beginPath();HURUF[o.h][1](c);c.lineWidth=w/S.k;c.lineCap='round';c.lineJoin='round';c.strokeStyle=warna;c.stroke();c.restore()
 })
}
const BAGET=susunHuruf('BAGET',{x:242,y:470,lebar:482,tinggi:110,tebal:31}),ANIM=susunHuruf('ANIMATION',{x:270,y:608,lebar:520,tinggi:70,tebal:18})
const LAPIS_BAGET=[[54,'#2f7fe6',0,0],[31,'#c77a12',0,7],[31,KUNING,0,0]],LAPIS_ANIM=[[36,'#2f7fe6',0,0],[18,'#c9b48c',0,4],[18,'#fff3d6',0,0]]
const BOLA=[[118,440,17,'#ffb52e'],[860,560,21,'#4aa3f2'],[236,262,15,'#4aa3f2'],[742,196,16,'#ffb52e']]

// Satu logo utuh. Tiap bagian menerima s = besar (0 = belum ada). o.tokoh.turun = tokoh turun ke balik papan.
function logo(c,t,o){
 const g=o.tokoh||{}
 if(o.awan>0){c.save();poros(c,480,540,o.awan,o.awan,(o.putarAwan||0));awan(c);c.restore()}
 if(o.ekor>0){c.save();c.translate(0,(g.turun||0)*.9);poros(c,600,318,o.ekor,o.ekor,(1-min(1.15,o.ekor))*-1.1+.03*sin(t*2.1));isi(c,BIRU,BENTUK.ekor,10);c.restore()}
 if((g.sy??1)>.02){c.save();const d=g.turun||0;if(d>0){c.beginPath();c.rect(-600,-900,2200,900+lerp(620,452,sat(d/70)));c.clip()}c.translate(0,d);poros(c,400,585,g.sx??1,g.sy??1,g.r||0);tokoh(c,g);c.restore()}
 if(o.papan>0){
  c.save();c.translate(0,o.tekan||0);poros(c,483,576,o.papan,o.papan,o.putarPapan||0);papan(c);tulis(c,BAGET,LAPIS_BAGET,o.baget);tulis(c,ANIM,LAPIS_ANIM,o.anim);c.restore()
 }
 BOLA.forEach(([x,y,r,w],i)=>{const s=o.bola?o.bola(i):1;if(s>.01)isi(c,w,c=>c.arc(x+3*sin(t*1.3+i*2),y+5*sin(t*1.7+i),r*s,0,7),8)})
}
// Logo diberi tepi putih seperti stiker, bayangan lembut, dan kilau yang menyapu. pos = {x,y,s,r}
// Kanvas bantuannya hanya sebesar logo (BL) dan bayangannya dikaburkan di ukuran seperempat, supaya tidak lambat.
const BL=1180,kecil=(w,h)=>{const k=createCanvas(w,h),c=k.getContext('2d');c.imageSmoothingQuality='high';return [k,c]}
const [LA,la]=kecil(BL,H),[LB,lb]=kecil(BL,H),[LC,lc]=kecil(BL,H),[LD,ld]=kecil(BL/4,H/4)
const bersih=(c,w=BL,h=H)=>{c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h)}
function pasangLogo(c,t,o,pos,{kilau=-1,tepi=13,bayang=.34}={}){
 const x0=round(pos.x-BL/2);bersih(la);la.save();la.translate(pos.x-x0,pos.y);la.rotate(pos.r||0);la.scale(pos.s,pos.s);la.translate(-483,-455);logo(la,t,o);la.restore()
 bersih(lb);lb.drawImage(LA,0,0);lb.globalCompositeOperation='source-in';lb.fillStyle='#fff';lb.fillRect(0,0,BL,H)
 // tepi putih: siluet dilebarkan dua kali setengah tebal (delapan arah, lalu delapan arah di antaranya)
 const r=tepi*pos.s/2;bersih(lc);for(let i=0;i<8;i++)lc.drawImage(LB,r*cos(i*PI/4),r*sin(i*PI/4));bersih(lb);for(let i=0;i<8;i++)lb.drawImage(LC,r*cos(i*PI/4+PI/8),r*sin(i*PI/4+PI/8));lb.drawImage(LA,0,0);lb.globalCompositeOperation='source-in';lb.fillRect(0,0,BL,H)
 bersih(ld,BL/4,H/4);ld.filter='blur(3.5px)';ld.drawImage(LB,0,0,BL/4,H/4);ld.filter='none';ld.globalCompositeOperation='source-in';ld.fillStyle='#0a1230';ld.fillRect(0,0,BL/4,H/4)
 c.save();c.globalAlpha=bayang;c.drawImage(LD,x0,24,BL,H);c.restore();c.drawImage(LB,x0,0)
 if(kilau>=0&&kilau<=1){const X=lerp(pos.x-900*pos.s,pos.x+900*pos.s,kilau);la.save();la.globalCompositeOperation='source-atop';la.translate(X-x0,pos.y);la.rotate(.42);const g=la.createLinearGradient(-120,0,120,0);for(const [p,a] of [[0,0],[.3,.12],[.42,.75],[.58,.75],[.7,.12],[1,0]])g.addColorStop(p,`rgba(255,255,255,${a})`);la.fillStyle=g;la.fillRect(-120,-1100,240,2200);la.restore()}
 c.drawImage(LA,x0,0)
}

// ---------- Latar ----------
function sinar(c,x,y,t,warna,n=16,r0=0){c.save();c.translate(x,y);c.rotate(t);c.fillStyle=warna;c.beginPath();for(let i=0;i<n;i++){const a=i*2*PI/n;c.moveTo(r0*cos(a),r0*sin(a));c.lineTo(1500*cos(a),1500*sin(a));c.lineTo(1500*cos(a+PI/n),1500*sin(a+PI/n));c.lineTo(r0*cos(a+PI/n),r0*sin(a+PI/n));c.closePath()}c.fill();c.restore()}
// Ledakan: cincin, garis kejut, dan serpihan warna yang terlempar dari tengah
function ledakan(c,t,x,y,warna,biji=0,n=34){
 if(t<0||t>1.7)return
 for(const [d,l,w] of [[0,34,warna[0]],[.08,16,warna[1]]]){const u=keluar(d,d+.62,t);if(t>d&&u<1){c.lineWidth=l*(1-u);c.strokeStyle=w;bulat(c,x,y,220+820*u);c.stroke()}}
 const u=keluar(0,.42,t);if(u<1){c.lineCap='round';c.lineWidth=15*(1-u);c.strokeStyle=warna[0];c.beginPath();for(let i=0;i<18;i++){const a=i*2*PI/18+.1;c.moveTo(x+lerp(380,760,u)*cos(a),y+lerp(330,680,u)*sin(a));c.lineTo(x+lerp(470,900,u)*cos(a),y+lerp(420,800,u)*sin(a))}c.stroke()}
 for(let i=0;i<n;i++){
  const a=2*PI*(i+acak(i+biji)*.8)/n,v=1500+1500*acak(i+biji+30),q=(1-exp(-2.6*t))/2.6,X=x+cos(a)*(260+v*q),Y=y+sin(a)*(200+v*.72*q)+520*t*t*.6,s=(1-halus(1.0,1.65,t))*(9+13*acak(i+biji+60))*min(1,t*14)
  c.save();c.translate(X,Y);c.rotate(a+t*(4+9*acak(i+biji+11))*(i%2?1:-1));c.fillStyle=warna[i%warna.length];if(i%3===0){bulat(c,0,0,s*.8);c.fill()}else if(i%3===1){c.beginPath();c.roundRect(-s,-s*.45,s*2,s*.9,s*.3);c.fill()}else{c.beginPath();for(let k=0;k<10;k++){const b=k*PI/5,r=k%2?s*.55:s*1.25;c[k?'lineTo':'moveTo'](r*sin(b),-r*cos(b))}c.closePath();c.fill()}c.restore()
 }
}
const kedipan=(t,a)=>{const d=t-a;return d<0||d>.24?0:d<.07?d/.07:d<.12?1:1-(d-.12)/.12}
const lambaian=(t,a,b)=>{const e=halus(a,a+.22,t)*(1-halus(b-.25,b,t));return e*(-.40+.26*sin((t-a)*2*PI*2.3))}
const layar=(c,film)=>{if(film)c.drawImage(film,0,0,W,H);else{c.fillStyle=BIRU;c.fillRect(0,0,W,H)}} // tanpa film tempatnya biru, tidak pernah hitam

// ---------- Pembuka: atap rumah sore hari, bapak bersarung melambai, kucing bilang "Subscribe!" ----------
export function pembuka(c,t,film,atap){
 c.drawImage(atap,0,0,W,H);if(TULISAN)tulisan(c,t)
 if(film&&t>A.buka){c.globalAlpha=halus(A.buka,A.habis,t);c.drawImage(film,0,0,W,H);c.globalAlpha=1}
}

// ---------- Penutup ----------
// Jalur digaris sedikit demi sedikit (trim path): jalurnya diratakan menjadi titik, lalu digambar sampai panjang tertentu
function jalur(f){
 const S=[];let P=[],x=0,y=0,x0=0,y0=0;const tambah=(X,Y)=>{P.push([X,Y]);x=X;y=Y},tutup=()=>{if(P.length>1)S.push(P);P=[]}
 f({moveTo(X,Y){tutup();tambah(X,Y);x0=X;y0=Y},lineTo(X,Y){tambah(X,Y)},closePath(){tambah(x0,y0)},
  bezierCurveTo(a,b,d,e,X,Y){const p=x,q=y;for(let i=1;i<=22;i++){const u=i/22,v=1-u;tambah(v*v*v*p+3*v*v*u*a+3*v*u*u*d+u*u*u*X,v*v*v*q+3*v*v*u*b+3*v*u*u*e+u*u*u*Y)}},
  quadraticCurveTo(a,b,X,Y){const p=x,q=y;for(let i=1;i<=16;i++){const u=i/16,v=1-u;tambah(v*v*p+2*v*u*a+u*u*X,v*v*q+2*v*u*b+u*u*Y)}},
  arc(X,Y,r,a,b){for(let i=0;i<=40;i++){const u=a+(min(b,a+2*PI)-a)*i/40;tambah(X+r*cos(u),Y+r*sin(u))}}});tutup()
 return S.map(p=>{let l=0;const d=[0];for(let i=1;i<p.length;i++)d.push(l+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return {p,d,l}})
}
const hurufJalur=S=>S.huruf.flatMap(o=>jalur(p=>{const k=S.k,m=(x,y)=>[o.x+x*k,S.y+S.tebal/2+y*k];HURUF[o.h][1]({moveTo:(x,y)=>p.moveTo(...m(x,y)),lineTo:(x,y)=>p.lineTo(...m(x,y)),bezierCurveTo:(a,b,c,d,e,f)=>p.bezierCurveTo(...m(a,b),...m(c,d),...m(e,f))})}))
const GAMBAR_GARIS=[ // jalur, warna, mulai, lama (detik sesudah Z.garis)
 [jalur(BENTUK.awan),'#6db7ff',0,.95],[jalur(BENTUK.papan),'#ffffff',.18,.80],[jalur(c=>BENTUK.badan(c)),KUNING,.32,.80],[jalur(BENTUK.ekor),'#6db7ff',.46,.62],[jalur(BENTUK.mulut),'#ff8f96',.70,.40],
 [[...jalur(c=>c.arc(390,246,38,-1.5,4.8)),...jalur(c=>c.arc(482,288,34,-1.5,4.8))],'#ffffff',.62,.45],[hurufJalur(BAGET),KUNING,.58,.62,1],[hurufJalur(ANIM),'#fff3d6',.72,.60,1]
]
function garisLogo(c,t,pos,terang){
 c.save();c.translate(pos.x,pos.y);c.scale(pos.s,pos.s);c.translate(-483,-455);c.lineCap=c.lineJoin='round'
 for(const [J,w,m,l,kecil] of GAMBAR_GARIS){const u=dua(m,m+l,t);if(u<=0)continue
  for(const q of J){const L=q.l*u;let i=1;while(i<q.p.length&&q.d[i]<L)i++;const z=min(i,q.p.length-1),v=sat((L-q.d[z-1])/max(1e-6,q.d[z]-q.d[z-1])),[ax,ay]=q.p[z-1],[bx,by]=q.p[z],hx=lerp(ax,bx,v),hy=lerp(ay,by,v)
   c.beginPath();c.moveTo(...q.p[0]);for(let k=1;k<z;k++)c.lineTo(...q.p[k]);c.lineTo(hx,hy);c.strokeStyle=w
   for(const [lw,a] of [[26,.10],[14,.20],[5,1]]){c.lineWidth=lw;c.globalAlpha=a*terang;c.stroke()}
   if(u<1){for(const [r,a] of kecil?[[9,.28],[4.5,1]]:[[24,.22],[12,.5],[6,1]]){c.globalAlpha=a*terang;c.fillStyle='#fff';bulat(c,hx,hy,r);c.fill()}}
  }}
 c.restore()
}
const [KA,ka]=kanvas()
let KOSONG=null,KABUR=null,VESPA=null,VELG=null,TEDUH=null // gang kosong dan versi kaburnya; Vespa, daerah velgnya, dan bayangannya
const siapkanGang=async()=>{
 if(KOSONG)return;const muat=n=>loadImage(path.join(GERAK,n)),g=await muat('penutup-gang-jalan-kosong.jpg'),[a,x]=kanvas(),[b,y]=kanvas();x.drawImage(g,0,0,W,H);y.filter='blur(8px)';y.drawImage(a,-26,-15,W+52,H+30);y.filter='none';KABUR=b
 VESPA=await muat('penutup-vespa.png');VELG=await muat('penutup-vespa-velg.png');const [k,q]=kecil(VESPA.width+160,120);q.filter='blur(9px)';q.fillStyle='rgba(16,14,24,.55)';q.beginPath();q.ellipse(80+285,60,268,13,-.03,0,7);q.fill();q.filter='blur(4px)';q.fillStyle='rgba(8,7,14,.75)';for(const [X,Y,r] of [[84,64,44],[478,51,38]]){q.beginPath();q.ellipse(80+X,Y,r,6,0,0,7);q.fill()}q.filter='none';TEDUH=k;KOSONG=a
}
// Joni dan Samsul: satu gambar tajam yang bergeser lurus dengan laju tetap. Yang berputar hanya baut rodanya, sesuai jarak yang ditempuh.
const RODA=[[83.1,534,32.2,36.1,'#c3bdb0'],[474.4,527.3,26.6,31.9,'#94918c']],[KV,kv]=kecil(640,640)
function vespa(c,t){
 const f=round((t-Z.vespa)*FPS),x=W-Z.laju*f,y=1064-VESPA.height;if(f<0||x<-VESPA.width-90)return
 c.drawImage(TEDUH,x-80,y+VESPA.height-66);c.drawImage(VESPA,x,y);bersih(kv,640,640)
 for(const [X,Y,rx,ry,w] of RODA)for(let i=0;i<8;i++){const a=i*PI/4-Z.laju*f/71;kv.beginPath();kv.ellipse(X+rx*cos(a),Y+ry*sin(a),2.7,3.1,0,0,7);kv.fillStyle=w;kv.fill();kv.lineWidth=1.5;kv.strokeStyle='#1d1a18';kv.stroke()}
 kv.globalCompositeOperation='destination-in';kv.drawImage(VELG,0,0);c.drawImage(KV,x,y)
}
// Gang di belakang logo: kabur, agak malam, dengan sinar dan butiran cahaya. terang = 0 sebelum logo jadi, 1 sesudahnya
function gangLogo(c,t,u,terang){
 const z=1+.030*halus(Z.redup,Z.habis,t);c.save();c.globalAlpha=u;c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2,-H/2);c.drawImage(KABUR,0,0);c.restore()
 const g=c.createRadialGradient(W/2,H*.47,120,W/2,H/2,1150);g.addColorStop(0,`rgba(38,84,196,${.42*u})`);g.addColorStop(.55,`rgba(20,42,118,${.54*u})`);g.addColorStop(1,`rgba(8,16,54,${.78*u})`);c.fillStyle=g;c.fillRect(0,0,W,H)
 if(terang>0)sinar(c,W/2,H/2,-t*.10,`rgba(150,200,255,${.15*terang})`,18)
 for(let i=0;i<34;i++){const x=acak(i)*W,y=((acak(i+50)*1300-t*(14+26*acak(i+90)))%1300+1300)%1300-110,r=4+13*acak(i+20);c.globalAlpha=u*(.16+.30*acak(i+70)*(.7+.3*sin(t*2+i)));c.fillStyle=i%3?'#9fcbff':KUNING;bulat(c,x,y,r);c.fill()}c.globalAlpha=1
}
export function penutup(c,t,film,gang){
 // Sapuan awal: tiga lapis warna cair menyapu film dari kiri bawah ke kanan atas, adegan gangnya sudah berjalan di baliknya
 const s=t-Z.sapu,lebar=2700,tepi=(m,b)=>{const u=dua(m,m+.80,s),x=lerp(-460,lebar,u);c.beginPath();c.moveTo(-900,1500);for(let i=0;i<=160;i++){const y=1500-i*12;c.lineTo(x-y*.42+46*sin(y*.0075+b+t*5)+26*sin(y*.017-b+t*7),y)}c.lineTo(-1700,-420);c.closePath();return u}
 if(s<1.3)layar(c,film)
 for(const [m,w,b] of [[0,BIRU,0],[.09,KUNING,2]])if(s<1.3&&tepi(m,b)>0){c.fillStyle=w;c.fill()}
 const hit=t-Z.puncak,X=W/2,Y=H/2+4,S=1.12
 c.save();if(s<1.3){tepi(.18,4);c.clip()}
 const redup=halus(Z.redup,Z.redup+.75,t);if(redup<1){layar(c,gang||KOSONG);vespa(c,t)}if(redup>0)gangLogo(c,t,redup,halus(0,.25,hit))
 if(t>Z.garis-.2&&t<Z.puncak+.12){ // butiran cahaya berkumpul ke tengah selama logonya digaris; garisnya menyala di tiap ketukan kentongan
  for(let i=0;i<46;i++){const a0=Z.garis-.15+acak(i)*.75,u=u01(a0,a0+.85,t);if(u<=0||u>=1)continue;const a=2*PI*acak(i+40)+1.5*u,r=lerp(1050,250,u*u);c.globalAlpha=sin(PI*u)*.9;c.fillStyle=i%2?'#a9d3ff':KUNING;bulat(c,X+r*cos(a),Y+r*.72*sin(a),3+5*acak(i+7));c.fill()}c.globalAlpha=1
  const ketuk=Z.tok.reduce((a,h)=>a+denyut(t-h,9),0);for(const h of Z.tok){const u=u01(0,.42,t-h);if(t>h&&u<1){c.lineWidth=16*(1-u);c.strokeStyle=`rgba(190,222,255,${.8*(1-u)})`;bulat(c,X,Y,250+560*keluar(0,1,u));c.stroke()}}
  garisLogo(c,t-Z.garis,{x:X,y:Y,s:S*(1+.022*ketuk-.05*masuk(Z.puncak-.22,Z.puncak,t))},1-u01(0,.07,hit))
 }
 ledakan(c,hit,X,Y,['#ffffff',KUNING,'#6db7ff','#ff6b4a'],8,42)
 if(hit>=0){
  const T=t-Z.sembunyi,I=t-Z.intip,turun=T<0?0:T<.16?-26*sin(PI*T/.16):lerp(0,372,masuk(.16,.42,T))-lerp(0,254,I<0?0:min(1.04,pantul(I,1.9,8)))*(I<0?0:1)
  const lambai=lambaian(t,Z.lambai,Z.lambai+1.30),angkat=halus(0,.17,T),ngumpet=T>.46,muncul=.95+.05*pantul(hit,2.0,6)+.07*denyut(max(0,hit-.02),7,1.9)
  const o={awan:1+.10*denyut(hit,6,1.7),papan:1+.05*denyut(hit-.03,6,1.9),tekan:8*denyut(hit,9)+9*denyut(T-.33,12)+4*denyut(I-.02,12),ekor:(1+.18*denyut(hit,5,1.9))*(1-masuk(.14,.38,T)),
   tokoh:{turun,sy:(1+.16*denyut(hit,5.5,2))*(1+.009*sin(t*4.6))*(ngumpet?1:1+.07*angkat),sx:(1-.09*denyut(hit,5.5,2))*(ngumpet?1:1-.40*halus(.05,.27,T)),jambul:.28*denyut(hit,3.4,2.2)+.30*denyut(I,4,2.6)+.035*sin(t*3.6),kiri:ngumpet?-.75:.38*angkat-.28*denyut(hit,4,2)-lambai*.30,kanan:ngumpet?.55:lambai-.30*angkat,kedip:max(...Z.kedip.map(a=>kedipan(t,a)),kedipan(t,Z.kedipIntip)),lihat:[0,I>0?-.3:0],buka:1+.10*denyut(hit,3)},
   baget:i=>{const q=sin(PI*u01(Z.ombak+i*.07,Z.ombak+i*.07+.30,t));return {dy:-20*q,s:1+.06*q}},
   anim:i=>{const q=sin(PI*u01(Z.ombak+.16+i*.05,Z.ombak+.44+i*.05,t));return {dy:-13*q,s:1+.06*q}},bola:i=>pantul(hit-.05-i*.05,2.6,7)}
  pasangLogo(c,t,o,{x:X,y:Y,s:S*muncul},{kilau:u01(Z.kilau,Z.kilau+.7,t)||-1,bayang:.5})
  if(hit<.32){const g=c.createRadialGradient(X,Y,0,X,Y,1050),a=1-keluar(0,.32,hit,2);g.addColorStop(0,`rgba(255,255,255,${.85*a})`);g.addColorStop(.45,`rgba(210,232,255,${.42*a})`);g.addColorStop(1,'rgba(160,205,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
 }
 c.restore()
 // Akhir seperti film kartun: layar menutup ke lingkaran, tokohnya mengintip, berkedip, dan klipnya selesai begitu lingkarannya habis
 const q=t-Z.tutup;if(q>0){
  const ex=X+(436-483)*S,ey=Y+(352-455)*S,r=t<Z.habisTutup-.34?lerp(1500,225,dua(0,.62,q)):225*(1-masuk(Z.habisTutup-.34,Z.habisTutup,t,2))*(1+.22*sin(PI*u01(Z.habisTutup-.34,Z.habisTutup-.12,t))),cx=lerp(X,ex,halus(0,.6,q)),cy=lerp(H/2,ey,halus(0,.6,q)),R=max(0,r)
  ka.globalCompositeOperation='source-over';ka.fillStyle='#060a1c';ka.fillRect(0,0,W,H);for(const [l,w] of [[34,BIRU],[17,KUNING]])if(R>1){ka.fillStyle=w;bulat(ka,cx,cy,R+l*min(1,R/60));ka.fill()}
  ka.globalCompositeOperation='destination-out';bulat(ka,cx,cy,R);ka.fillStyle='#000';if(R>.5)ka.fill();c.drawImage(KA,0,0)
 }
}

// ---------- Perintah ----------
const KLIP={pembuka:{gambar:pembuka,lama:A.habis},penutup:{gambar:penutup,lama:Z.habis}}
export {KLIP}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [,,mode,nama,...sisa]=process.argv,K=KLIP[nama];if(mode==='waktu'){console.log(JSON.stringify({A,Z}));process.exit()}if(!K)throw Error('Tulis: gambar|lembar|video pembuka|penutup ...')
 const sama=sisa.indexOf('--gabung')>=0&&!!sisa.splice(sisa.indexOf('--gabung'),1),j=sisa.indexOf('--film'),dir=j>=0?sisa.splice(j,2)[1]:null,[k,c]=kanvas(),hitung=d=>d&&fs.existsSync(d)?fs.readdirSync(d).filter(f=>/^\d+\.jpg$/.test(f)).length:0,nomor=hitung(dir),GANG=path.join(GERAK,'penutup-gang-jalan'),nGang=hitung(GANG),simpan=new Map()
 const ambil=async(d,i)=>{const kunci=d+i;if(!simpan.has(d)||simpan.get(d)[0]!==kunci)simpan.set(d,[kunci,await loadImage(path.join(d,String(i).padStart(4,'0')+'.jpg'))]);return simpan.get(d)[1]}
 const film=async f=>nomor?ambil(dir,nama==='pembuka'?1:min(nomor,max(1,f+1))):null,gang=async t=>t<Z.redup+.75&&nGang?ambil(GANG,min(nGang,max(1,round((t-Z.gang)*FPS)+1))):null
 if(nama==='penutup')await siapkanGang()
 const satu=async t=>{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';if(nama==='pembuka')K.gambar(c,t,t>A.buka?await film(0):null,await ambil(path.join(GERAK,'pembuka-atap'),min(300,round(t*FPS)+1)));else K.gambar(c,t,t<1.3?await film(round(t*FPS)):null,await gang(t))}
 if(mode==='gambar'){for(const t of sisa.slice(1).map(Number)){await satu(t);const p=path.join(sisa[0],nama+'-'+t.toFixed(2)+'.jpg');fs.writeFileSync(p,k.toBuffer('image/jpeg',92));console.log(p)}}
 else if(mode==='lembar'){const T=sisa.length>1?sisa.slice(1).map(Number):Array.from({length:24},(_,i)=>K.lama*(i+.5)/24),q=createCanvas(4*480,Math.ceil(T.length/4)*270),g=q.getContext('2d');for(const [i,t] of T.entries()){await satu(t);g.drawImage(k,i%4*480,floor(i/4)*270,477,267);g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=4;g.font='600 20px Arial';g.strokeText(t.toFixed(2),i%4*480+8,floor(i/4)*270+24);g.fillText(t.toFixed(2),i%4*480+8,floor(i/4)*270+24)}fs.writeFileSync(sisa[0],q.toBuffer('image/jpeg',90));console.log(sisa[0])}
 else if(mode==='video'){
  const [a,b]=sisa.length>2?[Number(sisa[1]),Number(sisa[2])]:[0,round(K.lama*FPS)]
  const ff=spawn(binary('ffmpeg'),['-v','error','-nostdin','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(FPS),'-i','pipe:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264',...(sama?['-preset','veryfast','-crf','13','-threads','1']:['-preset','medium','-crf','12','-g','30','-threads','2']),'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-an',sisa[0]],{stdio:['pipe','ignore','inherit'],windowsHide:true}),selesai=once(ff,'close'),m=Date.now()
  for(let f=a;f<b;f++){await satu(f/FPS);if(!ff.stdin.write(k.data()))await once(ff.stdin,'drain')}ff.stdin.end();const [z]=await selesai;if(z)throw Error('ffmpeg '+z);console.log(sisa[0]+' '+(b-a)+' bingkai '+round((Date.now()-m)/1000)+' detik')
 }
}
