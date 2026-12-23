// Wajah bergaya anime untuk semua tokoh: mata besar berkilau, mulut lentur, air mata, dan mata khusus
// (hati, bintang, pusaran, silang). Digambar pada permukaan bulat supaya benar saat menoleh.
import {kit,lerp,sat,ink,jalur as polos} from './kuas.mjs'
import {lips} from '../../../Animation/Adit/Full-Body/cast/speech.js'
import {pipiMerah} from './wajah.mjs'
const {sin,cos,sqrt,max,min,abs,PI}=Math
const n2=v=>v.toFixed(2)

// Titik wajah (u,v) dari depan menjadi titik di layar pada sudut toleh psi dan tunduk phi.
export function permukaan({A,Z},psi,phi=0){
 const cs=cos(psi),sn=sin(psi)
 const q=(u,v,r=1)=>{const f=max(-1,min(1,u/(A*r))),z=sqrt(1-f*f)*Z*r;return [u*cs+z*sn,v+z*sin(phi)*.55,z*cs-u*sn]}
 const lebar=(u,v,r=1)=>(q(u+.8,v,r)[0]-q(u-.8,v,r)[0])/1.6
 const isi=(d,...l)=>{let k=0;const s=l.map(([u,v,r])=>{const a=q(u,v,r);return n2(a[0])+' '+n2(a[1])});return d.replace(/#/g,()=>s[k++])}
 return {q,lebar,isi,cs,sn,psi}
}
const hati=(x,y,r)=>'M'+n2(x)+' '+n2(y+r*.9)+'C'+n2(x-r*1.5)+' '+n2(y-r*.1)+' '+n2(x-r*.9)+' '+n2(y-r*1.15)+' '+n2(x)+' '+n2(y-r*.42)+'C'+n2(x+r*.9)+' '+n2(y-r*1.15)+' '+n2(x+r*1.5)+' '+n2(y-r*.1)+' '+n2(x)+' '+n2(y+r*.9)+'Z'
export const bentukHati=hati
export const kilau=(x,y,r,k=.16)=>{let d='';for(let i=0;i<8;i++){const a=i*PI/4,l=i%2?r*k:r;d+=(i?'L':'M')+n2(x+l*sin(a))+' '+n2(y-l*cos(a))}return d+'Z'}

// Satu mata. Sumbu x positif selalu ke arah luar wajah.
function satuMata(c,s,M,w,b){
 const {shape,flat,line,dot,clip,grad}=kit(c),{a,h}=M,t=w.t||0,jenis=w.mata||''
 const garis=M.garis||'#2a1a20',tb=M.tebal||2,sy=w.senyum||0
 const bulu=(y,arah=1)=>{if(M.bulu)line('M'+n2(a*.78)+' '+n2(y)+'l'+n2(a*.30)+' '+n2(-h*.16*arah)+'M'+n2(a*.60)+' '+n2(y-h*.16*arah)+'l'+n2(a*.26)+' '+n2(-h*.22*arah),garis,1)}
 switch(jenis){
 case 'silang':line('M'+n2(a*.86)+' '+n2(-h*.58)+'L'+n2(-a*.62)+' '+n2(h*.04)+'L'+n2(a*.86)+' '+n2(h*.62),garis,tb*1.15);return
 case 'lengkung':line('M'+n2(-a*.92)+' '+n2(h*.34)+'Q0 '+n2(-h*1.12)+' '+n2(a*.95)+' '+n2(h*.30),garis,tb*1.2);bulu(h*.05);return
 case 'pejam':line('M'+n2(-a*.90)+' '+n2(h*.02)+'Q0 '+n2(h*.86)+' '+n2(a*.94)+' '+n2(-h*.02),garis,tb*1.15);bulu(h*.34,-1);return
 case 'segaris':line('M'+n2(-a*.8)+' '+n2(h*.1)+'L'+n2(a*.86)+' '+n2(h*.06),garis,tb*1.1);return
 case 'titik':dot(0,h*.05,a*.24,h*.27,garis);return
 case 'putih':dot(0,0,a*1.02,h*1.02*(1-.9*(w.kedip||0)),'#fffdf8',garis,1.5);if(M.pupilPutih!==false)dot(0,0,a*.10,h*.10,garis);return
 case 'pusar':{
  dot(0,0,a*1.0,h*.98,'#fffdf8',garis,1.5)
  let d='';for(let i=0;i<=46;i++){const k=i/46,r=k*.84,q=k*PI*5.2+t*5*s;d+=(i?'L':'M')+n2(a*r*cos(q))+' '+n2(h*r*sin(q))}
  line(d,garis,1.25);return
 }
 case 'hati':{const k=1+.10*sin(t*9);shape(hati(0,h*.06,a*.86*k),'#f0476c','#8c1f3c',1.1);flat(hati(-a*.02,h*.02,a*.60*k),'#ff7d97');dot(-a*.34*s,-h*.34,a*.17,h*.17,'#fff');return}
 }
 if(b<.13){line('M'+n2(-a*.90)+' '+n2(h*.14)+'Q0 '+n2(h*.74)+' '+n2(a*.94)+' '+n2(h*.06),garis,tb*1.1);bulu(h*.34,-1);return}
 const m=max(0,w.marah||0),se=max(0,w.sendu||0),H=h*b
 // Kelopak atas miring ke dalam saat marah, miring ke luar saat sedih.
 const dl=h*(.40*m-.10*se),lu=h*(.34*se-.05*m),bawah=h*(1-.26*sat(sy)-.10*m)
 const p1=[-a*.94,h*.16+dl*.25],p2=[a*.98,-h*.06*b+lu*.8]
 const atas='C'+n2(-a*.86)+' '+n2(-.70*H+dl)+' '+n2(-a*.40)+' '+n2(-1.04*H+dl*.85)+' '+n2(a*.12)+' '+n2(-1.0*H+dl*.35+lu*.4)+'C'+n2(a*.62)+' '+n2(-.96*H+lu*.8)+' '+n2(a*.92)+' '+n2(-.56*H+lu)+' '+n2(p2[0])+' '+n2(p2[1])
 const mata='M'+n2(p1[0])+' '+n2(p1[1])+atas+'C'+n2(a*.92)+' '+n2(bawah*.62)+' '+n2(a*.50)+' '+n2(bawah*.97)+' 0 '+n2(bawah*.98)+'C'+n2(-a*.52)+' '+n2(bawah*.98)+' '+n2(-a*.84)+' '+n2(bawah*.64)+' '+n2(p1[0])+' '+n2(p1[1])+'Z'
 flat(mata,'#fffcf6')
 clip(mata,()=>{
  const kc=jenis==='kosong'?.80:1-.30*sat(w.kaget||0),getar=jenis==='kaca'?.05*a*sin(t*21):0
  const gx=max(-a*.42,min(a*.42,(w.lirik||0)*s*a*.30))+getar,gy=h*(.02+.22*(w.bawah||0)),rx=a*(M.iris||.64)*kc,ry=h*(M.irisT||.86)*kc
  const [w0,w1,w2]=M.warna
  dot(gx,gy,rx,ry,grad(gy-ry,gy+ry,w0,w1,w2),garis,.9)
  if(jenis==='api'){
   const f=(k,r)=>{const g=.12*sin(t*17+k);return 'M'+n2(gx-r*.8)+' '+n2(gy+r*.9)+'C'+n2(gx-r*1.3)+' '+n2(gy-r*.1)+' '+n2(gx-r*(.35-g))+' '+n2(gy-r*.3)+' '+n2(gx+r*g)+' '+n2(gy-r*1.35)+'C'+n2(gx+r*.5)+' '+n2(gy-r*.5)+' '+n2(gx+r*1.2)+' '+n2(gy-r*.1)+' '+n2(gx+r*.8)+' '+n2(gy+r*.9)+'Q'+n2(gx)+' '+n2(gy+r*1.5)+' '+n2(gx-r*.8)+' '+n2(gy+r*.9)+'Z'}
   flat(f(0,rx*.74),'#ff8a2a');flat(f(2,rx*.42),'#ffe27a')
  }else if(jenis!=='kosong'){
   dot(gx,gy-ry*.04,rx*.44,ry*.48,'#1a1016')
   c.save();c.globalAlpha=.75;dot(gx,gy+ry*.60,rx*.62,ry*.26,w2);c.restore()
  }
  // bayangan kelopak
  c.save();c.globalAlpha=.30;flat('M'+n2(-a*1.1)+' '+n2(-h*1.6)+'H'+n2(a*1.1)+'V'+n2(-H*.42+lu)+'Q0 '+n2(-H*.78+dl*.4)+' '+n2(-a*1.1)+' '+n2(-H*.30+dl)+'Z','#4a2440');c.restore()
  if(jenis!=='kosong'){
   // Cahaya mata selalu dari sisi yang sama di kedua mata.
   const k=jenis==='bintang'||jenis==='kaca'?1.35:1,hx=gx+s*rx*.38
   if(jenis==='bintang'){flat(kilau(hx,gy-ry*.34,rx*.78,.30),'#fff');flat(kilau(gx-s*rx*.46,gy+ry*.42,rx*.42,.3),'#fff')}
   else dot(hx,gy-ry*.42,rx*.32*k,ry*.27*k,'#fff')
   dot(gx-s*rx*.42,gy+ry*.36,rx*.16*k,ry*.13*k,'#ffffffe0')
   if(k>1)dot(gx+s*rx*.40,gy+ry*.52,rx*.15,ry*.11,'#ffffffd0')
  }
  if(jenis==='kaca'){c.save();c.globalAlpha=.72;flat('M'+n2(-a*1.1)+' '+n2(bawah*.52+h*.05*sin(t*8))+'Q0 '+n2(bawah*.74+h*.06*sin(t*8+2))+' '+n2(a*1.1)+' '+n2(bawah*.48)+'V'+n2(h*1.4)+'H'+n2(-a*1.1)+'Z','#c9ecff');c.restore()}
 })
 // bulu mata atas: tipis di dalam, tebal di luar
 const q=tb*(1+.18*m)
 flat('M'+n2(p1[0]-.4)+' '+n2(p1[1]+.6)+atas+'L'+n2(p2[0]+(M.bulu?a*.20:a*.07))+' '+n2(p2[1]-(M.bulu?h*.10:h*.02))+'C'+n2(a*.90)+' '+n2(-.70*H+lu-q*.7)+' '+n2(a*.62)+' '+n2(-1.02*H+lu*.8-q)+' '+n2(a*.12)+' '+n2(-1.0*H+dl*.35+lu*.4-q*.95)+'C'+n2(-a*.44)+' '+n2(-1.04*H+dl*.85-q*.62)+' '+n2(-a*.92)+' '+n2(-.72*H+dl-q*.2)+' '+n2(p1[0]-.4)+' '+n2(p1[1]+.6)+'Z',garis)
 if(M.bulu)flat('M'+n2(a*.80)+' '+n2(-.62*H+lu)+'L'+n2(a*1.22)+' '+n2(-.80*H+lu)+'L'+n2(a*.94)+' '+n2(-.34*H+lu)+'Z',garis)
 line('M'+n2(a*.28)+' '+n2(bawah*.99)+'Q'+n2(a*.72)+' '+n2(bawah*.90)+' '+n2(a*.88)+' '+n2(bawah*.46),garis+'c8',.8)
 line('M'+n2(-a*.46)+' '+n2(-1.16*H+dl*.7-q*.6)+'Q'+n2(a*.2)+' '+n2(-1.30*H+lu*.5-q*.7)+' '+n2(a*.82)+' '+n2(-.92*H+lu-q*.6),M.lipatan||'#a85c42',.62)
}

function airMata(c,s,M,w,t){
 const {flat,line,shape}=kit(c),{a,h}=M,e=w.efek||[]
 if(e.includes('deras')){
  // Air terjun air mata khas komedi anime.
  const l=a*.50,y0=h*.62,y1=M.dagu,g=k=>.7*sin(t*13+k)
  const d='M'+n2(-l)+' '+n2(y0)+'C'+n2(-l*1.25+g(0))+' '+n2(y0+(y1-y0)*.4)+' '+n2(-l*.9+g(2))+' '+n2(y0+(y1-y0)*.7)+' '+n2(-l*1.35)+' '+n2(y1)+'H'+n2(l*1.35)+'C'+n2(l*.95+g(1))+' '+n2(y0+(y1-y0)*.7)+' '+n2(l*1.2+g(3))+' '+n2(y0+(y1-y0)*.4)+' '+n2(l)+' '+n2(y0)+'Z'
  shape(d,'#a5dcfbe8','#4e93c4',.75)
  for(let k=0;k<3;k++){const u=(t*2.2+k/3)%1,y=y0+(y1-y0)*u;line('M'+n2(l*(-.45+.45*k))+' '+n2(y)+'v'+n2(min(h*.7,y1-y)),'#fffffff0',1)}
 }
 if(e.includes('tetes')){
  const u=(t*.55+(s>0?0:.45))%1,x=a*.52,y=h*.92+u*u*(M.dagu-h)*.8,r=min(1,u*6)*a*.24
  c.save();c.globalAlpha=min(1,(1-u)*4)
  shape('M'+n2(x)+' '+n2(y-r*1.7)+'C'+n2(x+r*.4)+' '+n2(y-r*.7)+' '+n2(x+r)+' '+n2(y-r*.2)+' '+n2(x+r)+' '+n2(y+r*.3)+'C'+n2(x+r)+' '+n2(y+r*1.3)+' '+n2(x-r)+' '+n2(y+r*1.3)+' '+n2(x-r)+' '+n2(y+r*.3)+'C'+n2(x-r)+' '+n2(y-r*.2)+' '+n2(x-r*.4)+' '+n2(y-r*.7)+' '+n2(x)+' '+n2(y-r*1.7)+'Z','#b6e4fc','#4e93c4',.7);c.restore()
 }
 if(e.includes('sudut')){
  const k=1+.12*sin(t*9);shape('M'+n2(a*.72)+' '+n2(h*.10)+'C'+n2(a*1.5*k)+' '+n2(h*.10)+' '+n2(a*1.55*k)+' '+n2(h*.95)+' '+n2(a*1.05)+' '+n2(h*.90)+'C'+n2(a*.75)+' '+n2(h*.86)+' '+n2(a*.70)+' '+n2(h*.45)+' '+n2(a*.72)+' '+n2(h*.10)+'Z','#c4eafd','#4e93c4',.75);flat('M'+n2(a*1.02)+' '+n2(h*.32)+'q'+n2(a*.22)+' '+n2(h*.12)+' '+n2(a*.12)+' '+n2(h*.30)+'Z','#fff')
 }
}

export function mulutAnime(c,D,w){
 const {shape,flat,line,dot,clip}=kit(c),[h0,lb,bulat,gigi,lidah]=w.lip||lips.rest,m=max(-1.4,min(1.5,w.senyum||0)),t=w.t||0,G=D.garisMulut||'#5b2620'
 // Bentuk khusus dipakai saat tokoh tidak sedang mengucapkan huruf.
 if(!w.bicara)switch(w.mulut){
 case 'kucing':line('M-6 -1.2Q-5.4 2.8 -2.6 2.4Q-.4 2 0 -.4Q.4 2 2.6 2.4Q5.4 2.8 6 -1.2',G,1.15);return
 case 'gelombang':{let d='';for(let i=0;i<=24;i++){const x=-7+14*i/24;d+=(i?'L':'M')+n2(x)+' '+n2(1.1*sin(x*1.55+t*11)+.10*x*x*.35)}line(d,G,1.15);return}
 case 'manyun':line('M-1.8 -2.4Q2.6 -2.8 1.8 -.8Q1.2 .1 -.3 .1Q2.8 .2 2.2 2.2Q1.4 3.6 -1.8 2.8',G,1.1);return
 case 'gigi':case 'seringai':{
  const g=w.mulut==='gigi',d=g?'M-8.6 -1.8Q0 -3.6 8.6 -1.8L7.8 4.2Q0 5.6 -7.8 4.2Z':'M-9 -2.6Q0 .4 9.4 -3.6Q7.6 5.2 .6 5.2Q-6.6 5 -9 -2.6Z'
  shape(d,'#fffaf0',G,1.05);clip(d,()=>{line(g?'M-9 1Q0 .2 9 1':'M-9 1.2Q0 3.2 9 .8',G,.7);for(let x=-6;x<=6;x+=3)line('M'+x+' -5L'+n2(x*.94)+' 6',G+'b0',.6)});return
 }
 case 'teriak':{
  const k=1+.07*sin(t*26),d='M-7.4 -5.4Q0 -8.4 7.4 -5.4C10.2 1 8 '+n2(14*k)+' 0 '+n2(14*k)+'C-8 '+n2(14*k)+' -10.2 1 -7.4 -5.4Z'
  shape(d,'#7c2030',G,1.1);clip(d,()=>{flat('M-10 -9H10V-3.4Q0 -5.4 -10 -3.4Z','#fffaf0');dot(0,13.6*k,6,6.4,'#e9807c');line('M0 8.6v4','#c65f63',.8)});return
 }
 case 'nganga':shape('M-4 -3.4Q0 -5 4 -3.4Q5.4 0 4.2 5.6Q0 8.4 -4.2 5.6Q-5.4 0 -4 -3.4Z','#7c2030',G,1);return
 case 'segitiga':{const d='M-6.6 -2.6Q0 -4 6.6 -2.6Q4.6 6.4 0 6.6Q-4.6 6.4 -6.6 -2.6Z';shape(d,'#8a2636',G,1);clip(d,()=>dot(0,6.6,4,3.4,'#ee8a86'));return}
 case 'kecil':line('M-2.4 .4Q0 -1.2 2.4 .4',G,1.1);return
 }
 const h=h0*1.35,x=lb*(.92+.10*m),sudut=-1.7*m*(1-bulat*.7)
 if(h<.55){line('M'+n2(-x*.92)+' '+n2(sudut)+'Q0 '+n2(sudut*.2+2.3*m)+' '+n2(x*.92)+' '+n2(sudut-.1),G,1.1);if(m>.5)line('M'+n2(-x*.98)+' '+n2(sudut-.8)+'l-.7 1.2M'+n2(x*.98)+' '+n2(sudut-.9)+'l.7 1.2',G,.8);return}
 const top=-h*.30-.2+.5*m,low=h*.86,cx=x*(.62+.42*bulat)
 const d='M'+n2(-x)+' '+n2(sudut)+'C'+n2(-cx)+' '+n2(top)+' '+n2(-cx*.5)+' '+n2(top)+' 0 '+n2(top+.25*m)+'C'+n2(cx*.5)+' '+n2(top)+' '+n2(cx)+' '+n2(top)+' '+n2(x)+' '+n2(sudut)+'C'+n2(cx)+' '+n2(low)+' '+n2(cx*.6)+' '+n2(low)+' 0 '+n2(low)+'C'+n2(-cx*.6)+' '+n2(low)+' '+n2(-cx)+' '+n2(low)+' '+n2(-x)+' '+n2(sudut)+'Z'
 shape(d,'#7c2030',G,.95)
 clip(d,()=>{
  if(gigi>.02)flat('M-14 -9H14V'+n2(top+min(2,h*.42)*gigi)+'Q0 '+n2(top+min(2,h*.42)*gigi+.7)+' -14 '+n2(top+min(2,h*.42)*gigi)+'Z','#fffaf0')
  if(lidah>.02)dot(0,low+.8,x*.72,min(h*.62,4)*min(1.3,lidah+.25),'#ea827e')
 })
 line(d,G,.8)
}

// Bagian wajah selain rambut. D = rancangan tokoh, w = nilai ekspresi.
export function wajahAnime(c,D,w,P,klip){
 const {line,flat,frame,dot}=kit(c),{q,lebar,isi,sn}=P,M=D.mata,t=w.t||0,e=w.efek||[]
 const dalam=f=>{c.save();const l=c.lentur;c.lentur=null;c.clip(polos(c,klip));c.lentur=l;f();c.restore()}
 // pipi
 dalam(()=>{
  const dasar=(D.rona||.25)+.75*(w.malu||0)+.18*sat(w.marah||0)
  for(const s of [-1,1]){const p=q(s*D.pipi[0],D.pipi[1]),r=D.pipi[2];c.save();c.globalAlpha=min(1,dasar)*sat(.3+p[2]/(D.Z*.8));const g=c.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,'#ee6a62b0');g.addColorStop(1,'#ee6a6200');c.fillStyle=g;c.fillRect(p[0]-r,p[1]-r,2*r,2*r);c.restore()}
  if((w.malu||0)>.2){const p=q(0,D.pipi[1]-.5);pipiMerah(c,p[0],p[1],D.pipi[0]*P.cs,sn*.3,min(1,w.malu))}
 })
 // hidung kecil
 if(D.hidung){const [x,y]=q(0,D.hidung,1.26),k=sn>=0?1:-1;line('M'+n2(x-.5*k)+' '+n2(y-1.8)+'q'+n2(1.9*k)+' 1.7 '+n2(-.2*k)+' 2.6',D.lipatan,.95);dot(x+1.1,y-2.2,.8,.6,'#fff2dccc')}
 // mulut
 {const [x,y]=q(0,D.mulut[1]+(w.lip?.[0]||0)*.12,1.04);frame(x,y,-.03*sn,()=>mulutAnime(c,D,w),D.mulut[0]*(1-.14*abs(sn)),D.mulut[0])}
 // mata
 dalam(()=>{
  const b=max(0,(1+.24*(w.kaget||0)-.10*max(0,w.marah||0)-.08*(w.sendu||0))*(1-(w.kedip||0)))
  for(const s of [-1,1]){
   const [x,y]=q(s*M.x,M.y),sx=max(.32,lebar(s*M.x,M.y))
   frame(x,y,0,()=>satuMata(c,s,M,w,b),s*sx,1)
  }
 })
 for(const s of [-1,1]){const [x,y]=q(s*M.x,M.y),sx=max(.32,lebar(s*M.x,M.y));frame(x,y,0,()=>airMata(c,s,M,w,t),s*sx,1)}
}
export function alisAnime(c,D,w,P){
 if(D.alis.sendiri)return
 const {flat}=kit(c),M=D.mata,A=D.alis,al=w.alis||0,m=w.marah||0,se=w.sendu||0,ka=w.kaget||0
 const naik=-M.h*(.34*al+.42*ka)+M.h*.10*max(0,m),dl=M.h*(.40*m-.42*se),lu=M.h*(-.16*m+.24*se)
 for(const s of [-1,1]){
  const y=M.y-M.h*A.y+naik
  flat(P.isi('M#Q# #L#Q# #Z',[s*(M.x-M.a*.92),y+dl-A.t*.5],[s*M.x,y-M.h*.30+dl*.4+lu*.2-A.t*.5],[s*(M.x+M.a*1.02),y+lu+M.h*.08],[s*(M.x+M.a*1.02),y+lu+M.h*.12],[s*M.x,y-M.h*.30+dl*.4+lu*.2+A.t*.62],[s*(M.x-M.a*.90),y+dl+A.t*.55]),A.warna)
 }
}
// Bayangan suram biru di dahi, atau bayangan gelap di mata untuk wajah licik.
export function bayangEfek(c,D,w,P,klip){
 const e=w.efek||[];if(!e.includes('suram')&&!e.includes('gelap'))return
 const {line}=kit(c),T=D.mata.y-D.mata.h*2.6,B=e.includes('suram')?D.mulut[1]:D.hidung||D.mulut[1]*.6
 c.save();const l=c.lentur;c.lentur=null;c.clip(polos(c,klip));c.lentur=l
 const g=c.createLinearGradient(0,T,0,B);g.addColorStop(0,e.includes('suram')?'#2f3f80c8':'#241a3ac8');g.addColorStop(.55,e.includes('suram')?'#3f56a070':'#241a3a80');g.addColorStop(1,'#3f56a000')
 c.fillStyle=g;c.fillRect(-90,T-30,180,B-T+30)
 if(e.includes('suram'))for(let i=0;i<9;i++){const x=P.sn*D.A*.5+(i-4)*D.A*.17;line('M'+n2(x)+' '+n2(T)+'v'+n2(D.mata.h*(1.7+.7*sin(i*2.7))),'#25306ac0',.9)}
 c.restore()
}
// Kulit wajah anime: pipi halus, dagu kecil. psi mencampur bentuk depan dan bentuk serong.
export function kulitAnime(c,D,w,P){
 const {shape,flat,clip,grad}=kit(c),u=P.psi/.611,b=min(1.25,abs(u)),dir=u<0?-1:1,turun=(w.lip?.[0]||0)*.30*(D.rahang??1)+(w.mulut==='teriak'&&!w.bicara?4:0)
 const kontur=(a,z)=>{const re=/-?\d+(?:\.\d+)?/g,q=z.match(re);let j=0;return a.replace(re,n=>{const x=Number(n)*(1-b)+Number(q[j])*b;return ' '+n2(j++%2?x+turun*max(0,(x-10)/21):x*dir*(D.lebar||1))+' '})}
 const muka=kontur('M-25 -12 C-25 -32 -14 -40 0 -40 C14 -40 25 -32 25 -12 L24.4 6 C23.6 15 17 22.4 9 28.4 Q3.4 32 0 32 Q-3.4 32 -9 28.4 C-17 22.4 -23.6 15 -24.4 6Z',
  'M-22 -14 C-20 -34 -8 -40 7 -40 C20 -39 27.4 -28 26.6 -9 L25.6 5 C25.4 14 22 21.4 17 27.6 Q13.4 31.4 10.4 31.4 Q7 31.4 1.6 28 C-9 23 -17.6 16 -19.6 5Z')
 shape(muka,grad(-34,31,D.kulit[2],D.kulit[0],D.kulit[0]),D.garis,.95)
 clip(muka,()=>{
  // bayangan rambut di dahi dan bayangan sisi kiri, dua tingkat seperti sel anime
  flat('M-40 -44H40V'+n2(D.dahi+1)+'L22 '+n2(D.dahi-4)+'L14 '+n2(D.dahi+1.5)+'L6 '+n2(D.dahi-3)+'L-3 '+n2(D.dahi+2.5)+'L-12 '+n2(D.dahi-1)+'L-20 '+n2(D.dahi+5)+'L-40 '+n2(D.dahi+8)+'Z',D.kulit[1])
  flat(kontur('M-28 -8 Q-21 12 -14 20 L-3 33 L-32 30Z','M-26 -8 Q-15 13 -8 20 L8 33 L-30 28Z'),D.kulit[1])
 })
 return muka
}
