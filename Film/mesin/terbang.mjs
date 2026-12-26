// Kamera terbang: ganti gambar dengan gerak kamera sungguhan (zoom masuk, zoom mundur, pindah, mendongak, menembus tembok), bukan larut di tempat.
// Dibuat 27 Desember 2026 atas permintaan pemilik film: "perpindahan jangan kaya gitu terus, ada zoom in zoom out atau berpindah, harus smooth, biar ga boring".
// Kameranya diam di dalam bidikan. Ia hanya bergerak di antara dua bidikan: mulai pelan, cepat di tengah, berhenti pelan, dengan kabur gerak seperti lensa.
//   s.alir={jenis:'terbang',lama,temu,lebar,busur}                 ruangan yang sama: satu kamera berjalan dari bingkai lama ke bingkai baru
//   s.alir={jenis:'terbang',lama,temu,lebar,keA:kamera,dariB:kamera} tempat berbeda: kamera lama pergi ke keA, kamera baru datang dari dariB, arah dan lajunya menyambung
// lama = detik seluruh gerak. temu = bagian jalan (0-1) saat gambarnya berganti; itu selalu tepat di s.a, jadi pose dan suara tidak bergeser.
// fokus = pindah fokus seperti lensa: gambar lama kabur pelan, gambar baru menajam. Angkanya kabur terbesar (titik di 1080p), tepat saat gambarnya berganti.
// lebar = detik pergantian gambarnya. Tokoh yang posenya berganti: pendek (0,12-0,16). Pose sama: boleh lebih panjang.
import {createCanvas,W,H,sat,lerp} from './adegan.mjs'
import {kaburKamera} from './sunting.mjs'
import {campurKamera,halus,mengalir} from './alir.mjs'
const {log,exp,sin,PI,abs,hypot,max}=Math
// Laju dolly film: naik pelan (40%), rata, turun pelan (40%). Puncaknya lebih rendah daripada `halus`, jadi tengahnya tidak terasa menyambar.
const R=.4,awal=u=>(u-R/PI*sin(PI*u/R))/2,dolly=u=>{u=sat(u);return u<R?awal(u)/(1-R):u>1-R?1-awal(1-u)/(1-R):(u-R/2)/(1-R)}
const balik=v=>{let a=0,b=1;for(let i=0;i<40;i++){const m=(a+b)/2;dolly(m)<v?a=m:b=m}return (a+b)/2}
const jauh=(a,b)=>hypot(abs(log(b.z/a.z))*900,hypot(a.x-b.x,a.y-b.y)*Math.sqrt(a.z*b.z))
// Hitung awal dan akhir tiap gerak. Tempat berbeda tanpa temu: dibagi menurut jauhnya jalan masing-masing, supaya lajunya menyambung.
export function siapkanTerbang(BIDIKAN,jaga=k=>k){
 BIDIKAN.forEach((s,i)=>{const o=s.alir;if(o?.jenis!=='terbang')return;const A=BIDIKAN[i-1],kA=A.cam(s.a-.001),kB=s.cam(s.a+.001)
  if(o.dariB){const a=jauh(kA,o.keA),b=jauh(o.dariB,kB);o.temu??=a/(a+b)}else o.temu??=.5
  o.sblm=o.lama*balik(o.temu);o.ssdh=o.lama-o.sblm;o.lebar??=.16})
 for(let i=1;i<BIDIKAN.length;i++){const a=BIDIKAN[i-1],b=BIDIKAN[i];if((a.alir?.ssdh??0)+(b.alir?.sblm??0)>b.a-a.a)throw Error('Gerak kamera bertumpuk di "'+a.nama+'"')}
 return BIDIKAN
}
// Kamera di detik t untuk gambar lama (A) dan gambar baru (B).
function jalur(A,B,jaga){
 const o=B.alir,T=B.a,kA=A.cam(T-.001),kB=B.cam(T+.001),e=t=>dolly((t-T+o.sblm)/o.lama),pA=o.bebasA?k=>k:jaga,pB=jaga
 if(!o.dariB){const lewat=t=>jaga(campurKamera(pA(kA),pB(kB),e(t),o.busur??0));return [lewat,lewat]}
 const a0=jaga(kA),a1=pA(o.keA),b0=pB(o.dariB),b1=pB(kB)
 return [t=>pA(campurKamera(a0,a1,e(t)/o.temu)),t=>pB(campurKamera(b0,b1,(e(t)-o.temu)/(1-o.temu)))]
}
const bantu=new Map()
function lain(c){
 const w=c.canvas.width,h=c.canvas.height;if(bantu.has(w))return bantu.get(w)
 const g=createCanvas(w,h).getContext('2d'),k=h/H;if(k!==1){const asli=g.setTransform.bind(g);g.murni=asli;g.setTransform=(a,b,d,e,f,i)=>typeof a==='number'?asli(a*k,b*k,d*k,e*k,f*k,i*k):asli(a)}
 bantu.set(w,g);return g
}
const bersihkan=g=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.fillStyle='#000';g.fillRect(0,0,W,H);g.imageSmoothingQuality='high'}
const RANA=1/90 // sama dengan luncur di alir.mjs
const cari=(BIDIKAN,t)=>BIDIKAN.findIndex((s,q)=>q>0&&s.alir?.jenis==='terbang'&&t>=s.a-s.alir.sblm&&t<s.a+s.alir.ssdh)
export async function terbang(c,t,BIDIKAN,jaga){
 const j=cari(BIDIKAN,t);if(j<0)return mengalir(c,t,BIDIKAN,jaga)
 const A=BIDIKAN[j-1],B=BIDIKAN[j],o=B.alir,T=B.a,[kA,kB]=jalur(A,B,jaga),a=halus((t-T)/o.lebar+.5),sama=!o.dariB,rapi=g=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1}
 bersihkan(c)
 if(a<1){await A.isi(c,Math.min(t,T-1e-3),kA(t));rapi(c);if(!sama||a<=0)kaburKamera(c,kA,t,RANA)}
 if(a>0){
  const g=a<1?lain(c):c;if(a<1)bersihkan(g);await B.isi(g,max(t,T),kB(t));rapi(g);if(!sama||a>=1)kaburKamera(g,kB,t,RANA)
  if(a<1){rapi(c);c.globalAlpha=a;c.drawImage(g.canvas,0,0,W,H);c.globalAlpha=1;if(sama)kaburKamera(c,kB,t,RANA)}
 }
 rapi(c)
 if(o.fokus){const q=t<T?(t-T+o.sblm)/o.sblm:(T+o.ssdh-t)/o.ssdh,r=o.fokus*halus((q-.25)/.75)*c.canvas.height/H;if(r>.25){const g=lain(c);bersihkan(g);g.drawImage(c.canvas,0,0,W,H);c.filter=`blur(${r.toFixed(2)}px)`;c.drawImage(g.canvas,-6,-6,W+12,H+12);c.filter='none'}}
}
// Untuk pemeriksa: kamera yang dipakai di detik t (gambar yang sedang tampak).
export function kameraTerbang(t,BIDIKAN,jaga){const j=cari(BIDIKAN,t);if(j<0){const s=BIDIKAN.find(s=>t>=s.a&&t<s.b)??BIDIKAN.at(-1);return jaga(s.cam(t))}return jalur(BIDIKAN[j-1],BIDIKAN[j],jaga)[t<BIDIKAN[j].a?0:1](t)}
