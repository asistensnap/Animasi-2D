// Bu Yati versi 2D. Digambar baru dari gambar resmi di proyek Baget, bukan potongan gambar.
// Memakai rangka, tangan dan gerak yang sama dengan Adit dan Nara.
import {kit,lentur,ink,halus,lerp,sat} from './kuas.mjs'
import {lengan,lengkungLengan,betis,leher,lambung,garisi,isi,poli,tambah,putarX,putarY,TENGAH,LANTAI} from './badan.mjs'
import {lips} from '../../../Animation/Adit/Full-Body/cast/speech.js'
import {permukaan,wajahAnime,bayangEfek} from './anime.mjs'
const {sin,cos,sqrt,max,min,abs,PI,asin}=Math
const KULIT={kulit:'#eaa87a',bayang:'#d3885a',gelap:'#bd7148',garis:'#3b2320',lipatan:'#b8693f'}
const RAMBUT={dasar:'#6d676c',gelap:'#474247',terang:'#9c959a',putih:'#c4bdc0'}
const BAJU={dasar:'#8d8d49',gelap:'#6c6a35',terang:'#a6a460',garis:'#33331c',bunga:'#f7cdb2',bunga2:'#ef9f76',inti:'#c9683c',kecil:'#e9a23f'}
const ROK={dasar:'#5d4038',gelap:'#462e29',terang:'#735147',garis:'#2a1a18'}

export const YATI={nama:'BU YATI',pel:432,dada:326,hipX:26,hipY:440,lututR:[33,515],mataR:[39,588],kakiX:39,mata:588,paha:75.4,betis:73.4,bola:22,tumit:12,
 bahuX:50,bahuY:303,sikuR:[76,366],lengan:68,hasta:58,leherY:290,kepalaY:246,tebal:46,ujungBaju:460,sambung:[-14,22],
 lebarBadan:Y=>Y<366?lerp(60,57,halus(330,366,Y)):lerp(57,76,halus(366,420,Y)),
 jariLengan:[17.5,16.6,14.8,15.6,11.4,9.0],tangan:.98,telapak:11.6,tebalJari:1.16,panjangJari:.88,
 langkah:104,pegasJalan:.62,zoom:.84,mukaY:240,ukKepala:1.32,pusatKepala:-8,
 warna:KULIT,
 diam:{x:.235,y:.945,z:.12},
 gayaDiam:{lain:'lemas',sebal:'pinggang',marah:'pinggang',curiga:'pinggang',datar:'pinggang'},
 isyarat:{
  pinggang:{utama:{x:.13,y:.60,z:.10,siku:1.5},lain:{x:.13,y:.60,z:.10,siku:1.5}},
  satuPinggang:{lain:{x:.13,y:.60,z:.10,siku:1.5}},
  dada:{utama:{x:-.20,y:.22,z:.44,siku:.6}},perut:{utama:{x:-.12,y:.60,z:.46,siku:.6}},
  dagu:{utama:{x:-.24,y:.13,z:.44,siku:.2},lain:{x:-.12,y:.56,z:.44,siku:.6}},tutup:{utama:{x:-.20,y:-.02,z:.46,siku:.3}},
  garuk:{utama:{x:.16,y:-.42,z:.12,siku:.9}},kepal:{utama:{x:.30,y:.74,z:.24,siku:.4},lain:{x:.30,y:.74,z:.24,siku:.4}},
  atas:{utama:{x:.34,y:-.12,z:.40,siku:.1}},
  pipi:{utama:{x:.0,y:.05,z:.44,siku:.4},lain:{x:.0,y:.05,z:.44,siku:.4}},tinju:{utama:{x:.36,y:-.30,z:.26,siku:.3},lain:{x:.20,y:.42,z:.42,siku:.5}}
 }}
// Rancangan wajah anime Bu Yati: mata lebih besar dari gambar resmi, ciri lain tetap.
const RUPA={A:41,Z:38,garis:KULIT.garis,lipatan:KULIT.lipatan,rona:.62,pipi:[25.5,9,12],hidung:0,mulut:[1.42,20.6],rahang:1.2,
 mata:{x:16.6,y:-5.4,a:9.4,h:8.3,iris:.60,irisT:.82,tebal:2.3,warna:['#3a1c12','#7d4420','#d08a3c'],lipatan:KULIT.lipatan,dagu:44},alis:{sendiri:true}}
const px=(x,y)=>[(x-210)*.88,620-(547-y)*.88]

function bunga(c,x,y,r,putar,besar=true){
 const {flat,dot,line}=kit(c),w=besar?BAJU.bunga:BAJU.kecil
 const kelopak=i=>{const a=putar+i*PI*.4,p=(l,b)=>[x+r*(l*cos(a)-b*sin(a)),y+r*(l*sin(a)+b*cos(a))].map(v=>v.toFixed(2)).join(' ');return {p,a}}
 for(let i=0;i<5;i++){const {p}=kelopak(i);flat('M'+p(.08,0)+'C'+p(.25,-.46)+' '+p(.82,-.52)+' '+p(1,-.13)+'L'+p(.9,0)+'L'+p(1,.13)+'C'+p(.82,.52)+' '+p(.25,.46)+' '+p(.08,0)+'Z',w)}
 if(besar){for(let i=0;i<5;i++){const {p}=kelopak(i);flat('M'+p(.05,-.12)+'Q'+p(.42,-.2)+' '+p(.68,0)+'Q'+p(.42,.2)+' '+p(.05,.12)+'Z',BAJU.bunga2+'d8')}dot(x,y,r*.17,r*.17,BAJU.inti)}
 else dot(x,y,r*.24,r*.24,'#b9652a')
}
// Tepi baju bergelombang seperti renda.
function gelombang(a,b,n,dalam){
 let d=''
 const dx=(b[0]-a[0])/n,dy=(b[1]-a[1])/n,l=Math.hypot(dx,dy)||1,nx=-dy/l*dalam,ny=dx/l*dalam
 for(let i=0;i<n;i++){const x=a[0]+dx*i,y=a[1]+dy*i;d+='Q'+(x+dx*.5+nx*2)+' '+(y+dy*.5+ny*2)+' '+(x+dx)+' '+(y+dy)}
 return d
}
const T=TENGAH
function blus(c,R){
 const {flat,shape,line,clip,dot,grad}=kit(c)
 const kiri=T-76,kanan=T+76
 const badan='M'+(T-31)+' 277 C'+(T-46)+' 284 '+(T-58)+' 291 '+(T-61)+' 304 C'+(T-62)+' 320 '+(T-59)+' 334 '+(T-60)+' 344 Q'+(T-57)+' 356 '+(T-57)+' 364 C'+(T-66)+' 384 '+(T-76)+' 404 '+(T-76)+' 424 L'+kiri+' 459'+
  gelombang([kiri,459],[kanan,459],15,-2.6)+'L'+(T+76)+' 424 C'+(T+76)+' 404 '+(T+66)+' 384 '+(T+57)+' 364 Q'+(T+57)+' 356 '+(T+60)+' 344 C'+(T+59)+' 334 '+(T+62)+' 320 '+(T+61)+' 304 C'+(T+58)+' 291 '+(T+46)+' 284 '+(T+31)+' 277'+
  gelombang([T+31,277],[T+1,312],6,3)+gelombang([T-1,312],[T-31,277],6,3)+'Z'
 shape(badan,grad(280,460,'#989852',BAJU.dasar,'#817f41'),BAJU.garis,.95)
 clip(badan,()=>{
  // bayangan sisi kiri, bawah dada dan bawah sabuk
  flat('M'+(T-80)+' 285L'+(T-52)+' 292C'+(T-46)+' 322 '+(T-50)+' 344 '+(T-43)+' 360L'+(T-46)+' 372C'+(T-60)+' 398 '+(T-58)+' 430 '+(T-52)+' 466L'+(T-84)+' 468Z',BAJU.gelap)
  flat('M'+(T-60)+' 346C'+(T-40)+' 356 '+(T-14)+' 354 '+(T-4)+' 345C'+(T+10)+' 355 '+(T+38)+' 356 '+(T+60)+' 344L'+(T+60)+' 361H'+(T-60)+'Z',BAJU.gelap+'b0')
  flat('M'+(T-58)+' 366Q'+T+' 372 '+(T+58)+' 366L'+(T+64)+' 376Q'+T+' 380 '+(T-64)+' 376Z',BAJU.gelap+'a0')
  flat('M'+(T+28)+' 288Q'+(T+50)+' 292 '+(T+56)+' 306Q'+(T+44)+' 302 '+(T+30)+' 300Z',BAJU.terang+'b0')
  flat('M'+(T+52)+' 392Q'+(T+68)+' 410 '+(T+67)+' 440Q'+(T+58)+' 420 '+(T+46)+' 404Z',BAJU.terang+'90')
  for(const [x,y,r,a] of [[172,219,15.5,.2],[252,205,15,.9],[140,181,10,.5],[165,196,8.5,1],[190,275,12,.4],[238,302,13,.1],[171,312,15,.7],[267,322,13,.3],[226,336,12,1.1],[143,345,11.5,.6],[284,352,11,.2],[186,352,9.5,.9],[252,350,8,.4],[268,240,9,.8],[150,248,8.5,.1],[262,276,9,.5],[136,298,8.5,.9],[290,300,8,.2]]){const [u,v]=px(x,y);bunga(c,T+u,v,r*.86,a)}
  for(const [x,y,a] of [[192,196,.2],[228,222,.5],[197,232,.9],[158,232,.3],[244,240,.1],[160,274,.7],[214,300,.2],[196,334,.9],[246,326,.4],[156,328,.2],[272,290,.8],[232,276,.2],[276,350,.5],[160,358,.1],[214,356,.6],[182,180,.4],[270,186,.2]]){const [u,v]=px(x,y);bunga(c,T+u,v,4.3,a,false)}
 })
 // belahan depan, kancing dan renda
 line('M'+(T-4)+' 316L'+(T-3.4)+' 454',BAJU.garis+'b0',.7);line('M'+(T+4.4)+' 316L'+(T+4)+' 454',BAJU.garis+'70',.55)
 for(const y of [320,334,348,381,396,411,426,441]){dot(T+.3,y,2.35,2.35,'#b9744a','#5a3320',.6);dot(T+.9,y-.6,.8,.7,'#e0a273')}
 const renda=(a,b,n,d)=>line('M'+a+gelombang(a,b,n,d),'#b9855a',.75)
 renda([T+33.6,279.4],[T+2,316],6,3);renda([T-2,316],[T-33.6,279.4],6,3);renda([T-75,456.4],[T+75,456.4],15,-2.5)
 // lipatan kain
 line('M'+(T-56)+' 340Q'+(T-44)+' 338 '+(T-38)+' 331M'+(T+56)+' 340Q'+(T+45)+' 338 '+(T+40)+' 332',BAJU.garis+'a0',.7)
 line('M'+(T-50)+' 371Q'+(T-54)+' 384 '+(T-62)+' 394M'+(T+48)+' 371Q'+(T+53)+' 384 '+(T+60)+' 392M'+(T-22)+' 371Q'+(T-24)+' 382 '+(T-29)+' 390M'+(T+20)+' 371Q'+(T+22)+' 380 '+(T+27)+' 388',BAJU.garis+'80',.65)
 // sabuk
 shape('M'+(T-57.4)+' 359.6Q'+T+' 364.6 '+(T+57.4)+' 359.6L'+(T+57.4)+' 366.6Q'+T+' 371.8 '+(T-57.4)+' 366.6Z','#644237',ink,.8)
 line('M'+(T-20)+' 363.4Q'+(T+20)+' 364.8 '+(T+55)+' 361.6','#8f6656',.9)
}
function lenganBlus(c,kanan){
 const {shape,flat,clip,line}=kit(c),s=kanan?1:-1
 c.save();c.translate(T,0);c.scale(s,1)
 const d='M38 288C50 289 60 293 66 303C76 320 88 336 99.5 346'+gelombang([99.5,346],[63,357],5,-2.4)+'C58 344 50 332 44 318Z'
 shape(d,BAJU.dasar,BAJU.garis,.95)
 clip(d,()=>{
  if(kanan){flat('M44 318C52 334 58 346 63 360L76 356C66 344 56 326 50 312Z',BAJU.gelap);flat('M58 296Q72 310 90 338L96 340Q84 318 66 300Z',BAJU.terang+'a0')}
  else flat('M44 318C52 334 58 346 63 360L82 354C70 342 60 326 54 308Z',BAJU.gelap),flat('M62 298L70 308Q82 328 100 348L104 340Z',BAJU.gelap+'90')
  bunga(c,72,322,11,.4+s*.3);bunga(c,86,346,8.5,.9);bunga(c,58,303,6.8,.2);bunga(c,66,344,4,.3,false);bunga(c,84,330,3.8,.7,false);bunga(c,57,322,3.6,.1,false)
 })
 line('M98 343.4'+gelombang([98,343.4],[62.4,354.2],5,-2.4),'#b9855a',.75)
 c.restore()
}
// Rok panjang: atasnya ikut panggul, bawahnya ditarik kedua kaki.
function rok(c,R){
 const {shape,flat,line,clip,grad}=kit(c),A=[0,1].map(j=>{const a=R.A2[j],n=R.N2[j];return [lerp(a[0],n[0],.2),lerp(a[1],n[1],.2),a[2]]})
 const kn=R.N2,tengah=(A[0][0]+A[1][0])/2,dekat=(A[0][2]+A[1][2])/2,sebar=max(70*dekat,abs(A[1][0]-A[0][0])/2+31),kain=(R.p.kain||0)*1.6
 const ubah=(X,Y)=>{
  const q=R.badan(X,min(Y,500)),t=sat((Y-440)/132),u=(X-T)/74,m=sat((u+1)/2)
  const by=lerp(A[0][1],A[1][1],halus(0,1,m)),bx=tengah+u*sebar+kain
  // lutut depan mendorong kain ke luar
  const lutut=halus(.12,.55,t)*(1-halus(.6,1,t)),kx=(kn[0][0]+kn[1][0])/2-(R.H2[0][0]+R.H2[1][0])/2
  const w=halus(0,1,t)
  return [lerp(q[0],bx,w)+lutut*kx*.35,lerp(q[1]+(Y-min(Y,500)),by+(Y-572),w)]
 }
 lentur(c,ubah,()=>{
  const d='M'+(T-73)+' 436L'+(T-75)+' 500L'+(T-73)+' 570Q'+T+' 578 '+(T+73)+' 570L'+(T+75)+' 500L'+(T+73)+' 436Z'
  shape(d,grad(440,575,'#65463d',ROK.dasar,'#54382f'),ROK.garis,.95)
  clip(d,()=>{
   flat('M'+(T-78)+' 430H'+(T-50)+'Q'+(T-56)+' 510 '+(T-49)+' 580H'+(T-80)+'Z',ROK.gelap)
   flat('M'+(T-80)+' 452Q'+T+' 470 '+(T+80)+' 452V474Q'+T+' 486 '+(T-80)+' 474Z',ROK.gelap+'b8')
   flat('M'+(T+44)+' 478Q'+(T+58)+' 520 '+(T+52)+' 572H'+(T+64)+'Q'+(T+70)+' 516 '+(T+58)+' 476Z',ROK.terang+'a8')
   flat('M'+(T-12)+' 486Q'+(T-20)+' 530 '+(T-10)+' 578H'+(T+3)+'Q'+(T-8)+' 530 '+(T-2)+' 488Z',ROK.gelap+'90')
  })
  line('M'+(T+27)+' 462Q'+(T+31)+' 516 '+(T+29)+' 573',ROK.garis,.85);line('M'+(T+29.4)+' 480Q'+(T+33)+' 516 '+(T+31.4)+' 570',ROK.terang,.6)
  line('M'+(T-36)+' 474Q'+(T-41)+' 500 '+(T-38)+' 530M'+(T+50)+' 470Q'+(T+54)+' 488 '+(T+53)+' 504M'+(T-60)+' 470Q'+(T-63)+' 484 '+(T-62)+' 496',ROK.garis+'a0',.65)
  line('M'+(T-71)+' 565.6Q'+T+' 573.6 '+(T+71)+' 565.6',ROK.terang+'90',.7)
 })
}
function sepatuDatar(c,R,j){
 const f=R.kaki[j],A=R.A[j]
 const di=(x,y,z)=>R.proj(tambah(A,putarY(putarX([x,y,z],f.pitch),f.yaw)))
 const bola=(x,y,z,rx,ry=rx)=>{const [a,b,k]=di(x,y,z);return Array.from({length:28},(_,i)=>[a+rx*k*cos(i*PI/14),b+ry*k*sin(i*PI/14)])}
 const D=LANTAI-YATI.mata
 const sol=lambung([...bola(0,D-2.8,-10,10.6,2.8),...bola(0,D-2.8,17,13.2,2.8),...bola(0,D-2.8,28,11,2.8)])
 const atas=lambung([...bola(0,D-17,-9,10,4),...bola(0,D-9,-10,10.6,7),...bola(0,D-12,14,12.6,8),...bola(0,D-8.6,28,10.4,7)])
 garisi(c,sol,ink,1.8);isi(c,sol,'#35241f');garisi(c,atas,ink,1.8);isi(c,atas,'#6a4a3f')
 c.save();poli(c,atas);c.clip()
 isi(c,lambung([...bola(-9,D-12,-8,6),...bola(-11,D-7,18,6),...bola(-8,D-5,30,5)]),'#4c332b')
 const buka=lambung([...bola(0,D-19,-6,9,4.6),...bola(0,D-17.5,10,8.2,5)]);garisi(c,buka,ink,1.2);isi(c,buka,KULIT.kulit)
 const [a,b]=di(5,D-14,24);kit(c).line('M'+(a-3)+' '+(b-1)+'Q'+a+' '+(b-2.4)+' '+(a+4)+' '+(b+1),'#a0786a',1.2)
 c.restore()
}

// Kepala digambar pada permukaan bulat, jadi semua bagian ikut bergeser benar saat menoleh atau menunduk.
export function kepalaYati(c,w,p,tahap){
 const {shape,flat,line,dot,frame,clip,grad}=kit(c)
 const psi=(w.toleh||0)*.56,phi=(w.bawah||0)*.26,cs=cos(psi),sn=sin(psi)
 const lebar=v=>v<-10?sqrt(max(.1,1-((v+10)/50)**2))*41:lerp(40.5,30,halus(18,38,v))
 const q=(u,v,r=1)=>{const A=lebar(v)*r,z=sqrt(max(0,1-min(1,(u/A)**2)))*38*r*(v>20?lerp(1,.86,halus(20,38,v)):1);return [u*cs+z*sn,v+z*sin(phi)*.62*(1-abs(v)/90),z*cs-u*sn]}
 const S=(...l)=>l.map(([u,v,r])=>{const a=q(u,v,r);return a[0].toFixed(2)+' '+a[1].toFixed(2)})
 const jalur=(str,l)=>{let k=0;const s=S(...l);return str.replace(/#/g,()=>s[k++])}
 const G=KULIT.garis,bl=-sn*30,bk=-phi*18
 if(tahap==='belakang'){
  // sanggul berada di belakang atas kepala, jadi bergeser berlawanan arah menoleh
  const x=bl*.95-1,y=-68.5+bk
  frame(x,y,(p.rambut||0)*.10,()=>{
   const d='M-19 14C-29 10 -29.5 -5 -21.5 -10.5C-13 -17.4 13 -17.4 21.5 -10.5C29.5 -5 29 10 19 14Q0 19 -19 14Z'
   shape(d,grad(-14,15,'#8a8388',RAMBUT.dasar,'#514b50'),ink,1)
   clip(d,()=>{
    flat('M-31 -8C-22 -4 -17 4 -16 16L-34 18Z',RAMBUT.gelap);flat('M4 -15C14 -13 22 -7 24 2C17 -5 10 -9 2 -11Z',RAMBUT.terang)
    for(let i=-6;i<=6;i++)line('M'+(i*2.2)+' 16C'+(i*4.6)+' 6 '+(i*5)+' -6 '+(i*3.4)+' -16',i%3?RAMBUT.gelap+'a8':RAMBUT.terang+'d0',.62)
   })
   line('M-19 11.6Q0 17 19 11.6',ink,.9)
  })
  // rambut belakang
  shape('M'+(-44+bl*.35)+' 2C'+(-52+bl*.4)+' -26 '+(-34+bl*.35)+' -58 '+(bl*.25)+' -58C'+(34+bl*.35)+' -58 '+(52+bl*.4)+' -26 '+(44+bl*.35)+' 2Q'+(38+bl*.4)+' 18 '+(26+bl*.3)+' 20H'+(-26+bl*.3)+'Q'+(-38+bl*.4)+' 18 '+(-44+bl*.35)+' 2Z',RAMBUT.gelap,ink,1)
  return
 }
 const telinga=s=>{
  const x=s*42.5*cs-7*sn,y=1+phi*-4,sx=s*(1+.35*s*-sn)
  frame(x,y,s*.06,()=>{
   shape('M-4 -9.5C-1 -14 7.6 -12.6 7.4 -4C7.2 3.6 3.6 6.6 2.6 10.4C1.4 13.4 -3.4 12.6 -4 9Z',KULIT.kulit,G,.9)
   flat('M-2.4 -7.6C.4 -10.6 5 -9.4 4.7 -3.8C4.5 1 1.4 3.4 .4 7.4L-2.6 6Z',KULIT.bayang);line('M-1 -6.4C2.6 -8.6 4 -4.6 2 -1.4C1.2 .4 1.8 1.8 .4 3.2',G,.6)
  },sx,1)
 }
 const anting=s=>{const x=s*41.6*cs-7*sn+s*.6,y=15.4;frame(x,y,(p.rambut||0)*.5,()=>{line('M0 -4.4C-5.6 -3 -5.4 5.4 0 5.6C5.4 5.4 5.6 -3 0 -4.4Z','#6b4410',3.1);line('M0 -4.4C-5.6 -3 -5.4 5.4 0 5.6C5.4 5.4 5.6 -3 0 -4.4Z','#e2a62d',1.9);line('M-3.6 -1Q-3.4 3 -.8 4.4','#fbe08a',.8)},.92*(1-.25*abs(sn)),1)}
 const dekat=sn>0?-1:1
 if(abs(sn)>.2){telinga(-dekat);anting(-dekat)}
 // wajah
 const g=sn*3.4,rahang=(w.lip?.[0]||0)*.42
 const muka='M'+(-37+g)+' -24C'+(-41+g*.6)+' -8 '+(-42.5+g*.5)+' 6 '+(-39+g)+' 17C'+(-36+g*1.2)+' 28 '+(-24+g*1.4)+' '+(38+rahang)+' '+(g*1.6)+' '+(38.4+rahang)+'C'+(24+g*1.4)+' '+(38+rahang)+' '+(36+g*1.2)+' 28 '+(39+g)+' 17C'+(42.5+g*.5)+' 6 '+(41+g*.6)+' -8 '+(37+g)+' -24C'+(30+g)+' -52 '+(-30+g)+' -52 '+(-37+g)+' -24Z'
 shape(muka,grad(-40,38,'#efb488',KULIT.kulit,'#e59f70'),G,1)
 clip(muka,()=>{
  flat('M-60 -30L'+(-33+g)+' -26C'+(-33+g)+' -6 '+(-35+g)+' 10 '+(-29+g)+' 22C'+(-22+g)+' 32 '+(-8+g)+' 36 '+(6+g)+' 38L-50 50Z',KULIT.bayang)
  // bayangan rambut di dahi
  flat(jalur('M#C# # #C# # #L#L#Z',[[-37,-14],[-30,-30],[-14,-42],[1,-43.5],[14,-42],[30,-30],[37,-14],[40,-50],[-40,-50]]),KULIT.bayang)
 })
 const m=w.marah||0,se=w.sendu||0,ka=w.kaget||0,al=w.alis||0,sy=w.senyum||0,ket=w.ketawa||0
 const galak=max(-.5,.62+.55*m-.62*se-.45*ka-.66*max(0,sy)-.3*ket)
 // kerut dahi
 const naik=sat(.35*al+.8*ka+.5*se)
 c.save();c.globalAlpha=.35+.5*naik;for(const [v,l] of [[-32,9],[-27.5,12]])line(jalur('M#Q# #',[[-l,v+.6],[0,v-1.6+2*naik*-.5],[l,v+.6]]),KULIT.lipatan,.7);c.restore()
 // koyo di kedua pelipis
 for(const s of [-1,1]){
  const o=[[s*10.5,-30.6],[s*27,-22.4],[s*30,-28.6],[s*14,-37.4]]
  shape(jalur('M#L#L#L#Z',o),'#f6e6cd','#a98a6b',.75);flat(jalur('M#L#L#L#Z',[[s*16,-33.4],[s*21,-25.6],[s*24.4,-27.6],[s*19.4,-34.9]].map(([u,v])=>[u,v])),'#e6cfae')
  line(jalur('M#L#M#L#',[[s*13.6,-31.4],[s*15.4,-35],[s*26,-25],[s*28,-28.8]]),'#cfb48f',.6)
 }

 const mu=max(-1.5,min(1.4,-.62*(1-sat(sy))+sy*(sy>0?.85:1)+.5*ket)),L=w.lip||lips.rest
 // mata, pipi dan mulut memakai mesin anime yang sama dengan tokoh lain
 const P={...permukaan({A:41,Z:38},psi,phi),q},W={...w,senyum:mu,marah:max(0,galak)*.85}
 wajahAnime(c,RUPA,W,P,muka)
 for(const s of [-1,1]){
  if(!W.mata||['kaca','api','bintang','kosong'].includes(W.mata)){
   const k=q(s*15.4,2.8),l=q(s*21,1.6),n=q(s*10,1.4);line('M'+n[0]+' '+n[1]+'Q'+k[0]+' '+(k[1]+2.6)+' '+l[0]+' '+l[1],KULIT.lipatan,.7)
  }
  line(jalur('M#L#M#L#',[[s*27.6,-6.4],[s*30.6,-7.4],[s*27.6,-3.6],[s*30.4,-2.6]]),KULIT.lipatan,.6)
  // alis tebal
  const ny=-3.4*al*(al>0?1:.35)-3.6*ka+.6*max(0,-al),dl=1.9*galak-3.8*se,lr=-1.1*galak+2.2*se
  const y0=-14.6+ny+dl,y1=-20.6+ny*.9-.4*galak,y2=-17+ny*.8+lr
  shape(jalur('M#C# # #C# # #Z',[[s*4.4,y0+2.3],[s*10,y0-.2],[s*17,y1+3.6],[s*28.6,y2],[s*21,y1-1.9],[s*11,y0-5.4],[s*3.8,y0-1.6]]),'#5f575b',ink,.75)
  line(jalur('M#L#M#L#M#L#M#L#',[[s*7,y0+.4],[s*9.4,y0-2.6],[s*11.4,y0-.8],[s*14,y0-3.6],[s*16.4,y1+3.2],[s*19,y1+.6],[s*21,y1+3],[s*23.4,y1+1.2]]),RAMBUT.terang,.6)
 }
 // kerut di antara alis
 c.save();c.globalAlpha=sat(.25+.75*galak);line(jalur('M#Q# #M#Q# #',[[-2.4,-17],[-1.2,-13.4],[-2.8,-9.6],[2.6,-17],[1.4,-13.4],[3,-9.8]]),G,.8);c.restore()

 // hidung bulat menonjol
 {
  const [nx,ny]=q(0,7,1.30),[ax,ay]=q(0,-8,1.06),kembang=.6*sat(m)
  frame(nx,ny,sn*.10,()=>{
   const d='M-5 -6.4C-7 -3.4 -11.4 -2.4 -11 2C-10.6 5.8 -6.6 6.4 -4.4 5.2C-2.4 7.4 2.6 7.4 4.6 5.2C6.8 6.4 10.8 5.8 11 2C11.4 -2.4 7 -3.4 5 -6.4Z'
   flat(d,'#e89a6e');flat('M-10.4 3.4C-8 6.6 -5 5.2 -4.2 4.4C-2 6.6 2.4 6.6 4.4 4.4C6.6 6 9.4 5.4 10.6 3C10 8 5 6.6 4.6 5.6C2.4 8 -2.2 8 -4.4 5.6C-6.6 7.2 -10.4 6.6 -10.4 3.4Z',KULIT.gelap)
   line('M-7.4 -3.2C-11.6 -2 -12 4 -8.6 5.4C-6.8 6 -5.2 5.4 -4.2 4.6C-2 6.9 2.2 6.9 4.4 4.6C5.4 5.4 7 6 8.8 5.4C12 4 11.6 -2 7.6 -3.2',G,.9)
   line('M-6 3.4Q-4.4 2.2 -3 3.5M3.2 3.5Q4.6 2.2 6.2 3.4',G,1);dot(1.8,-2.4,3.1,2,'#f8cba6')
  },.92*(1-.12*abs(sn))*(1+.06*kembang),.88)
  const s=sn>=0?1:-1
  if(abs(sn)>.12)line('M'+(ax+s*3.4)+' '+ay+'Q'+(ax+s*4.6)+' '+(ay+4)+' '+(nx+s*4.6)+' '+(ny-6),G,.8)
 }
 // garis senyum dan mulut
 for(const s of [-1,1])line(jalur('M#Q# #',[[s*11.8,8.4],[s*(16.5+1.2*max(0,sy)),12.4],[s*(17.4+1.4*max(0,sy)),20-1.6*mu]]),KULIT.lipatan,.85)
 for(const s of [-1,1])line(jalur('M#Q# #',[[s*12.6,20.4-1.4*mu],[s*14,21.8-1.6*mu],[s*13.8,23.6-1.4*mu]]),G,.7)
 line(jalur('M#Q# #',[[-9,30.4+rahang],[0,28+rahang],[9,30.4+rahang]]),KULIT.lipatan,.8)
 line('M'+(-22+g)+' '+(33+rahang)+'Q'+(g*1.5)+' '+(41+rahang)+' '+(22+g)+' '+(33+rahang),KULIT.lipatan+'00',.8)

 bayangEfek(c,RUPA,W,P,muka)
 // rambut depan belah tengah
 const atas=[-46+bl*.12,2],pucuk=-57.5+bk*.4
 for(const s of [-1,1]){
  const luar=s*46.5+bl*.22,o=q(s*1.2,-43),a=q(s*15,-40.5),b=q(s*29,-32),d=q(s*36.5,-15,1.02),e=q(s*39,-2,1.02)
  const j='M'+o[0]+' '+o[1]+'C'+a[0]+' '+a[1]+' '+b[0]+' '+b[1]+' '+d[0]+' '+d[1]+'Q'+(d[0]+s*1.6)+' '+(e[1]-4)+' '+e[0]+' '+e[1]+'L'+(luar-s*1.5)+' 1C'+(luar+s*3)+' -26 '+(s*31+bl*.25)+' '+pucuk+' '+(bl*.3)+' '+pucuk+'Z'
  shape(j,s>0?'#79727700':'#0000',null)
  shape(j,grad(-58,2,'#857e83',RAMBUT.dasar,'#585257'),ink,1)
  clip(j,()=>{
   if(s<0)flat('M'+(luar-6)+' 6L'+(luar+9)+' 4C'+(luar+7)+' -20 '+(luar+18)+' -40 '+(bl*.3-6)+' -60L-70 -60Z',RAMBUT.gelap+'c8')
   else flat('M'+(bl*.3+8)+' -54C'+(26+bl*.2)+' -52 '+(38+bl*.2)+' -38 '+(luar-4)+' -14C'+(34+bl*.2)+' -34 '+(22+bl*.2)+' -44 '+(bl*.3+6)+' -48Z',RAMBUT.terang+'c0')
   for(let i=1;i<9;i++){
    const u=i/9,x0=lerp(o[0],bl*.3,u),y0=lerp(o[1],pucuk,u),x2=lerp(e[0],luar-s*1.5,u),y2=lerp(e[1],0,u),x1=lerp(b[0],s*36+bl*.25,u),y1=lerp(b[1]-3,pucuk+7,u)
    line('M'+x0+' '+y0+'C'+lerp(x0,x1,.6)+' '+y0+' '+x1+' '+y1+' '+x2+' '+y2,i%3===1?RAMBUT.putih+'d8':RAMBUT.gelap,i%3===1?.75:.62)
   }
  })
 }
 telinga(dekat);if(abs(sn)<=.2)telinga(-dekat)
 anting(dekat);if(abs(sn)<=.2)anting(-dekat)
}

function gambarYati(c,R,p,o){
 const h=R.kepala,w={...(p.wajah||{}),toleh:p.toleh||0}
 const diKepala=f=>{c.save();c.translate(h.titik[0],h.titik[1]);c.rotate(h.miring);c.scale(h.titik[2],h.titik[2]);c.translate(0,-8);f();c.restore()}
 const baju=k=>lentur(c,lengkungLengan(R,k),()=>lenganBlus(c,k===1))
 diKepala(()=>kepalaYati(c,w,p,'belakang'))
 for(const k of [0,1])if(R.dibelakang[k]){lengan(c,R,k,KULIT,{mulai:2,teduh:5});baju(k)}
 if(!o.bust){
  for(const k of R.urutKaki){sepatuDatar(c,R,k);betis(c,R,k,KULIT,.55,12.8,8.6,16)}
  rok(c,R)
 }
 for(const k of [0,1])if(!R.dibelakang[k]){lengan(c,R,k,KULIT,{mulai:2,teduh:5});baju(k)}
 leher(c,R,KULIT,{lebar:[22,26],atas:6,bawah:-12})
 lentur(c,R.badan,()=>{const {shape,line,flat}=kit(c);flat('M'+(T-31)+' 280L'+(T-22)+' 274H'+(T+22)+'L'+(T+31)+' 280L'+(T+2)+' 320H'+(T-2)+'Z',KULIT.kulit);flat('M'+(T-31)+' 280L'+(T-22)+' 270H'+(T+22)+'L'+(T+30)+' 279Q'+(T+6)+' 297 '+(T-12)+' 300Z',KULIT.bayang);line('M'+(T-24)+' 293Q'+(T-10)+' 299 '+(T-4)+' 305M'+(T+22)+' 294Q'+(T+10)+' 299 '+(T+6)+' 304',KULIT.lipatan,.7)})
 lentur(c,R.badan,()=>blus(c,R))
 diKepala(()=>kepalaYati(c,w,p,'depan'))
 o.sebelumTangan?.(R)
 for(const k of [0,1]){
  if(R.dibelakang[k])continue
  if(R.maju[k]){lengan(c,R,k,KULIT,{mulai:2,teduh:5});baju(k)}
  lengan(c,R,k,KULIT,{mulai:9})
 }
}
export const orangYati={K:YATI,gambar:gambarYati}
