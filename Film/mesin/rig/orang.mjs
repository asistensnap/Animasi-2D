// Adit dan Nara di atas rangka lentur, dengan wajah bergaya anime.
import {loadImage} from '../../../scripts/bidik/world.mjs'
import {makeAdit} from '../../../Animation/Adit/Full-Body/cast/adit.js'
import {makeNara} from './nara.mjs'
import {kit,lentur,ink} from './kuas.mjs'
import * as BA from './baju-adit.mjs'
import * as BN from './baju-nara.mjs'
import {rangka,lengan,lengkungLengan,lengkungKaki,sepatu,betis,leher,TENGAH} from './badan.mjs'
import {permukaan,wajahAnime,alisAnime,kulitAnime,bayangEfek} from './anime.mjs'
import {orangYati} from './yati.mjs'

const lama=[makeAdit(await loadImage('assets/characters/karakter_a/atlas-adit.png')),makeNara()]
const kecilkan=c=>{c.translate(0,53.94);c.scale(1,.907)}

const ADIT={nama:'ADIT',pel:316,dada:186,hipX:26,hipY:321.5,lututR:[35,454],mataR:[45.5,578],kakiX:36,mata:578,paha:132.8,betis:124.6,bola:26,tumit:14,
 bahuX:59,bahuY:176,sikuR:[68,263],lengan:87.5,hasta:84,leherY:147,kepalaY:133,tebal:26,ujungBaju:320,sambung:[-14,26],
 warna:{kulit:'#e6a06d',bayang:'#c67c50',gelap:'#ad6240',garis:'#372125',lipatan:'#af6945'},
 langkah:188,pegasJalan:1,zoom:.95,mukaY:92,teduh:0,
 sepatu:{warna:'#434148',bayang:'#302e34',sol:'#ece6da',ujung:'#ebe6de',tali:'#eee8df'}}
const NARA={nama:'NARA',pel:316,dada:180,hipX:26,hipY:321.5,lututR:[35,454],mataR:[45.5,578],kakiX:32,mata:578,paha:132.8,betis:124.6,bola:25,tumit:13,
 bahuX:48,bahuY:167,sikuR:[69,252],lengan:87.5,hasta:82,leherY:138,kepalaY:132,tebal:24,ujungBaju:290,sambung:[-14,24],lebarBadan:()=>53,
 jariLengan:[12.4,11.6,10.6,11.4,8.4,6.6],tangan:.94,telapak:9.2,tebalJari:.9,
 warna:{kulit:'#f1ad7f',bayang:'#d68a5e',gelap:'#c27147',garis:'#372125',lipatan:'#b56344'},
 langkah:178,pegasJalan:.95,zoom:.95,mukaY:92,
 sepatu:{warna:'#efe3d0',bayang:'#d8c3a2',sol:'#fbf5ea',ujung:'#fff9f0',tali:'#fffdf6',strip:'#74835e'}}

// Rancangan wajah anime. Titik nol di garis mata. Rambut, telinga dan kucir memakai gambar lama.
const RUPA=[
 {A:27,Z:24,lebar:1.0,garis:'#372125',lipatan:'#8a4a30',kulit:['#eaa673','#cf7f55','#f3ba8a'],dahi:-15,rona:.16,pipi:[14.5,11,8],hidung:12.4,mulut:[.86,21.4],
  mata:{x:11.7,y:.6,a:8.1,h:7.6,iris:.62,irisT:.88,tebal:1.9,warna:['#25120f','#6a3c22','#c98946'],lipatan:'#a0603f',dagu:31},alis:{y:1.62,t:2.5,warna:'#241c1f'},kacamata:true},
 {A:27,Z:24,lebar:.98,garis:'#3b2320',lipatan:'#a8583c',kulit:['#f7bd92','#e08f68','#fccfa8'],dahi:-13,rona:.40,pipi:[14.5,10.5,8.5],hidung:12,mulut:[.78,20.8],
  mata:{x:11.6,y:.4,a:8.6,h:9.2,iris:.64,irisT:.88,tebal:2,bulu:true,warna:['#3a1b1c','#8a4a2c','#eaa75c'],lipatan:'#b9694c',dagu:31},alis:{y:1.52,t:1.9,warna:'#3a2624'}}
]
const KEPALA=1.27
function kacamata(c,D,w,P){
 const {shape,line,flat,frame}=kit(c),M=D.mata,a=M.a*1.22,h=M.h*1.18,kilat=(w.tanda==='kilat')
 const pusat=[]
 for(const s of [-1,1]){
  const [x,y]=P.q(s*M.x,M.y+.6,1.08),sx=Math.max(.36,P.lebar(s*M.x,M.y,1.08));pusat.push([x,y,sx])
  frame(x,y,0,()=>{
   const d='M'+(-a)+' '+(-h*.62)+'Q'+(-a)+' '+(-h*.92)+' '+(-a*.7)+' '+(-h*.94)+'Q0 '+(-h*1.0)+' '+(a*.72)+' '+(-h*.94)+'Q'+(a*1.04)+' '+(-h*.92)+' '+(a*1.03)+' '+(-h*.55)+'L'+(a*.94)+' '+(h*.55)+'Q'+(a*.88)+' '+(h*.96)+' '+(a*.52)+' '+(h*.97)+'L'+(-a*.52)+' '+(h*.97)+'Q'+(-a*.9)+' '+(h*.95)+' '+(-a*.94)+' '+(h*.5)+'Z'
   shape(d,kilat?'#f4fbff':'#ffffff12','#2b1f22',1.35)
   if(kilat)flat('M'+(-a*.5)+' '+(h*.9)+'L'+(a*.1)+' '+(-h*.9)+'H'+(a*.5)+'L'+(-a*.1)+' '+(h*.9)+'Z','#bfe0f2')
   else line('M'+(-a*.70)+' '+(-h*.52)+'l'+(a*.30)+' '+(-h*.24)+'M'+(-a*.66)+' '+(-h*.18)+'l'+(a*.62)+' '+(-h*.50),'#ffffff9c',1)
  },s*sx,1)
 }
 const [k,r]=pusat;line('M'+(k[0]+a*k[2]*.98)+' '+(k[1]-h*.42)+'Q'+((k[0]+r[0])/2)+' '+(k[1]-h*.62)+' '+(r[0]-a*r[2]*.98)+' '+(r[1]-h*.42),'#2b1f22',1.5)
 const dekat=P.sn>=0?[k,-1]:[r,1];line('M'+(dekat[0][0]+dekat[1]*a*dekat[0][2])+' '+(dekat[0][1]-h*.5)+'L'+(dekat[1]*25.5*P.cs-3*P.sn)+' '+(M.y-.5),'#2b1f22',1.5)
}
function kepalaAnime(c,i,R,p,tahap){
 const pemain=lama[i],h=R.kepala,n=i===1,D=RUPA[i],w={...(p.wajah||{}),t:p.t||0}
 const q=pemain.manual({turn:p.toleh||0,step:0,smile:0,blink:0,nod:0,accent:0}),{v,m}=q
 if(n)v.trail+=p.rambut||0;else v.hairSwing=(p.rambut||0)*9
 const lapis=(pilih,polosan)=>pemain.paint(null,q,{showPhone:false,showWatch:false,layer:(nama,tulang,gambar)=>{if((tulang==='head'||tulang==='fringe')&&pilih.test(nama)){c.save();gambar(c);c.restore()}}})
 c.save();c.translate(...h.titik);c.rotate(h.miring);c.scale(h.titik[2],h.titik[2]);c.translate(-TENGAH,-R.K.kepalaY)
 // Puncak kepala membesar ke atas supaya dagu tetap di atas leher.
 c.translate(326,133);c.scale(KEPALA,KEPALA);c.translate(-326,-104)
 if(tahap==='belakang'){lapis(/Ponytail/);c.restore();return}
 // Letak nol wajah pada kerangka kepala lama
 const M=m.head,[ox,oy]=n?[M[4],M[5]]:[M[0]*326+M[2]*67+M[4],M[1]*326+M[3]*67+M[5]]
 const psi=(p.toleh||0)*.611,P=permukaan(D,psi,(w.bawah||0)*.35)
 const diWajah=f=>{c.save();c.translate(ox,oy);c.rotate(Math.atan2(M[1],M[0]));f();c.restore()}
 let muka
 if(n)lapis(/base|ears/);else{diWajah(()=>{muka=kulitAnime(c,D,w,P)});lapis(/17 Ears/)}
 diWajah(()=>{muka=kulitAnime(c,D,w,P);wajahAnime(c,D,w,P,muka);bayangEfek(c,D,w,P,muka)})
 lapis(n?/bangs/:/24 Hair|25 Curl/)
 diWajah(()=>{alisAnime(c,D,w,P);if(D.kacamata)kacamata(c,D,w,P)})
 c.restore()
}

// Lengan atas dan lengan baju berada di belakang badan. Lengan bawah digambar sekali lagi di depan,
// tepat di tempat yang sama, jadi tidak ada sambungan yang terlihat.
function lapisBelakang(c,R,w,baju){
 for(const k of [0,1])if(!R.dibelakang[k]){lengan(c,R,k,w,{mulai:2,teduh:R.K.teduh??4});baju(k)}
}
function lapisJauh(c,R,w,baju){
 for(const k of [0,1])if(R.dibelakang[k]){lengan(c,R,k,w,{mulai:2,teduh:R.K.teduh??4});baju(k)}
}
function lapisDepan(c,R,w,baju){
 for(const k of [0,1]){
  if(R.dibelakang[k])continue
  if(R.maju[k]){lengan(c,R,k,w,{mulai:2,teduh:R.K.teduh??4});baju(k);lengan(c,R,k,w,{mulai:7})}
  else lengan(c,R,k,w,{mulai:5,teduh:R.lurus[k]?R.K.teduh??2:0})
 }
}
function gambarAdit(c,R,p,o){
 const j=R.urutKaki,w=ADIT.warna,v={tie:p.dasi||0,shift:0}
 const lenganBaju=k=>lentur(c,lengkungLengan(R,k),()=>{c.translate(0,30);BA.sleeve(c,k===0)})
 lapisJauh(c,R,w,lenganBaju)
 if(!o.bust){
  for(const k of j){sepatu(c,R,k,ADIT.sepatu);lentur(c,lengkungKaki(R,k),()=>{kecilkan(c);BA.denim(c,3,k===0);BA.denim(c,4,k===0)})}
  lentur(c,R.badan,()=>{kecilkan(c);BA.denim(c,5)})
 }
 lapisBelakang(c,R,w,lenganBaju)
 lentur(c,R.badan,()=>kit(c).flat('M297 150Q300 132 326 131Q352 132 355 150L350 186H302Z','#2c404f'))
 leher(c,R,w,{lebar:[15.2,19]})
 lentur(c,R.badan,()=>{c.translate(0,30);BA.overshirt(c,v)})
 kepalaAnime(c,0,R,p,'depan')
 o.sebelumTangan?.(R)
 lapisDepan(c,R,w,lenganBaju)
}
function gambarNara(c,R,p,o){
 const w=NARA.warna,v={yaw:p.toleh||0,lip:p.wajah?.lip||[0,6,0,0,0]}
 const er=k=>[TENGAH+(k?1:-1)*NARA.sikuR[0],NARA.sikuR[1]]
 const lenganBaju=k=>lentur(c,lengkungLengan(R,k),()=>BN.sleeve(c,[TENGAH+(k?48:-48),167],er(k),k===0))
 kepalaAnime(c,1,R,p,'belakang')
 lapisJauh(c,R,w,lenganBaju)
 if(!o.bust){
  for(const k of R.urutKaki){
   betis(c,R,k,{kulit:'#fcf1e4',bayang:'#e3cfc0',garis:ink},.34,11.5,10)
   sepatu(c,R,k,NARA.sepatu)
   lentur(c,lengkungKaki(R,k),()=>{kecilkan(c);BN.pants(c,'shin',k===0,v);BN.pants(c,'thigh',k===0,v)})
  }
  lentur(c,R.badan,()=>{kecilkan(c);BN.pants(c,'waist',0,v)})
 }
 lapisBelakang(c,R,w,lenganBaju)
 leher(c,R,w,{lebar:[11.6,13.4]})
 lentur(c,R.badan,()=>{
  c.save();c.translate(TENGAH,30);BN.tee(c,v,'tee');BN.tee(c,v,'daisy');c.restore()
  kecilkan(c);BN.pants(c,'belt',0,v)
 })
 kepalaAnime(c,1,R,p,'depan')
 o.sebelumTangan?.(R)
 lapisDepan(c,R,w,lenganBaju)
}
export const ORANG=[{K:ADIT,gambar:gambarAdit},{K:NARA,gambar:gambarNara},orangYati]

// c sudah berada di koordinat tubuh: tengah badan x 326, telapak kaki y 620.
export function gambarOrang(c,orang,p,o={}){
 const {K,gambar}=orang,R=rangka(K,p),y=p.cyaw||0
 R.urutKaki=R.A[0][2]+R.H[0][2]*2>R.A[1][2]+R.H[1][2]*2?[1,0]:[0,1]
 R.dibelakang=[0,1].map(k=>(k?y>.3:y<-.3)&&R.W[k][2]-R.S[k][2]<30&&R.W[k][1]>R.E[k][1]-10)
 R.lurus=[0,1].map(k=>Math.hypot(R.E2[k][0]-R.S2[k][0],R.E2[k][1]-R.S2[k][1])>.84*K.lengan)
 R.maju=[0,1].map(k=>R.E[k][2]-R.S[k][2]>38)
 gambar(c,R,p,o)
 return R
}
