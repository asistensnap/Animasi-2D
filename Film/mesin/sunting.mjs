// Penyuntingan gaya anime di dalam satu bidikan: kamera, kabur gerak dan garis kecepatan. Transisi antar bidikan ada di transisi.mjs.
import {createCanvas,W,H,sat,lerp} from './adegan.mjs'
const {sin,cos,PI,exp,abs,min,max,floor,log,hypot}=Math
// Jalur kamera satu bidikan. langkah = [t, x,y,z, x1,y1,z1, lama]: mulai detik t kamera bergerak pelan-cepat-pelan ke (x,y,z) selama lama detik, lalu hanyut pelan ke (x1,y1,z1).
export function kameraHidup(a,b,langkah){
 const L=langkah.map((q,i)=>({t:i?q[0]:a,A:[q[1],q[2],log(q[3])],B:[q[4]??q[1],q[5]??q[2],log(q[6]??q[3])],lama:q[7]??.8,sampai:langkah[i+1]?.[0]??b}))
 const di=(q,t)=>{const u=(t-q.t)/max(.01,q.sampai-q.t),v=u<0?0:min(1.35,u);return q.A.map((x,i)=>lerp(x,q.B[i],v))}
 return t=>{
  let p=di(L[0],t)
  for(let i=1;i<L.length;i++){const q=L[i];if(t<q.t)break;const u=min(1,(t-q.t)/q.lama),e=u*u*u*(u*(u*6-15)+10);p=p.map((x,k)=>lerp(x,di(q,t)[k],e))}
  return {x:p[0],y:p[1],z:exp(p[2])}
 }
}
export const guncang=(t,t0,kuat=16,redam=13)=>{const u=t-t0;if(u<0||u>.5)return [0,0];const e=kuat*exp(-redam*u);return [e*sin(u*96+.7),e*.8*sin(u*81+2.1)]}
let salin=null
const ambil=c=>{salin??=createCanvas(W,H);const g=salin.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);g.drawImage(c.canvas,0,0,W,H);return salin}
// Kabur gerak mengikuti gerak kamera yang sebenarnya selama satu bingkai.
export function kaburKamera(c,cam,t,rana=1/75){
 const k=cam(t),a=cam(t-rana/2),b=cam(t+rana/2),gerak=max(hypot(a.x-b.x,a.y-b.y)*k.z,abs(log(a.z/b.z))*900);if(gerak<5)return
 const im=ambil(c),n=min(20,3+floor(gerak/8))
 c.save();for(let i=1;i<n;i++){const q=cam(t+rana*(i/(n-1)-.5)),s=q.z/k.z;c.globalAlpha=1/(i+1);c.setTransform(s,0,0,s,(k.x-q.x)*q.z+W/2-W/2*s,(k.y-q.y)*q.z+H/2-H/2*s);c.drawImage(im,0,0)}c.restore()
}
// Garis kecepatan memusat ke wajah, berganti tiap tiga bingkai seperti anime.
export function garisCepat(c,t,a,b,{x=W/2,y=H*.42,kuat=1,jari=430,warna='#ffffff',laju=20}={}){
 if(t<a||t>=b)return;const e=min(1,(t-a)/.04)*sat((b-t)/.16)*kuat,k=floor(t*laju),r=i=>{const v=sin((k*53.7+i)*127.1)*43758.5453;return v-floor(v)}
 c.save();c.globalAlpha=.88*e;c.fillStyle=warna
 for(let i=0;i<74;i++){const s=(i+r(i)*.9)/74*2*PI;if(sin(s)>.72)continue;const l=.0045+.017*r(i+200)**2,j=jari*(1.02+.55*r(i+400)),R=1500,ex=1.25;c.beginPath();c.moveTo(x+cos(s)*j*ex,y+sin(s)*j);c.lineTo(x+cos(s-l)*R*ex,y+sin(s-l)*R);c.lineTo(x+cos(s+l)*R*ex,y+sin(s+l)*R);c.closePath();c.fill()}
 c.restore()
}
export function kilat(c,t,p,kuat=.8,lama=.13){const u=(t-p)/lama;if(u<0||u>=1)return;c.save();c.globalAlpha=kuat*(1-u)**1.5;c.fillStyle='#fffdf4';c.fillRect(0,0,W,H);c.restore()}
