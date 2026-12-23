// Gerak tubuh sepanjang film. Setiap sendi dihitung sebagai pegas: mata lebih dulu, lalu kepala,
// dada, panggul, lengan, pergelangan dan jari. Hasilnya sama di semua pekerja render.
import {emosi,kedip,FPS} from './akting.mjs'
import {letak} from './tempat.mjs'
import {tanganBarang} from './barang.mjs'
const {sin,cos,exp,min,max,abs,PI,hypot,floor,atan2,sign}=Math
export const LANGKAH=60
const DT=1/LANGKAH
const sat=x=>min(1,max(0,x)),mulus=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)},lerp=(a,b,t)=>a+(b-a)*t
const acak=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-floor(s)}

const LEMAS={h:.36,lipat:[.22,.30,.37,.44],jempol:.35,rentang:.12,tekuk:0,lipatJempol:.1}
const TELAPAK={h:-.86,lipat:[.05,.09,.14,.22],jempol:.85,rentang:.75,tekuk:0,lipatJempol:0,tegak:.7}
const TADAH={h:-.62,lipat:[.12,.17,.23,.32],jempol:.8,rentang:.5,tekuk:.25,lipatJempol:0}
const TUNJUK={h:.72,lipat:[.03,.92,.97,1],jempol:.3,rentang:.1,tekuk:0,lipatJempol:.75}
const KEPAL={h:.8,lipat:[1,1,1,1],jempol:.2,rentang:0,tekuk:0,lipatJempol:.9}
const TEMPEL={h:.9,lipat:[.14,.17,.2,.26],jempol:.5,rentang:.3,tekuk:0,lipatJempol:.1}
const diam={x:.072,y:.978,z:.075,siku:0,naik:0,tangan:LEMAS}
// x ke luar badan, y ke bawah, z ke depan, dalam bagian dari panjang lengan. utama = tangan yang bicara.
export const isyarat={
 lemas:{},
 jelas:{utama:{x:.27,y:.44,z:.40,tangan:TADAH}},
 dua:{utama:{x:.29,y:.46,z:.38,tangan:TADAH},lain:{x:.27,y:.52,z:.36,tangan:TADAH}},
 tunjuk:{utama:{x:.50,y:.20,z:.42,tangan:TUNJUK}},
 atas:{utama:{x:.16,y:-.14,z:.36,siku:.1,tangan:{...TUNJUK,h:-.6,tegak:.6}},goyang:1},
 dada:{utama:{x:-.20,y:.30,z:.27,siku:.5,tangan:{...TEMPEL,tekuk:-.15}}},
 dagu:{utama:{x:-.25,y:-.02,z:.34,siku:.1,tangan:{h:.7,lipat:[.25,.75,.85,.9],jempol:.6,rentang:.1,tekuk:.1,lipatJempol:.2}},lain:{x:-.20,y:.56,z:.26,siku:.5,tangan:TEMPEL}},
 pinggang:{utama:{x:.05,y:.69,z:-.02,siku:1.5,tangan:{...TEMPEL,tekuk:-.75}},lain:{x:.05,y:.69,z:-.02,siku:1.5,tangan:{...TEMPEL,tekuk:-.75}}},
 satuPinggang:{utama:{x:.28,y:.40,z:.40,tangan:TADAH},lain:{x:.05,y:.69,z:-.02,siku:1.5,tangan:{...TEMPEL,tekuk:-.75}}},
 kepal:{utama:{x:.10,y:.76,z:.24,siku:.4,naik:4,tangan:KEPAL},lain:{x:.10,y:.76,z:.24,siku:.4,naik:4,tangan:KEPAL}},
 tolak:{utama:{x:.20,y:.13,z:.46,tangan:TELAPAK},lain:{x:.20,y:.20,z:.44,tangan:TELAPAK},goyang:.8},
 terkejut:{utama:{x:.24,y:.12,z:.30,naik:8,siku:.3,tangan:{...TELAPAK,rentang:1}},lain:{x:.22,y:.18,z:.30,naik:8,siku:.3,tangan:{...TELAPAK,rentang:1}}},
 garuk:{utama:{x:.05,y:-.36,z:.03,siku:.9,naik:5,tangan:{h:.8,lipat:[.35,.4,.45,.5],jempol:.3,rentang:.2,tekuk:-.45,lipatJempol:.2}},goyang:.5},
 tutup:{utama:{x:-.17,y:-.09,z:.36,siku:.3,tangan:{h:.8,lipat:[.35,.4,.45,.5],jempol:.3,rentang:.05,tekuk:-.1,lipatJempol:.2}}},
 perut:{utama:{x:-.22,y:.56,z:.26,siku:.5,tangan:TEMPEL}},
 pipi:{utama:{x:-.08,y:-.10,z:.34,siku:.25,naik:4,tangan:{h:.75,lipat:[.5,.55,.6,.66],jempol:.3,rentang:.05,tekuk:-.1,lipatJempol:.4,tegak:.35}},lain:{x:-.08,y:-.10,z:.34,siku:.25,naik:4,tangan:{h:.75,lipat:[.5,.55,.6,.66],jempol:.3,rentang:.05,tekuk:-.1,lipatJempol:.4,tegak:.35}}},
 tinju:{utama:{x:.20,y:-.30,z:.26,siku:.3,naik:7,tangan:{...KEPAL,tegak:.6}},lain:{x:.08,y:.42,z:.36,siku:.5,tangan:KEPAL}},
 bahu:{utama:{x:.33,y:.50,z:.30,naik:11,tangan:TADAH},lain:{x:.33,y:.50,z:.30,naik:11,tangan:TADAH}}
}
// Tokoh bertubuh lain memakai letak tangan sendiri, misalnya tangan di pinggang Bu Yati.
export function isyaratUntuk(K,nama){
 const a=isyarat[nama],b=K.isyarat?.[nama]||{},h={...a}
 for(const k of ['utama','lain'])if(a[k]||b[k])h[k]={...a[k],...b[k]}
 return h
}
export const lenganDiam=K=>({...diam,...K.diam})
// Pilihan isyarat tiap emosi, dipakai bergiliran sepanjang ucapan.
const pilihan={
 biasa:['jelas','lemas','dua','jelas'],senang:['dua','jelas','dada'],manis:['dada','lemas','jelas'],curiga:['dagu','tunjuk','dagu'],
 sindir:['satuPinggang','bahu','satuPinggang'],sebal:['pinggang','satuPinggang'],marah:['tunjuk','kepal','atas'],kaget:['terkejut','dua'],
 panik:['tolak','dua','tolak'],gugup:['garuk','jelas','garuk'],malu:['garuk','lemas'],ngakak:['perut','tunjuk','perut'],
 sedih:['lemas','dada'],bangga:['dada','pinggang'],datar:['lemas'],
 imut:['pipi','lemas'],ngambek:['pinggang','kepal'],ngantuk:['lemas','garuk'],bengong:['lemas'],nangis:['kepal','dua'],terharu:['dada','pipi'],
 putusasa:['garuk','lemas'],syok:['terkejut','tolak'],pusing:['garuk','lemas'],ngamuk:['kepal','atas','tunjuk'],licik:['dagu','bahu'],malas:['bahu','lemas'],
 berbinar:['pipi','dua'],cinta:['pipi','dada'],semangat:['tinju','kepal','atas'],takut:['tolak','pipi']
}
// Sikap badan tiap emosi. condong ke depan, bahu naik, mundur, miring badan.
const sikapBadan={
 biasa:{},senang:{condong:.02,bahu:2},manis:{miring:.05,condong:.03},curiga:{condong:.09,miring:.03},sindir:{miring:-.05,condong:-.03},
 sebal:{condong:-.03,bahu:3},marah:{condong:.13,bahu:5},kaget:{condong:-.13,bahu:9,mundur:9},panik:{condong:.04,bahu:7},gugup:{condong:.05,bahu:4,miring:.05},
 malu:{condong:.07,bahu:3,miring:.06},imut:{miring:.08,bahu:4,condong:.03},ngambek:{condong:-.03,bahu:7},ngantuk:{condong:.10,bahu:-4,miring:.05},bengong:{bahu:-2},
 nangis:{condong:.05,bahu:9},terharu:{condong:.03,bahu:5},putusasa:{condong:.20,bahu:-7},syok:{condong:-.16,bahu:10,mundur:12},pusing:{miring:.09},ngamuk:{condong:.17,bahu:8},
 licik:{condong:.10,bahu:5,miring:.05},malas:{condong:.05,bahu:-5},berbinar:{condong:.07,bahu:6},cinta:{condong:.05,bahu:5,miring:.06},semangat:{condong:.09,bahu:6},takut:{condong:-.08,bahu:10,mundur:8},ngakak:{condong:.02,bahu:4},sedih:{condong:.15,bahu:-4},bangga:{condong:-.08,bahu:2},datar:{}
}
const tetap=new Set(['pipi','tinju','pinggang','satuPinggang','dagu','kepal','garuk','perut'])

// Jalan: kaki yang menapak diam di lantai, badan lewat di atasnya. Satuan fase = satu langkah.
// Langkah per detik: Adit, Nara, Bu Yati.
export const TEMPO_JALAN=[1.95,2,2.25]
const REM=.68
export function rencanaJalan(lama,tempo=TEMPO_JALAN[0]){
 const selesai=max(.9,lama-.55),N=20,cepat=selesai-REM,awal=N-.6-tempo*cepat
 const fase=t=>{
  if(t<=cepat)return awal+tempo*t
  const u=sat((t-cepat)/REM),m=tempo*REM
  return N-.6+.6*(3*u*u-2*u*u*u)+m*(u*u*u-2*u*u+u)
 }
 const tapak=[]
 for(let k=Math.ceil(awal+.6);k<=N;k++)tapak.push((k-.6-awal)/tempo)
 const rapat=cepat+.2/tempo
 return {N,fase,selesai,rapat,tapak:[...tapak,rapat+.46].filter(t=>t>.02)}
}
// Letak satu kaki terhadap badan pada fase tertentu. Hasil: maju (satuan langkah), tinggi, sudut telapak.
function kakiJalan(J,t,ganjil){
 const {N,fase,rapat}=J,f=fase(t)
 const ayun=(a,b,u,kecil=1)=>{
  const p=mulus(0,1,u)*.55+.45*u
  return {s:lerp(a,b,p),y:kecil*(15*sin(PI*min(1,u*1.12))**2*(u<.89?1:0)+7*sin(PI*u)),pitch:u<.5?lerp(-.72,-.35,u*2)*kecil:lerp(-.35,.30,mulus(.5,1,u))*kecil}
 }
 if(N%2!==ganjil&&t>=rapat){
  const u=sat((t-rapat)/.46),q=ayun(N-1,N,u,.75)
  if(u>=1)return {s:N,y:0,pitch:0}
  return {...q,pitch:u<.5?lerp(-.66,-.22,u*2):lerp(-.22,0,u*2-1)}
 }
 let k=floor(f)
 if(((k%2)+2)%2!==ganjil)k--
 // k = tapak terakhir kaki ini di bawah atau di belakang badan
 for(const n of [k+2,k]){
  if(f>=n-.6&&f<=n+.6){
   const u=f-n
   const pitch=n===N&&t>=J.selesai-REM+.12?.30*(1-mulus(-.6,-.38,u)):u<-.38?.30*(1-mulus(-.6,-.38,u)):u>.12?-.72*mulus(.12,.6,u)**1.25:0
   return {s:n,y:0,pitch}
  }
 }
 const u=(f-k-.6)/.8
 return ayun(k,k+2,sat(u))
}

function pegas(o,k,target,w,z=1){
 const v=o.v[k]||0,x=o[k]??target
 const a=w*w*(target-x)-2*z*w*v
 o.v[k]=v+a*DT;o[k]=x+o.v[k]*DT
 return o[k]
}

export function buatGerak(rencana,orang){
 const {shot,ucap,gaya:g,total}=rencana,n=Math.ceil(total/FPS*LANGKAH)+2,jumlah=orang.length
 const jejak=orang.map(()=>new Array(n))
 const jam=shot.map(s=>({...s,ta:s.a/FPS,tb:s.b/FPS})),kata=ucap.map((u,k)=>({...u,no:k,ta:u.a/FPS,tb:u.b/FPS}))
 // Rencana isyarat tiap ucapan: berganti di awal kata, kira kira tiap 1,5 detik.
 for(const u of kata){
  const daftar=pilihan[u.emosi],kunci=[];let j=floor(acak(u.no*3.1+u.tokoh)*daftar.length)
  const keras=['marah','kaget','panik','ngakak','ngamuk','syok','semangat','berbinar','nangis'].includes(u.emosi)
  const kuat=g.tangan>=.5?1:keras?.85:0
  if(kuat&&u.lama>.45){
   kunci.push({t:u.ta-.14,nama:daftar[keras?0:j%daftar.length]})
   let batas=u.ta+1.35
   for(const [,a] of u.words)if(u.ta+a>batas&&u.tb-u.ta-a>.7){kunci.push({t:u.ta+a-.12,nama:daftar[++j%daftar.length]});batas=u.ta+a+1.3}
  }
  const akhir=kunci.at(-1)?.nama
  kunci.push({t:u.tb-(tetap.has(akhir)?-.35:.22),nama:'lemas'})
  u.kunci=kunci;u.kuat=kuat
 }
 for(let i=0;i<jumlah;i++){
  const K=orang[i].K,o={v:{}},rasaO={v:{}},kaki=[null,null]
  let lama=null,berat=1,berikut=2.2+1.3*i,yawKaki=0,kejut=-9,ganti=-9,rasaLalu='biasa',lihatLalu=0,tukarKaki=-9,sebelumnya=null,ketukPegas={v:{}},hadirLalu=false
  for(let k=0;k<n;k++){
   const t=k*DT,s=jam.find(s=>t<s.tb)??jam.at(-1),d=t-s.ta
   const hadir=s.hadir[i]
   if(!hadir||!s.lokasi){jejak[i][k]=null;hadirLalu=false;continue}
   const tempatBaru=lama?.lokasi!==s.lokasi||lama?.adegan!==s.adegan||!hadirLalu
   hadirLalu=true
   const anggota=s.anggota,w=letak(s.lokasi,anggota,i),teman=anggota.filter(j=>j!==i&&s.hadir[j])
   const bicara=kata.find(u=>u.tokoh===i&&t>=u.ta-.16&&t<u.tb+.4),suara=kata.find(u=>u.tokoh!==i&&s.hadir[u.tokoh]&&t>=u.ta-.12&&t<u.tb+.5)
   if(suara)sebelumnya=suara.tokoh
   let lihat=suara?suara.tokoh:teman.includes(sebelumnya)?sebelumnya:teman[0]
   if(s.datang!==undefined&&s.datang!==i&&teman.includes(s.datang))lihat=s.datang
   const arah=lihat===undefined?(anggota.indexOf(i)?-1:1):sign(letak(s.lokasi,anggota,lihat).X-w.X)||1
   const e=emosi[s.rasa[i]],sb=sikapBadan[s.rasa[i]]||{},badan=g.badan
   if(s.rasa[i]!==rasaLalu){kejut=ganti=t;rasaLalu=s.rasa[i]}
   if(arah!==lihatLalu){kejut=max(kejut,t-.02);lihatLalu=arah}

   // Emosi wajah berpindah cepat tetapi tidak patah.
   for(const q of ['senyum','alis','miring','malu','kaget','ketawa','tunduk','lirik','keringat','urat','garis','getar','tukik','sendu','lebar']){
    if(tempatBaru){rasaO[q]=e[q]??0;rasaO.v[q]=0}
    pegas(rasaO,q,e[q]??0,q==='kaget'?30:21,q==='kaget'?.62:.86)
   }

   // Suara: tekanan kata menggerakkan kepala, dada dan tangan.
   let energi=0,ketuk=0
   if(bicara){
    const x=t-bicara.ta;energi=bicara.wave[floor(x*60)]||0
    for(const [isi,a] of bicara.words)if(isi.length>3)ketuk=max(ketuk,exp(-(((x-a-.09)/.09)**2)))
   }
   if(tempatBaru)ketukPegas={v:{},e:0,k:0}
   pegas(ketukPegas,'e',energi,13,1);pegas(ketukPegas,'k',ketuk,17,.8)
   const tenaga=ketukPegas.e,hentak=ketukPegas.k*badan

   // Isyarat tangan
   let nama='lemas',kuat=1
   if(bicara){for(const q of bicara.kunci)if(t>=q.t)nama=q.nama}
   else if(['kaget','syok','takut'].includes(s.rasa[i])&&d<1.4&&s.fokus===i&&g.tangan>.5)nama='terkejut'
   else if(s.rasa[i]==='ngakak')nama='perut'
   else if(K.gayaDiam&&!s.pegang[i])nama=K.gayaDiam[s.rasa[i]]??K.gayaDiam.lain
   const I=isyaratUntuk(K,nama),utama=arah>0?1:0

   // Jalan masuk
   const jalan=s.datang===i
   let J=null,yawJalan=0,P=null
   if(jalan){
    J=rencanaJalan(s.tb-s.ta,TEMPO_JALAN[i]);yawJalan=arah*.62
    P={f:J.fase(d),L:K.langkah}
   }
   const habis=J?mulus(J.selesai-.75,J.selesai+.1,d):1

   // Badan menghadap lawan bicara. Kaki melangkah kecil bila arah berubah jauh.
   const hadapB=arah*(teman.length?.34:.12)
   const yB=jalan?lerp(yawJalan,hadapB,habis):hadapB
   if(tempatBaru){berat=arah;berikut=t+1.8+2*acak(i+k)}
   if(t>berikut){berat=-berat;berikut=t+2.6+2.8*acak(k*.013+i*7)}
   const ayunBerat=bicara?.75:1
   const F1=jalan?0:1
   const target={
    cyaw:yB+.035*sin(t*.83+i*2)*badan+arah*.05*tenaga,pyaw:lerp(yB,yB*.8,F1),
    croll:-arah*0+(sb.miring||0)*arah+F1*berat*.030+.010*sin(t*.61+i)*badan,prol:-F1*berat*.038,
    bungkuk:(sb.condong||0)+.045*hentak+.03*tenaga,px:F1*berat*7.5*ayunBerat,py:F1*2.4+(e.ketawa?3:0),
    pz:-(sb.mundur||0),bahu:(sb.bahu||0)+2.2*tenaga,
    toleh:arah*(teman.length?.62:.12)*(jalan?lerp(.72,1,habis):1)+.03*sin(t*1.1+i)*badan,
    miring:arah*(e.miring||0)+.022*sin(t*.9+i*1.7)*badan-F1*berat*.012+arah*.030*hentak*(acak(bicara?.no??0)>.5?1:-1),
    lirik:arah*(teman.length?.62:.12)*1.42+arah*(e.lirik||0)*.9*(.75+.25*sin(t*2.3)),
    bawah:(e.tunduk||0)+.10*hentak
   }
   const pel={lirik:[27,.95],toleh:[12.5,.80],miring:[10,.72],bawah:[17,.8],cyaw:[8,.86],pyaw:[6.2,.95],croll:[6.5,.85],prol:[5.2,.95],bungkuk:[8.5,.70],px:[4.6,.95],py:[9,.8],pz:[9,.72],bahu:[10,.70]}
   for(const q in target){if(tempatBaru){o[q]=target[q];o.v[q]=0}pegas(o,q,target[q],...pel[q])}

   // Lengan
   const pegang=s.pegang[i]&&tanganBarang(K,s.pegang[i])
   const lengan=[0,1].map(j=>{
    const pokok=pegang||(j===utama?I.utama:I.lain),q={...lenganDiam(K),...(pokok||{})}
    let {x,y,z}=q;const T={...q.tangan}
    if(!pokok){
     // Lengan yang menggantung ikut berayun kecil mengikuti badan.
     z+=.035*sin(t*1.05+j*1.3+i)*badan+.02*o.croll;x+=.012*sin(t*.8+j*2+i)+(j?1:-1)*(-.5)*o.croll*.35
     if(jalan){
      // Lengan berlawanan dengan kaki di sisi yang sama.
      const a=PI*(P.f-(j?0:1)),A=.46*(1-habis),c=-cos(a)
      z=lerp(z,.10+A*c,1-habis);y=lerp(y,(.965-.055*max(0,c))*cos(A*c),1-habis);x=lerp(x,(K.diam?.x??.07)+.02,1-habis);T.lipat=[.42,.5,.56,.6]
     }
    }else{
     if(!pegang){y-=.055*hentak*(q.y<.6?1:.3);z+=.03*hentak}
     if(!pegang&&I.goyang&&(j===utama||I.goyang===.8))T.tekuk=(T.tekuk||0)+I.goyang*.20*sin(t*15+j)
    }
    const awalan='l'+j
    const kanal={x,y,z,siku:q.siku||0,naik:(q.naik||0)}
    const hasil={}
    for(const m in kanal){const kk=awalan+m;if(tempatBaru){o[kk]=kanal[m];o.v[kk]=0}hasil[m]=pegas(o,kk,kanal[m],m==='naik'?9:jalan?26:11.5,jalan?1:.80)}
    // Pergelangan dan jari terseret di belakang gerakan lengan.
    const vx=o.v[awalan+'x']||0,vy=o.v[awalan+'y']||0,r=max(.35,hypot(hasil.x,hasil.y)),putar=(hasil.y*vx-hasil.x*vy)/(r*r)
    const Tt={h:T.h,l0:T.lipat[0],l1:T.lipat[1],l2:T.lipat[2],l3:T.lipat[3],jempol:T.jempol,tegak:T.tegak||0,rentang:T.rentang,lipatJempol:T.lipatJempol,tekuk:(T.tekuk||0)-max(-.42,min(.42,putar*.11))}
    const u={}
    for(const m in Tt){const kk='t'+j+m;if(tempatBaru){o[kk]=Tt[m];o.v[kk]=0}u[m]=pegas(o,kk,Tt[m],m==='tekuk'?19:m==='h'?13:12-(m[0]==='l'?+m[1]||0:0)*.8,m==='tekuk'?.62:.85)}
    hasil.tangan={h:max(-1,min(1,u.h)),lipat:[u.l0,u.l1,u.l2,u.l3].map(v=>max(0,v)),jempol:u.jempol,tegak:u.tegak,rentang:max(0,u.rentang),lipatJempol:u.lipatJempol,tekuk:(j?-1:1)*u.tekuk}
    return hasil
   })

   // Telapak kaki menetap di lantai
   const p={cyaw:o.cyaw,pyaw:o.pyaw,croll:o.croll,prol:o.prol,bungkuk:o.bungkuk,px:o.px,py:o.py,pz:o.pz,kaki:[],dunia:{...w},wajah:null}
   if(jalan){
    const f=P.f,a=PI*f,L=P.L,kuat=1-habis,yw=yawJalan,arahX=sin(yw),arahZ=cos(yw)
    // Badan turun saat dua kaki menapak dan naik saat lewat di atas satu kaki.
    p.py+=kuat*(4+7.5*(1-cos(2*a))/1.0)*K.pegasJalan
    const sm=kuat*6.5*cos(a) // geser ke kaki yang menapak (genap = kaki kanan layar)
    p.px+=sm*cos(yw);p.pz+=-sm*sin(yw)
    p.pyaw+=kuat*.13*sin(a)*0+kuat*.14*-sin(a-.0)*0
    // Panggul ikut maju bersama kaki depan, dada berlawanan.
    const putar=kuat*cos(PI*(f-.5))
    p.pyaw+=-.13*putar;p.cyaw+=.12*putar
    p.prol+=kuat*.045*cos(a);p.croll+=-kuat*.030*cos(a)
    p.bungkuk+=.035*kuat+.012*kuat*cos(2*a)
    const sisa=(P.f-J.N)*L
    p.dunia={X:w.X+sisa*arahX,D:w.D-sisa*arahZ}
    for(const j of [0,1]){
     const q=kakiJalan(J,d,j?0:1),maju=(q.s-P.f)*L,sampingX=(j?1:-1)*lerp(K.kakiX*.42,K.kakiX,q.s>=J.N?1:0)
     // Kedua kaki berakhir di sikap berdiri.
     const y1=lerp(yw,yB*.55+(j?1:-1)*.20,q.s>=J.N?1:mulus(J.N-1,J.N,q.s)*(d>J.rapat?1:0))
     p.kaki[j]={x:maju*arahX+sampingX*(q.s>=J.N?1:cos(yw)),z:maju*arahZ-(q.s>=J.N?0:sampingX*sin(yw)),y:q.y*K.pegasJalan,yaw:y1,pitch:q.pitch}
    }
    yawKaki=hadapB
    kaki[0]=kaki[1]=null
   }else{
    if(tempatBaru)yawKaki=hadapB
    if(abs(hadapB-yawKaki)>.3&&t>tukarKaki+.9){yawKaki=hadapB;tukarKaki=t}
    for(const j of [0,1]){
     const tuju={x:(j?1:-1)*K.kakiX,z:(j===(arah>0?0:1)?6:-4),yaw:yawKaki*.55+(j?1:-1)*.20}
     let m=kaki[j]
     if(!m||tempatBaru)m=kaki[j]=lama&&!tempatBaru&&jejak[i][k-1]?{...jejak[i][k-1].kaki[j],y:0,pitch:0,mulai:t,dari:{...jejak[i][k-1].kaki[j]},ke:tuju}:{...tuju,ke:tuju}
     if(tukarKaki===t){m.dari={x:m.x,z:m.z,yaw:m.yaw};m.ke=tuju;m.mulai=t+(j===(arah>0?1:0)?.02:.27)}
     if(m.mulai!==undefined){
      const u=sat((t-m.mulai)/.27),v=mulus(0,1,u)
      m.x=lerp(m.dari.x,m.ke.x,v);m.z=lerp(m.dari.z,m.ke.z,v);m.yaw=lerp(m.dari.yaw,m.ke.yaw,v);m.y=9*sin(PI*u)*(hypot(m.dari.x-m.ke.x,m.dari.z-m.ke.z)>3||abs(m.dari.yaw-m.ke.yaw)>.12?1:0);m.pitch=-.22*sin(PI*u)*(m.y?1:0)
      if(u>=1)m.mulai=undefined
     }
     p.kaki[j]={x:m.x,z:m.z,y:m.y||0,yaw:m.yaw,pitch:m.pitch||0}
    }
   }

   // Tertawa mengguncang bahu dan dada. Panik dan marah gemetar halus.
   const tawa=rasaO.ketawa*(.55+.45*badan),g1=rasaO.getar
   p.py+=tawa*2.6*sin(t*25);p.bungkuk+=tawa*(.05+.035*sin(t*25+.7));o.miringTawa=tawa*.03*sin(t*6.3)
   p.px+=1.1*g1*sin(t*47)*(bicara?1:.4)
   const bahu=o.bahu+tawa*3*sin(t*25+.4)
   lengan.forEach(a=>{a.naik+=bahu})
   p.lengan0=lengan[0];p.lengan1=lengan[1];p.tangan0=lengan[0].tangan;p.tangan1=lengan[1].tangan
   p.napas=sin(t*2*PI/(e.getar?1.5:3.5)+i*1.9)*(e.getar?1.2:1)
   p.toleh=o.toleh;p.miring=o.miring+o.miringTawa-.55*o.croll+.012*g1*sin(t*53)
   // Leher mengimbangi condong badan sehingga kepala tetap tegak.
   p.kdy=-.8*p.napas+1.6*hentak+8*max(0,o.bungkuk);p.kdx=1.5*o.v.toleh*.12
   // Rambut dan ujung baju menyusul.
   const vk=(o.v.toleh||0)*9+(o.v.px||0)*.5+(o.v.miring||0)*30+(jalan?14*sin(PI*P.f)*(1-habis):0),vb=(o.v.px||0)+(o.v.cyaw||0)*26+(jalan?22*sin(PI*P.f)*(1-habis):0)
   if(tempatBaru){o.rambut=0;o.v.rambut=0;o.kain=0;o.v.kain=0}
   p.rambut=pegas(o,'rambut',-vk*.022+.04*sin(t*3.5+i)*badan,8.5,.34);p.kain=pegas(o,'kain',-vb*.05,10,.40)
   p.kainKaki=p.kain*.5
   const kedut=t-kejut,kedipKejut=kedut>0&&kedut<.24&&!(rasaO.kaget>.5)?sin(PI*kedut/.24):0
   p.e={...rasaO,v:undefined};p.rasa=s.rasa[i];p.sejak=t-ganti;p.t=t;p.bicara=!!bicara&&t<bicara.tb
   p.arah=arah;p.tenaga=tenaga;p.hentak=hentak
   p.kedip=max(rasaO.kaget>.7&&t-kejut<.8?0:kedip(t,i),kedipKejut,rasaO.ketawa*.96)
   p.lirik=o.lirik+.05*sin(1.9*t+i);p.bawah=o.bawah
   jejak[i][k]=p
   lama=s
  }
 }
 return (i,fr)=>jejak[i][min(n-1,Math.round(fr/FPS*LANGKAH))]
}
