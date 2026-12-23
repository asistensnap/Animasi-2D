// Mencari rekaman dialog dan mencampur suara film. Musik dan efek dibuat sendiri dengan rumus, bebas hak cipta.
import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {binary} from '../../scripts/common.mjs'
import {FPS,waktuTaksiran,waktuDariSuara} from './akting.mjs'

const SR=48000,{sin,PI,exp,min,max,abs,floor,random}=Math
const polos=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()

export function buka(berkas){
 const r=spawnSync(binary('ffmpeg'),['-v','error','-nostdin','-i',berkas,'-ac','1','-ar',String(SR),'-f','f32le','pipe:1'],{maxBuffer:4e8,windowsHide:true})
 if(r.error||r.status)throw Error('Suara gagal dibuka '+berkas+' '+(r.stderr||r.error))
 return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset,r.stdout.byteOffset+r.stdout.byteLength))
}
// Keras suara 60 kali per detik, skala 0 sampai 1.
function sampul(x){
 const n=SR/60,w=[]
 for(let i=0;i<x.length;i+=n){let s=0,k=0;for(let j=floor(i);j<min(x.length,i+n);j++){s+=x[j]*x[j];k++}w.push(Math.sqrt(s/max(1,k)))}
 const puncak=[...w].sort((a,b)=>a-b)[floor(w.length*.95)]||1
 return w.map(v=>min(1,v/puncak))
}

// Urutan cari: folder suara milik episode (01.wav, 02.mp3, ...), lalu rekaman lama dengan kalimat yang sama.
export function pasangSuara(film,folder){
 const arsip=fs.existsSync('data/bidik/lines.json')?JSON.parse(fs.readFileSync('data/bidik/lines.json','utf8')):[]
 for(const b of film.butir){
  if(b.jenis!=='dialog')continue
  const nama=String(b.nomor).padStart(2,'0')
  const milik=['.wav','.mp3','.m4a','.ogg'].map(e=>path.join(folder,'suara',nama+e)).find(p=>fs.existsSync(p))
  if(milik){
   b.pcm=buka(milik);b.wave=sampul(b.pcm);b.lama=b.pcm.length/SR
   b.words=waktuDariSuara(b.teks,b.wave);b.asal=nama+path.extname(milik)
   continue
  }
  const lama=arsip.find(d=>(d.actor==='karakter_a'?0:1)===b.tokoh&&polos(d.text)===polos(b.teks))
  const berkas=lama&&path.join('assets',lama.file)
  if(lama&&fs.existsSync(berkas)){
   b.pcm=buka(berkas);b.wave=lama.wave;b.lama=lama.frames/24;b.words=lama.words;b.asal='rekaman lama'
   continue
  }
  Object.assign(b,waktuTaksiran(b.teks),{asal:null})
 }
}

const nada=n=>440*2**((n-69)/12)
function petik(f,detik,keras,cerah=.5){
 const n=floor(SR*detik),out=new Float32Array(n),p=max(2,Math.round(SR/f)),b=new Float32Array(p)
 let acak=f*991
 for(let i=0;i<p;i++){acak=(acak*16807)%2147483647;b[i]=(acak/2147483647*2-1)}
 for(let k=0;k<2;k++)for(let i=0;i<p;i++)b[i]=b[i]*cerah+b[(i+1)%p]*(1-cerah)
 for(let i=0;i<n;i++){const j=i%p,v=b[j];b[j]=.4975*(v+b[(j+1)%p]);out[i]=v*keras*min(1,i/60)*min(1,(n-i)/900)}
 return out
}
const buat=(detik,rumus)=>Float32Array.from({length:floor(SR*detik)},(_,i)=>rumus(i/SR,i))
let lalu=0
const desis=()=>lalu=.82*lalu+.18*(random()*2-1)
const efek={
 dung:()=>buat(1.3,t=>.95*sin(2*PI*(46*t+3.4*(1-exp(-t*24))))*exp(-t*3.1)+.35*desis()*exp(-t*40)),
 sentak:()=>buat(.5,t=>.5*(sin(2*PI*587*t)+.7*sin(2*PI*622*t)+.5*sin(2*PI*880*t))*exp(-t*9)*min(1,t*400)+.5*desis()*exp(-t*26)),
 plop:()=>buat(.16,t=>.7*sin(2*PI*(260*t+1500*t*t))*exp(-t*22)),
 ting:()=>buat(1.1,t=>.32*(sin(2*PI*1568*t)+.5*sin(2*PI*2349*t)+.25*sin(2*PI*3136*t))*exp(-t*5)*min(1,t*500)),
 ketik:()=>buat(.05,t=>.5*desis()*exp(-t*120)+.2*sin(2*PI*1900*t)*exp(-t*150)),
 langkah:()=>buat(.13,t=>.8*desis()*exp(-t*42)+.32*sin(2*PI*92*t)*exp(-t*36)),
 jangkrik:()=>buat(1.15,t=>{const k=t%.56,p=k<.30?abs(sin(PI*k*33.3))**2:0;return .15*sin(2*PI*4300*t)*p*(1+.2*sin(2*PI*31*t))})
}

// Musik petik jenaka, 104 ketuk per menit, dibuat ulang tiap render tanpa file luar.
function musik(detik){
 const out=new Float32Array(floor(SR*detik)),ketuk=60/104,simpan={}
 const taruh=(t,n,d,v,c)=>{
  const k=[n,d,v,c].join(),x=simpan[k]??=petik(nada(n),d,v,c),a=floor(t*SR)
  for(let i=0;i<x.length&&a+i<out.length;i++)out[a+i]+=x[i]
 }
 const akor=[[48,64,67,72],[45,60,64,69],[41,60,65,69],[43,59,62,67]]
 const lagu=[[76,,79,,,76,74,],[72,,76,,,72,71,],[69,,72,,77,,76,],[74,,71,,67,,,]]
 for(let bar=0;bar*4*ketuk<detik;bar++){
  const t=bar*4*ketuk,[bas,...atas]=akor[bar%4]
  taruh(t,bas,.7,.5,.35);taruh(t+2*ketuk,bas+7,.6,.4,.35)
  for(const b of [1,3])atas.forEach((n,k)=>taruh(t+b*ketuk+k*.012,n,.26,.17,.6))
  if(floor(bar/4)%2)lagu[bar%4].forEach((n,k)=>n&&taruh(t+k*ketuk/2+(k%2)*.03,n,.5,.26,.7))
 }
 return out
}

export function campur(film,rencana,folder,tujuan){
 const detik=rencana.total/FPS,n=Math.ceil(detik*SR),dialog=new Float32Array(n),lain=new Float32Array(n)
 const tempel=(ke,x,saat,v)=>{const a=Math.round(saat*SR);for(let i=0;i<x.length&&a+i<n;i++)if(a+i>=0)ke[a+i]+=x[i]*v}
 for(const u of rencana.ucap){
  if(!u.pcm)continue
  // Samakan keras tiap ucapan supaya tidak ada dialog yang tenggelam.
  let s=0,k=0
  for(const v of u.pcm)if(abs(v)>.01){s+=v*v;k++}
  const rms=Math.sqrt(s/max(1,k)),puncak=u.pcm.reduce((m,v)=>max(m,abs(v)),0)
  tempel(dialog,u.pcm,u.a/FPS,min(.13/max(rms,1e-4),.9/max(puncak,1e-4)))
 }
 for(const b of rencana.bunyi)tempel(lain,efek[b.nama](),b.saat,b.keras*.42)
 // Suasana tipis supaya film tidak hening total.
 let r=0
 for(let i=0;i<n;i++){r=.985*r+.015*(random()*2-1);lain[i]+=r*.045*(1+.4*sin(i/SR*.9))}
 if(film.musik){
  const sendiri=['musik.mp3','musik.wav','musik.m4a'].map(m=>path.join(folder,m)).find(p=>fs.existsSync(p))
  const m=sendiri?buka(sendiri):musik(detik)
  // Musik mengecil saat ada dialog dan berhenti di adegan hening supaya lucunya terasa.
  let g=0
  for(let i=0;i<n;i++){
   const fr=i/SR*FPS
   if(i%480===0){
    const s=rencana.shot.find(s=>fr>=s.a&&fr<s.b),u=rencana.ucap.some(u=>fr>=u.a-4&&fr<u.b+3)
    campur.tuju=s?.sepi||s?.jenis==='teks'||s?.apa==='tiang'?0:u?.36:.8
   }
   g+=(campur.tuju-g)*.0004
   lain[i]+=(m[i%m.length]||0)*g*.5*min(1,(n-i)/(SR*.7))
  }
 }
 const buf=Buffer.alloc(44+n*2)
 buf.write('RIFF',0);buf.writeUInt32LE(36+n*2,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(1,22)
 buf.writeUInt32LE(SR,24);buf.writeUInt32LE(SR*2,28);buf.writeUInt16LE(2,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(n*2,40)
 for(let i=0;i<n;i++){const v=dialog[i]+lain[i];buf.writeInt16LE(Math.round(32700*(abs(v)<.8?v:Math.sign(v)*(.8+.2*Math.tanh((abs(v)-.8)*5)))),44+i*2)}
 fs.writeFileSync(tujuan,buf)
}
