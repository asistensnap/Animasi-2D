// Kamera mengalir: ganti sudut tanpa potongan kasar dan tanpa sapuan. Dibuat 26 Desember 2026 atas permintaan pemilik film ("setiap ganti angle kamera harus smooth").
//   luncur = ruangan yang sama: kameranya benar-benar bergeser dari bingkai lama ke bingkai baru, tokohnya terus bergerak.
//            kabur:false = tanpa kabur gerak, untuk zoom lurus yang pelan (tokohnya tetap di tempatnya di layar).
//   larut  = tempat yang berbeda: kamera lama mendorong maju (atau mundur), gambar baru meneruskan dorongan yang sama sampai berhenti pelan.
// Tiap bidikan (selain yang pertama) diberi s.alir={jenis,sblm,ssdh,...}. Tanpa alir berarti potongan biasa.
import {createCanvas,W,H,sat,lerp} from './adegan.mjs'
import {kaburKamera} from './sunting.mjs'
const {log,exp,sin,PI,abs,min,max,hypot,pow}=Math
export const halus=u=>{u=sat(u);return u*u*u*(u*(u*6-15)+10)}
// Campuran dua kamera. Saat ukurannya berubah, titik yang dituju tetap lurus di layar, seperti lensa sungguhan. busur = mundur sedikit di tengah geseran jauh.
export function campurKamera(A,B,e,busur=0){
 const z=exp(lerp(log(A.z),log(B.z),e))*(1-busur*sin(PI*e)),besar=abs(log(B.z/A.z))>.12,zz=exp(lerp(log(A.z),log(B.z),e)),f=besar?(1/A.z-1/zz)/(1/A.z-1/B.z):e
 return {x:lerp(A.x,B.x,f),y:lerp(A.y,B.y,f),z}
}
export const dorongKe=(k,[x,y],f)=>({x:x+(k.x-x)/f,y:y+(k.y-y)/f,z:k.z*f})
const keDunia=(k,[sx,sy])=>[(sx-W/2)/k.z+k.x,(sy-H/2)/k.z+k.y]
// Kanvas bantu dengan ukuran yang sama dengan kanvas tujuan (contoh 480p atau 1080p).
const bantu=new Map()
function lain(c,n){
 const w=c.canvas.width,h=c.canvas.height,kunci=n+'|'+w;if(bantu.has(kunci))return bantu.get(kunci)
 const g=createCanvas(w,h).getContext('2d'),k=h/H;if(k!==1){const asli=g.setTransform.bind(g);g.murni=asli;g.setTransform=(a,b,d,e,f,i)=>typeof a==='number'?asli(a*k,b*k,d*k,e*k,f*k,i*k):asli(a)}
 bantu.set(kunci,g);return g
}
const bersihkan=g=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.fillStyle='#000';g.fillRect(0,0,W,H);g.imageSmoothingQuality='high'}
const tempel=(c,g,alfa=1,s=1,p=[W/2,H/2])=>{c.setTransform(1,0,0,1,0,0);c.globalAlpha=alfa;c.imageSmoothingQuality='high';c.drawImage(g.canvas,p[0]-p[0]*s,p[1]-p[1]*s,W*s,H*s);c.globalAlpha=1}
// jaga = penjaga tepi gambar. s.bebas = bidikan yang tidak memakai kamera (gambar pembuka): dorongannya dilakukan pada gambarnya.
export async function mengalir(c,t,BIDIKAN,jaga){
 let i=BIDIKAN.findIndex(s=>t>=s.a&&t<s.b);if(i<0)i=BIDIKAN.length-1
 let j=-1;for(const q of [i,i+1]){const s=BIDIKAN[q],o=s?.alir;if(q>0&&o&&t>=s.a-o.sblm&&t<s.a+o.ssdh)j=q}
 bersihkan(c)
 if(j<0){const s=BIDIKAN[i];await s.isi(c,t,jaga(s.cam(t)));c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;kaburKamera(c,s.cam,t,1/100);return}
 const A=BIDIKAN[j-1],B=BIDIKAN[j],o=B.alir,T=B.a,u=(t-T+o.sblm)/(o.sblm+o.ssdh)
 if(o.jenis==='luncur'){
  const kam=q=>{const a=A.cam(q),b=B.cam(q);return campurKamera(a,b,halus((q-T+o.sblm)/(o.sblm+o.ssdh)),0)},k=jaga(kam(t)),e=halus((u-.2)/.6)
  if(e<1)await A.isi(c,t,k);if(e>0){if(e>=1)await B.isi(c,t,k);else{const g=lain(c,'b');bersihkan(g);await B.isi(g,t,k);tempel(c,g,e)}}
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;if(o.kabur!==false)kaburKamera(c,kam,t,1/90);return
 }
 // dalam = kamera mendekat penuh dulu ke bendanya, baru gambarnya berganti, supaya badan tokoh tidak pernah bertumpuk.
 const tepi=o.dalam?.39:o.tepi??.34,a=halus((u-tepi)/(1-2*tepi)),x=o.dalam?halus(u/.54):pow(sat(u/(1-tepi)),2.2),y=o.dalam?halus((u-.46)/.54):1-pow(1-sat((u-tepi)/(1-tepi)),2.4),ta=o.klem===false?t:min(t,T-1e-3),tb=o.klem===false?t:max(t,T)
 const kA=q=>{const k=A.cam(q);return A.bebas?k:o.keA?campurKamera(k,o.keA,x):o.dorongA?dorongKe(k,o.titikA?keDunia(k,o.titikA):[k.x,k.y],exp(log(o.dorongA)*x)):k}
 const kB=q=>{const k=B.cam(q);return B.bebas?k:o.dariB?campurKamera(o.dariB,k,y):o.dorongB?dorongKe(k,o.titikB?keDunia(k,o.titikB):[k.x,k.y],exp(log(o.dorongB)*(1-y))):k}
 if(a<1){if(A.bebas&&o.dorongA){const g=lain(c,'a');bersihkan(g);await A.isi(g,ta,kA(ta));tempel(c,g,1,exp(log(o.dorongA)*x),o.titikA)}else await A.isi(c,ta,jaga(kA(t)))}
 if(a>0){if(a>=1&&!B.bebas)await B.isi(c,tb,jaga(kB(t)));else{const g=lain(c,'b');bersihkan(g);await B.isi(g,tb,jaga(kB(t)));tempel(c,g,a)}}
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1
}
