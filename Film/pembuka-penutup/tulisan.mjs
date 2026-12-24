// Tulisan gembung putih di pembuka: "Subscribe!" keluar dari gumpalan putih di lantai, lalu "Terima Kasih!" muncul huruf demi huruf di langit.
// Letak dan waktunya mengikuti video pembuka lama milik pemilik film. Matikan dengan TULISAN=false di pembuka-penutup.mjs.
import {createRequire} from 'node:module'
import {createCanvas} from '../mesin/rig/mesh.mjs'
const {GlobalFonts}=createRequire(new URL('../../Animation/Adit/Full-Body/package.json',import.meta.url))('@napi-rs/canvas')
GlobalFonts.registerFromPath('C:/Windows/Fonts/ARLRDBD.TTF','Gembung')
const {PI,sin,cos,exp,min,max,ceil}=Math
const sat=x=>min(1,max(0,x)),u01=(a,b,t)=>sat((t-a)/(b-a)),lerp=(a,b,u)=>a+(b-a)*u,halus=(a,b,t)=>{const u=u01(a,b,t);return u*u*(3-2*u)}
const pantul=(t,f,d)=>t<=0?0:1-exp(-d*t)*cos(2*PI*f*t)
const TINTA='#3a2f4a',SISI=['#a79fc6','#c3bcdd'],REDUP='#dcd8ee',PUTIH='#ffffff'
const simpan=new Map()
// Satu huruf jadi satu gambar tajam: garis tepi, sisi tebal ke kanan bawah, muka putih dengan bayangan tipis di pinggir kanan bawah
function huruf(h,u,gemuk,dalam){
 const kunci=[h,u,gemuk,dalam].join();if(simpan.has(kunci))return simpan.get(kunci)
 const p=ceil(gemuk/2+dalam+14),k=createCanvas(8,8),f=`${u}px Gembung`;let c=k.getContext('2d');c.font=f;const lebar=c.measureText(h).width
 k.width=ceil(lebar)+2*p;k.height=ceil(u*1.35)+2*p;c=k.getContext('2d');const dasar=p+u
 const cap=(g,x,y,l,w)=>{g.font=f;g.lineJoin=g.lineCap='round';g.lineWidth=l;g.strokeStyle=g.fillStyle=w;const b=h==='i'?'\u0131':h;g.strokeText(b,p+x,dasar+y);g.fillText(b,p+x,dasar+y);if(h==='i'){g.beginPath();g.arc(p+x+lebar/2,dasar+y-u*.735-gemuk*.45,u*.088+l/2,0,7);g.fill()}} // titik huruf i dinaikkan supaya tidak menempel
 const g=u*.030;for(let i=0;i<=dalam;i+=2)cap(c,i*.42,i,gemuk+2*g,TINTA)
 for(let i=dalam;i>0;i--)cap(c,i*.42,i,gemuk,i>dalam*.5?SISI[0]:SISI[1])
 const m=createCanvas(k.width,k.height),q=m.getContext('2d');cap(q,0,0,gemuk,REDUP);q.globalCompositeOperation='source-atop';cap(q,-u*.022,-u*.040,gemuk,PUTIH);c.drawImage(m,0,0)
 const o={k,p,dasar,lebar};simpan.set(kunci,o);return o
}
const tempel=(c,o,x,y,s,r=0,sy=s)=>{if(s<=.01||sy<=.01)return;c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,sy);c.drawImage(o.k,-o.p-o.lebar/2,-o.dasar);c.restore()}
function gumpal(c,x,y,r){ // bola putih kecil dengan gaya yang sama
 if(r<1.5)return;const g=min(4.2,r*.25);c.fillStyle=TINTA;c.beginPath();c.arc(x,y,r+g,0,7);c.fill();c.fillStyle=SISI[1];c.beginPath();c.arc(x,y,r,0,7);c.fill()
 c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.fillStyle=REDUP;c.beginPath();c.arc(x-r*.10,y-r*.14,r,0,7);c.fill();c.fillStyle=PUTIH;c.beginPath();c.arc(x-r*.20,y-r*.26,r*.98,0,7);c.fill();c.restore()
}
// Letak tiap huruf di satu baris: jarak = jarak antar tepi huruf (negatif = sedikit bertumpuk)
function baris(teks,u,gemuk,dalam,jarak,spasi=.34){let x=0;const H=[...teks].map(h=>{if(h===' '){x+=u*spasi;return null}const o=huruf(h,u,gemuk,dalam),q={o,x:x+o.lebar/2};x+=o.lebar+gemuk+jarak;return q}).filter(Boolean),l=x-gemuk-jarak;for(const q of H)q.x-=l/2;return H}
export const T={sub:.47,subHilang:3.08,kasih:3.05,jeda:.052}
const SUB=baris('Subscribe!',160,13,16,-5),KASIH=baris('Terima Kasih!',98,8,9,-2)
export function tulisan(c,t){
 // "Subscribe!": gumpalan di lantai, hurufnya naik sambil membesar dan miring, lalu tegak dan diam. Hilangnya mengecil huruf demi huruf dari kiri dan kanan
 const a=t-T.sub,b=t-T.subHilang
 if(a>0&&b<.42){
  const naik=pantul(a,1.15,5.4),besar=.30+.70*pantul(a-.02,1.25,6.2),miring=.15*(1-halus(.18,.78,a))*halus(0,.12,a),X=lerp(965,948,naik),Y=lerp(968,842,naik)+3*sin(max(0,a-.8)*2.6),s=besar*(1-.12*halus(0,.30,b))
  // gumpalan yang tertinggal di lantai: naik sedikit, terpisah, lalu mengecil habis
  for(const [i,[x,y,r,lama]] of [[-235,60,34,.98],[-120,74,40,1.10],[70,78,26,.86],[165,56,38,1.02],[232,84,17,.74],[-60,52,15,.66],[-290,30,13,.80],[120,34,14,.92]].entries()){
   const v=halus(0,.30,a),q=1-halus(lama*.45,lama,a);gumpal(c,965+x*lerp(.18,1,v),978-26*sin(PI*u01(0,lama,a))+(y-66)*.6*v,r*min(1,.35+a*5)*q)}
  c.save();c.translate(X,Y);c.rotate(miring);const n=SUB.length
  for(const [i,h] of SUB.entries()){const m=pantul(a-.018*Math.abs(i-(n-1)/2),1.7,9),hilang=1-halus(.05+.018*Math.min(i,n-1-i),.24+.022*Math.min(i,n-1-i),b),l=1+.05*sin(PI*u01(.62+i*.045,.86+i*.045,a));tempel(c,h.o,h.x*s,-14*sin(PI*u01(.62+i*.045,.90+i*.045,a))-34*(1-hilang),s*m*hilang*l,0)}
  c.restore()
 }
 // "Terima Kasih!": melengkung di langit kanan atas, tiap huruf mengembang bergantian
 if(t>T.kasih)for(const [i,h] of KASIH.entries()){const q=t-T.kasih-i*T.jeda;if(q<=0)continue;const R=1500,s=pantul(q,2.1,9.5),r=h.x/R,x=1372+R*sin(r),y=196+R*(1-cos(r))+26*(1-halus(0,.22,q))+2.5*sin(t*2.6+i*.45);tempel(c,h.o,x,y,s,r)}
}
