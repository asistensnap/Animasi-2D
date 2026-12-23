// Menggambar satu bingkai film. Koordinat dasar 1280 x 720, diperbesar sesuai ukuran keluaran.
import {createRequire} from 'node:module'
import {canvas,kit,rect,glow,scene,atmosphere,sin,cos,PI,min,max,abs,ease,R,P} from '../../scripts/bidik/world.mjs'
import {ORANG,gambarOrang} from './rig/orang.mjs'
import {buatGerak} from './gerak.mjs'
import {tempat,keLayar} from './tempat.mjs'
import {gambarBarang} from './barang.mjs'
import {latarAnime,tandaAnime} from './efek.mjs'
import {photo,pole} from '../../scripts/bidik/props.mjs'
import {courtyard,breeze} from '../../Animation/Adit/Full-Body/src/courtyard.js'
import {FPS,emosi,bicara,lips,mix} from './akting.mjs'
const {Path2D}=createRequire(new URL('../../Animation/Adit/Full-Body/package.json',import.meta.url))('@napi-rs/canvas')

// Halaman sekolah digambar sekali pada ukuran film, lalu disimpan bersama versi kabur untuk gambar dekat.
const kantin={}
function latarKantin(blur){
 if(!kantin.asli){
  const c=canvas(1920,1080)
  c.scale(1.5,1.5);courtyard(c,Path2D);kantin.asli=c.canvas
 }
 if(!blur)return kantin.asli
 if(!kantin[blur]){
  const c=canvas()
  c.filter='blur('+blur+'px)';c.drawImage(kantin.asli,-18,-10,1316,740);c.filter='none'
  kantin[blur]=c.canvas
 }
 return kantin[blur]
}
function latar(c,t,lokasi,zoom,geser=0,blur=0,tinggi=360){
 const {bg}=tempat[lokasi]
 if(bg!=='kantin')return scene(c,t,bg,zoom,geser,blur,tinggi)
 kit(c).frame(640+geser+2*sin(.64*t),360,0,()=>{
  c.translate(-640,-tinggi);c.drawImage(latarKantin(blur),0,0,1280,720)
 },zoom*1.02,zoom*1.02)
 if(!blur)breeze(c,t)
}

export function pelukis(film,rencana){
 const {shot,ucap,gaya:g}=rencana,sikap=buatGerak(rencana,ORANG)

 // Pose dari gerak.mjs ditambah wajah: emosi, bibir, dan gambar mata anime.
 function pose(i,s,fr){
  const p=sikap(i,fr)
  if(!p)return null
  const t=fr/FPS,e=p.e,E=emosi[p.rasa]||{},u=ucap.find(u=>u.tokoh===i&&fr>=u.a&&fr<u.b),w=u?bicara(u,fr-u.a,g):null
  const dasar=e.ketawa>.4?mix(mix(lips.rest,lips.A,.55+.3*sin(16*t)),lips.E,.2):e.kaget>.7?mix(lips.rest,lips.O,.62):undefined
  // Teriak, kaget dan tertawa membuka mulut lebih lebar daripada bicara biasa.
  const lip=(w?(e.ketawa>.4?mix(w.lip,dasar,.6*(1-w.energi)):w.lip):dasar)?.slice()
  if(lip){lip[0]*=1+.55*e.lebar;lip[1]*=1+.22*e.lebar*(1-lip[2])}
  const baru=p.sejak>.05
  return {...p,kaki0:p.kaki[0],kaki1:p.kaki[1],tanda:E.tanda,
   wajah:{senyum:e.senyum,alis:e.alis+.25*(w?.ketuk||0)*g.badan,marah:e.tukik,sendu:e.sendu,kaget:e.kaget*(.78+.22*Math.exp(-p.sejak*4)),ketawa:e.ketawa,malu:e.malu,
    kedip:E.mata&&E.mata!=='kaca'&&E.mata!=='bintang'?0:p.kedip,lirik:p.lirik,bawah:p.bawah,lip,bicara:!!(w&&(w.energi>.02||fr-u.a>2)),
    mata:baru?E.mata:undefined,mulut:baru?E.mulut:undefined,efek:baru?E.efek:undefined,tanda:E.tanda}}
 }
 function badan(c,i,s,p,bust,t){
  const o=ORANG[i],barang=s.pegang[i]
  const R=gambarOrang(c,o,p,{bust,sebelumTangan:barang?R=>gambarBarang(c,R,barang):undefined})
  tandaAnime(c,R,o.K,p,t)
 }
 // Gambar dekat: titik muka tokoh diletakkan di (x,y) layar.
 function dekat(c,i,s,fr,x,y,z){
  const p=pose(i,s,fr),K=ORANG[i].K
  if(!p)return
  c.save();c.translate(x,y);c.scale(z*K.zoom,z*K.zoom);c.translate(-326,-K.mukaY)
  badan(c,i,s,p,z>2.3,fr/FPS);c.restore()
 }
 function bayangan(c,L,p){
  const {dot}=kit(c)
  for(const k of p.kaki){const n=1-min(.6,k.y/40);c.save();c.globalAlpha=.42*n;dot(L.x+k.x*L.z,L.lantai-k.z*L.z*.12+1,40*L.z*n,8*L.z*n,'#1c1420');c.restore()}
  c.save();c.globalAlpha=.24;dot(L.x,L.lantai+1,86*L.z,14*L.z,'#1c1420');c.restore()
 }
 function isi(c,s,fr){
  const t=fr/FPS,d=(fr-s.a)/FPS,u=(fr-s.a)/(s.b-s.a),i=s.fokus??0,sikapI=s.fokus!==undefined&&s.hadir[i]?sikap(i,fr):null
  const arah=sikapI?.arah??1,E=emosi[s.rasa[i]]||{},sendiri=s.lawan===undefined||s.lawan===null
  // Hentakan: gambar membesar cepat lalu tenang, dengan getar kecil.
  const pukul=s.hentak?Math.exp(-d*8):0
  const dorong=1+g.dorong*d*(s.sepi?1.5:1)+.10*pukul
  c.translate(640+9*pukul*sin(d*70),340+7*pukul*cos(d*83));c.scale(dorong,dorong);c.translate(-640,-340)
  switch(s.jenis){
  case 'lebar':{
   latar(c,t,s.lokasi,1.03+(s.pembuka?.02*u:0),s.pembuka?8-16*u:0,0)
   const urut=s.anggota.filter(k=>s.hadir[k]).map(k=>{const p=pose(k,s,fr);return p&&{k,p,L:keLayar(s.lokasi,p.dunia)}}).filter(Boolean).sort((a,b)=>a.L.lantai-b.L.lantai)
   for(const {p,L} of urut)bayangan(c,L,p)
   for(const {k,p,L} of urut){
    p.kam={tinggi:tempat[s.lokasi].H,jarak:p.dunia.D,geser:p.dunia.X}
    c.save();c.translate(L.x,L.lantai);c.scale(L.z,L.z);c.translate(-326,-620);badan(c,k,s,p,false,t);c.restore()
   }
   break
  }
  case 'berdua':{
   latar(c,t,s.lokasi,1.34,0,3)
   const teman=s.anggota.filter(k=>s.hadir[k]),pasangan=teman.length>2?[i,s.lawan??teman.find(k=>k!==i)].sort((a,b)=>s.anggota.indexOf(a)-s.anggota.indexOf(b)):teman
   // Pendengar digambar dulu supaya yang bicara berada di depan.
   for(const k of [...pasangan].sort((a,b)=>(a===i)-(b===i)))dekat(c,k,s,fr,pasangan.length<2?640:pasangan.indexOf(k)?850:428,k===i?232:244,k===i?1.88:1.80)
   break
  }
  case 'dekat':{
   latar(c,t,s.lokasi,1.72,arah*170,7)
   dekat(c,i,s,fr,640-arah*(sendiri?10:62),256,2.72)
   break
  }
  case 'wajah':{
   if(E.latar&&E.latar!=='garis')latarAnime(c,E.latar,t,d,arah)
   else{latar(c,t,s.lokasi,2.1,arah*150,9);latarAnime(c,E.latar,t,d,arah)}
   dekat(c,i,s,fr,640-arah*24,334,4.1)
   break
  }
  case 'sisipan':{
   const masuk=Math.exp(-d*9)
   if(s.apa==='tiang'){
    latar(c,t,'gang',1.5+.05*u,-120,3,250)
    pole(c,612,92-46*u-70*masuk,1.5+.08*u)
   }else if(s.apa==='foto'){
    latar(c,t,s.lokasi,2.1,60,9)
    photo(c,0,640,372,-.05+.12*masuk,1.18+.05*u+.5*masuk)
   }else latar(c,t,s.lokasi==='kantin'?'kantin':s.lokasi,2.3-.12*u,-60+60*u,0,s.lokasi==='kantin'?150:165)
   break
  }
  case 'teks':{
   rect(c,0,0,1280,720,'#0c0b0f')
   const tampil=s.isi.slice(0,max(0,Math.floor((d-.25)*16)+1))
   c.font='700 46px Bahnschrift, Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
   c.fillText(tampil+(t%.66<.33?'▌':' '),640,360)
   break
  }}
 }

 function subtitle(c,fr){
  if(!film.subtitle)return
  const u=ucap.find(u=>fr>=u.a-.08*FPS&&fr<u.b+.2*FPS)
  if(!u)return
  // Paling banyak dua baris pendek. Teks panjang dibagi mengikuti waktu kata.
  const kata=u.teks.split(/\s+/),baris=['']
  for(const k of kata){const uji=(baris.at(-1)+' '+k).trim();if(uji.length>40&&baris.at(-1))baris.push(k);else baris[baris.length-1]=uji}
  let tampil=baris
  if(baris.length>2){
   const hal=Math.ceil(baris.length/2),p=min(hal-1,Math.floor((fr-u.a)/(u.b-u.a)*hal))
   tampil=baris.slice(max(0,p)*2,max(0,p)*2+2)
  }
  c.font='700 35px Bahnschrift, Arial';c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round'
  tampil.forEach((b,k)=>{
   const y=676-(tampil.length-1-k)*42
   c.strokeStyle='#000';c.lineWidth=8.5;c.strokeText(b,640,y);c.fillStyle='#fff';c.fillText(b,640,y)
  })
 }

 return function lukis(c,fr){
  const s=shot.find(s=>fr>=s.a&&fr<s.b)??shot.at(-1)
  c.save()
  rect(c,0,0,1280,720,'#403344')
  c.save();isi(c,s,fr);c.restore()
  if(s.jenis!=='teks'){
   atmosphere(c,fr/FPS,s.lokasi==='pantai'||s.lokasi==='atap')
   if(s.waktu==='malam'){
    c.save();c.globalCompositeOperation='multiply';rect(c,0,0,1280,720,'#5a69a8');c.restore()
    glow(c,s.lokasi==='kantin'?1040:300,s.lokasi==='kantin'?226:230,360,'#ffc56b3d')
   }
  }
  // Pindah tempat dan akhir film memakai gelap singkat. Selain itu selalu potong langsung.
  const d=(fr-s.a)/FPS,akhir=shot.at(-1).b/FPS-fr/FPS
  const gelap=max(s.pindah||fr<FPS?1-R(d,0,.4):0,1-R(akhir,.05,.55))
  if(gelap>0){c.save();c.globalAlpha=gelap;rect(c,0,0,1280,720,'#0c0b0f');c.restore()}
  subtitle(c,fr)
  if(film.channel){
   c.font='700 27px Bahnschrift, Arial';c.textAlign='right';c.textBaseline='alphabetic';c.lineJoin='round'
   c.strokeStyle='#000';c.lineWidth=6;c.strokeText(film.channel,1252,46);c.fillStyle='#fff';c.fillText(film.channel,1252,46)
  }
  c.restore()
 }
}
export {canvas}
