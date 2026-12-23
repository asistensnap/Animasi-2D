// Penyuntingan gaya anime: kamera yang menyentak, kabur gerak, transisi cambuk, zoom tembus, panel miring dan garis kecepatan.
import {createCanvas,W,H,sat,lerp} from './adegan.mjs'
const {sin,cos,PI,exp,abs,min,max,floor,log,hypot}=Math
// Jalur kamera satu bidikan. langkah = [t, x,y,z, x1,y1,z1, lama]: pada detik t kamera menyentak ke (x,y,z) lalu hanyut pelan ke (x1,y1,z1).
export function kameraHidup(a,b,langkah){
 const L=langkah.map((q,i)=>({t:i?q[0]:a,A:[q[1],q[2],log(q[3])],B:[q[4]??q[1],q[5]??q[2],log(q[6]??q[3])],lama:q[7]??.24,sampai:langkah[i+1]?.[0]??b}))
 const di=(q,t)=>{const u=(t-q.t)/max(.01,q.sampai-q.t),v=u<0?0:min(1.35,u);return q.A.map((x,i)=>lerp(x,q.B[i],v))}
 return t=>{
  let p=di(L[0],t)
  for(let i=1;i<L.length;i++){const q=L[i];if(t<q.t)break;const u=(t-q.t)/q.lama,e=u>=3?1:1-exp(-5.2*u)*cos(4.6*u);p=p.map((x,k)=>lerp(x,di(q,t)[k],e))}
  return {x:p[0],y:p[1],z:exp(p[2])}
 }
}
export const guncang=(t,t0,kuat=16,redam=13)=>{const u=t-t0;if(u<0||u>.5)return [0,0];const e=kuat*exp(-redam*u);return [e*sin(u*96+.7),e*.8*sin(u*81+2.1)]}
let salin=null
const ambil=c=>{salin??=createCanvas(W,H);const g=salin.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);g.drawImage(c.canvas,0,0);return salin}
// Kabur gerak mengikuti gerak kamera yang sebenarnya selama satu bingkai.
export function kaburKamera(c,cam,t,rana=1/75){
 const k=cam(t),a=cam(t-rana/2),b=cam(t+rana/2),gerak=max(hypot(a.x-b.x,a.y-b.y)*k.z,abs(log(a.z/b.z))*900);if(gerak<5)return
 const im=ambil(c),n=min(20,3+floor(gerak/8))
 c.save();for(let i=1;i<n;i++){const q=cam(t+rana*(i/(n-1)-.5)),s=q.z/k.z;c.globalAlpha=1/(i+1);c.setTransform(s,0,0,s,(k.x-q.x)*q.z+W/2-W/2*s,(k.y-q.y)*q.z+H/2-H/2*s);c.drawImage(im,0,0)}c.restore()
}
// Gambar dihaluskan searah gerak lebih dulu, supaya kabur geraknya licin dan tidak bergaris.
let tipis=null
function halus(im,lx,ly){
 if(max(lx,ly)<2.5)return im;tipis??=createCanvas(W,H);const g=tipis.getContext('2d'),w=max(24,(W/max(1,lx*1.6))|0),h=max(24,(H/max(1,ly*1.6))|0),k=createCanvas(w,h),q=k.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(im,0,0,w,h);g.imageSmoothingQuality='high';g.drawImage(k,0,0,W,H);return tipis
}
// Gambar dengan tepi bercermin, supaya gerak cambuk tidak memperlihatkan tepi kosong.
const cermin=(c,im,dx,dy,s)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){if(s>=1&&j)continue;c.setTransform(s*(i?-1:1),0,0,s*(j?-1:1),W/2+dx+(i*W+(i?W/2:-W/2))*s,H/2+dy+(j*H+(j?H/2:-H/2))*s);const x0=W/2+dx+(i-.5)*W*s,y0=H/2+dy+(j-.5)*H*s;if(x0>W||x0+W*s<0||y0>H||y0+H*s<0)continue;c.drawImage(im,0,0)}}
const KELUAR=.12,MASUK=.20
const gerakan={ // f = 1 di potongan. Keluar makin cepat, masuk melambat.
 cambuk:(u,arah,masuk)=>masuk?{dx:arah*W*.62*(1-u)**3,dy:0,s:1}:{dx:-arah*W*.55*u**3,dy:0,s:1},
 tegak:(u,arah,masuk)=>masuk?{dx:0,dy:arah*H*.7*(1-u)**3,s:1}:{dx:0,dy:-arah*H*.6*u**3,s:1},
 tembus:(u,arah,masuk)=>masuk?{dx:0,dy:0,s:lerp(1,arah>0?.62:1.7,(1-u)**3)}:{dx:0,dy:0,s:lerp(1,arah>0?1.75:.66,u**3)}
}
// Dipanggil sesudah bidikan selesai digambar. daftar = [[detik potongan, jenis, arah]]
export function transisi(c,t,daftar){
 for(const [p,jenis,arah=1] of daftar){
  if(!gerakan[jenis]||t<p-KELUAR||t>=p+MASUK)continue
  const pada=q=>{const masuk=t>=p;return masuk?gerakan[jenis](sat((q-p)/MASUK),arah,true):gerakan[jenis](sat((q-p+KELUAR)/KELUAR),arah,false)}
  const a=pada(t-1/110),b=pada(t+1/110),gerak=max(abs(a.dx-b.dx),abs(a.dy-b.dy),abs(a.s-b.s)*800),n=min(26,1+floor(gerak/9)),im=halus(ambil(c),abs(a.dx-b.dx)/n,abs(a.dy-b.dy)/n)
  c.save();for(let i=0;i<n;i++){const f=n>1?i/(n-1):.5;c.globalAlpha=1/(i+1);cermin(c,im,lerp(a.dx,b.dx,f),lerp(a.dy,b.dy,f),lerp(a.s,b.s,f))}c.restore();return
 }
}
// Panel miring menyapu layar dan menutup pergantian adegan.
export function panel(c,t,p,{lama=.30,warna=['#ffffff','#ffc52e','#18244f']}={}){
 const u=(t-p+lama)/(2*lama);if(u<=0||u>=1)return
 c.save();const miring=260,n=warna.length
 warna.forEach((w,i)=>{const d=i*.055,l=sat((u-d)/.42),k=sat((u-.52-(n-1-i)*.055)/.42),e=x=>x<.5?4*x**3:1-(-2*x+2)**3/2,x1=lerp(-miring-40,W+miring+40,e(l)),x0=lerp(-miring-40,W+miring+40,e(k));if(x1<=x0)return;c.fillStyle=w;c.beginPath();c.moveTo(x0+miring,-10);c.lineTo(x1+miring,-10);c.lineTo(x1-miring,H+10);c.lineTo(x0-miring,H+10);c.closePath();c.fill()})
 c.restore()
}
// Garis kecepatan memusat ke wajah, berganti tiap tiga bingkai seperti anime.
export function garisCepat(c,t,a,b,{x=W/2,y=H*.42,kuat=1,jari=430,warna='#ffffff'}={}){
 if(t<a||t>=b)return;const e=min(1,(t-a)/.04)*sat((b-t)/.16)*kuat,k=floor(t*20),r=i=>{const v=sin((k*53.7+i)*127.1)*43758.5453;return v-floor(v)}
 c.save();c.globalAlpha=.88*e;c.fillStyle=warna
 for(let i=0;i<74;i++){const s=(i+r(i)*.9)/74*2*PI;if(sin(s)>.72)continue;const l=.0045+.017*r(i+200)**2,j=jari*(1.02+.55*r(i+400)),R=1500,ex=1.25;c.beginPath();c.moveTo(x+cos(s)*j*ex,y+sin(s)*j);c.lineTo(x+cos(s-l)*R*ex,y+sin(s-l)*R);c.lineTo(x+cos(s+l)*R*ex,y+sin(s+l)*R);c.closePath();c.fill()}
 c.restore()
}
export function kilat(c,t,p,kuat=.8,lama=.13){const u=(t-p)/lama;if(u<0||u>=1)return;c.save();c.globalAlpha=kuat*(1-u)**1.5;c.fillStyle='#fffdf4';c.fillRect(0,0,W,H);c.restore()}
