// Latar dan tanda khas anime: garis fokus, kilau, api, hati, petir, suram, keringat, urat, uap, zzz.
import {kit,rect,glow,sin,cos,PI,min,max,abs,R} from '../../scripts/bidik/world.mjs'
import {bentukHati,kilau} from './rig/anime.mjs'
const acak=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)}
const n1=v=>v.toFixed(1)

function garisFokus(c,t,warna='#fff8e6',alpha=.8,dalam=350){
 const n=Math.floor(t*12),{flat}=kit(c)
 c.save();c.globalAlpha*=alpha
 let d=''
 for(let i=0;i<58;i++){
  const a=i/58*2*PI+.05*sin(i*7.3+n*2.1),r=dalam+110*abs(sin(i*5.1+n*1.7)),w=.007+.017*abs(sin(i*3.7+n))
  d+='M'+n1(640+r*1.25*cos(a))+' '+n1(330+r*sin(a))+'L'+n1(640+1300*cos(a-w))+' '+n1(330+1300*sin(a-w))+'L'+n1(640+1300*cos(a+w))+' '+n1(330+1300*sin(a+w))+'Z'
 }
 flat(d,warna);c.restore()
}
export function latarAnime(c,jenis,t,d,arah=1){
 const {flat,line,dot}=kit(c),masuk=R(d,0,.14)
 if(!jenis)return
 if(jenis==='garis')return garisFokus(c,t)
 c.save();c.globalAlpha=masuk
 const latar=(...w)=>{const g=c.createLinearGradient(0,0,0,720);w.forEach((x,i)=>g.addColorStop(i/(w.length-1),x));rect(c,-200,-200,1680,1120,g)}
 switch(jenis){
 case 'kilau':
  latar('#ffd9e8','#ffe9cf','#d9efff');glow(c,640,320,620,'#fffdf2e0')
  for(let i=0;i<26;i++){const x=acak(i)*1280,y=(acak(i+40)*760-t*(14+22*acak(i+9))%760+760)%760-20,r=16+44*acak(i+80);dot(x,y,r,r,['#ffffff66','#ffc7dc55','#ffeab055','#c5e6ff55'][i%4])}
  for(let i=0;i<20;i++){const k=max(0,sin(t*3.1+i*2.3))**2,x=acak(i+200)*1280,y=acak(i+240)*640;if(k>.03)flat(kilau(x,y,(14+18*acak(i+7))*k,.13),'#ffffff')}
  break
 case 'hati':
  latar('#ffc4d8','#ff9fc0','#ffd7e4');glow(c,640,330,560,'#fff4f8d8')
  for(let i=0;i<22;i++){const r=14+26*acak(i+3),y=(acak(i+40)*820-t*(48+60*acak(i+9)))%820,x=acak(i)*1280+16*sin(t*2+i);flat(bentukHati(x,(y+820)%820-40,r),['#ff6f9cb0','#ffffffb0','#ff91b4c0'][i%3])}
  break
 case 'suram':
  latar('#28305c','#4c5a8e','#737fae')
  for(let i=0;i<64;i++){const x=i*20.6+6*sin(i*3.1);line('M'+n1(x)+' -10V'+n1(150+190*acak(i)+10*sin(t*2+i)),'#141a3c70',1.2+2*acak(i+5))}
  for(let i=0;i<12;i++){const u=(t*.35+acak(i))%1;dot(acak(i+20)*1280,720*(1-u),3,3,'#aebbe855')}
  break
 case 'petir':{
  latar('#1b1430','#3c2566','#170f28')
  const n=Math.floor(t*9),kilat=d<.12||(d>.32&&d<.38)
  for(const [x0,s] of [[210,1],[1060,-1],[860,1]]){let x=x0,y=-20,p='M'+x+' '+y;for(let k=0;k<9;k++){x+=s*(k%2?-46:64)*(.6+.7*acak(k+x0+n));y+=58+30*acak(k*3+x0);p+='L'+n1(x)+' '+n1(y)}line(p,'#b89cff',9);line(p,'#fffbe6',3.4)}
  garisFokus(c,t,'#e9dcff',.35,400)
  if(kilat)rect(c,-200,-200,1680,1120,'#ffffffe0')
  break
 }
 case 'api':{
  latar('#3a0b10','#a81f14','#ff7a1c');glow(c,640,620,760,'#ffd2558c')
  for(const [warna,tinggi,laju,b] of [['#d9371ad8',430,3.2,0],['#ff7a1ce0',310,4.1,5],['#ffc93ce0',190,5.2,9]]){
   let p='M-60 760';const n=15
   for(let i=0;i<=n;i++){const x=-60+1400*i/n,h=tinggi*(.55+.45*abs(sin(i*2.1+b+t*laju)))*(.75+.25*sin(i*1.3-t*laju*1.4));p+='Q'+n1(x-26)+' '+n1(750-h*.35)+' '+n1(x+14*sin(t*6+i))+' '+n1(750-h)+'Q'+n1(x+30)+' '+n1(750-h*.42)+' '+n1(x+47)+' '+n1(750-h*.12)}
   flat(p+'V760Z',warna)
  }
  for(let i=0;i<24;i++){const u=(t*(.5+.5*acak(i))+acak(i+4))%1;dot(acak(i+9)*1280+30*sin(t*4+i),740-720*u,3.4*(1-u)+1,3.4*(1-u)+1,'#ffe08ae0')}
  break
 }
 case 'cepat':{
  latar('#ff8a1f','#ffc53d','#ff6b2b')
  let p='';for(let i=0;i<54;i++){const y=acak(i)*740-10,l=260+620*acak(i+60),x=((acak(i+30)*2200+arah*t*(2600+1500*acak(i+2)))%2200+2200)%2200-500,h=1.6+7*acak(i+90);p+='M'+n1(x)+' '+n1(y)+'L'+n1(x+l)+' '+n1(y+h/2)+'L'+n1(x)+' '+n1(y+h)+'Z'}
  flat(p,'#fff6d8b8');glow(c,640,330,520,'#fff3b0b0');break
 }}
 c.restore()
}

// Tanda kartun ditempel pada kepala. c di koordinat tubuh, h = kepala dari rangka.
export function tandaAnime(c,R0,K,p,t){
 const {frame,shape,line,flat,dot}=kit(c),e=p.e,s=p.sejak,a=p.arah,z=(K.ukKepala||1)*1.05,h=R0.kepala.titik,x=h[0],y=h[1]+(K.pusatKepala||-34)
 const luar=36*z*(K.lebarKepala||1)
 if(e.keringat>.3){
  // Satu tetes besar khas anime, ditambah dua tetes kecil yang jatuh.
  const k=R(s,.05,.22)*(1+.05*sin(t*7))
  frame(x-a*luar*.92,y-22*z+3*sin(t*2.4)+7*R(s,.1,1.2),a*.16,()=>shape('M0 -15C2 -6 8.4 -1 8.4 5C8.4 11 4.6 14 0 14C-4.6 14 -8.4 11 -8.4 5C-8.4 -1 -2 -6 0 -15Z','#a9dcf6e8','#3f7ba3',1.1),z*k*.82,z*k*.82)
  frame(x-a*luar*.92,y-22*z+3*sin(t*2.4)+7*R(s,.1,1.2),a*.16,()=>line('M-4 5Q-3.6 9 -.6 10','#ffffff',1.7),z*k*.82,z*k*.82)
  for(const [j,mulai] of [[0,.2],[1,.75]]){const u=((s-mulai)%1.5+1.5)%1.5/1.5;if(s<mulai)continue;c.save();c.globalAlpha=min(1,(1-u)*2.2)*min(1,u*9);frame(x+a*(luar*.95+j*5*z),y+(-20+j*14+u*32)*z,-a*.12,()=>shape('M0 -7Q5 0 4.4 3.4Q3.6 7 0 7Q-3.6 7 -4.4 3.4Q-5 0 0 -7Z','#b8e2f6','#3f7ba3',.8),z*.8,z*.8);c.restore()}
 }
 if(e.urat>.3)frame(x+a*-luar*.72,y-31*z,.1*sin(s*9),()=>{const k=R(s,0,.14)*(1+.10*sin(s*18));c.scale(k,k);line('M-8 -2.8Q-2.8 -2.8 -2.8 -8M8 -2.8Q2.8 -2.8 2.8 -8M-8 2.8Q-2.8 2.8 -2.8 8M8 2.8Q2.8 2.8 2.8 8','#d8322f',2.7)},z,z)
 switch(p.tanda){
 case 'uap':for(const k of [-1,1])for(let j=0;j<2;j++){const u=(t*1.5+j*.5)%1,r=(4+7*u)*z;c.save();c.globalAlpha=min(1,(1-u)*2);frame(x+k*(luar*1.02+20*u*z),y+(2-15*u)*z,0,()=>{for(const [i,v,w] of [[-.5,.1,.7],[.5,.2,.7],[0,-.35,.8]])dot(i*r,v*r,w*r,w*r,'#ffffff','#8d97a5',1);for(const [i,v,w] of [[-.5,.1,.62],[.5,.2,.62],[0,-.35,.72]])dot(i*r,v*r,w*r,w*r,'#ffffff')});c.restore()};break
 case 'zzz':{
  for(let j=0;j<3;j++){const u=(t*.45+j/3)%1,k=(7+9*u)*z;c.save();c.globalAlpha=min(1,u*6)*min(1,(1-u)*2.5);frame(x+a*-(luar*.8+26*u*z),y-(30+42*u)*z,-.15+.2*sin(t*2+j),()=>line('M-.5 -.5H.5L-.5 .5H.5','#5a6fb8',.26),k,k);c.restore()}
  const g=.75+.35*sin(t*2*PI/3.5);dot(x+a*9*z,y+18*z,7.5*z*g,7.5*z*g,'#cfeaffb0','#6b9cc4',.9);dot(x+a*9*z-2.4*z*g,y+18*z-2.6*z*g,1.7*z*g,1.3*z*g,'#ffffff');break
 }
 case 'titik':for(let j=0;j<3;j++){const k=R(s,.25+j*.28,.36+j*.28);if(k)dot(x+a*-luar*1.05+(j-1)*9*z,y-30*z,2.7*z*k,2.7*z*k,'#3b3f52')}break
 case 'pusar':for(let j=0;j<4;j++){const q=t*3.6+j*PI/2,d=sin(q);if(d<-.2)continue;frame(x+cos(q)*31*z,y-38*z+d*7*z,q,()=>shape(kilau(0,0,7.5,.42),'#ffd84a','#a8761a',.9),z*(.8+.2*d),z*(.8+.2*d))}break
 case 'kilat':{const u=(s%2.1)/.45;if(u<1){const k=sin(PI*u);flat(kilau(x+a*13*z,y+3*z,20*z*k,.10),'#ffffff')}break}
 }
}
