// Mempercepat render tanpa mengubah gambar. Waktu kamera diam, latar besar tidak diperkecil ulang tiap bingkai: hasil aslinya disimpan lalu ditempel lagi.
//   import {cepatkan} from '<...>/mesin/cepat.mjs';cepatkan(c)      c = konteks kanvas tujuan
// Yang disimpan hanya latar besar yang menutupi seluruh kanvas, tanpa potongan bentuk (clip), dan sama persis dua bingkai berturut-turut.
// Kanvas sumber yang digambari lagi otomatis dianggap berubah. Bukti hasilnya sama: node Film/mesin/uji-cepat.mjs <menit-N.mjs>. Matikan dengan CEPAT=0.
import {createCanvas} from './rig/mesh.mjs'
const versi=new WeakMap(),dasar=Object.getPrototypeOf(createCanvas(2,2).getContext('2d'));let siap=false
function pantau(){ // setiap gambar baru di sebuah kanvas menaikkan nomor isinya
 if(siap)return;siap=true
 for(const n of ['fillRect','clearRect','strokeRect','fill','stroke','fillText','strokeText','drawImage','putImageData','reset','drawCanvas']){const asli=dasar[n];if(typeof asli!=='function')continue
  dasar[n]=function(...a){versi.set(this.canvas,(versi.get(this.canvas)||0)+1);return asli.apply(this,a)}}
}
const tembus=new WeakMap()   // apakah gambarnya punya bagian tembus pandang (dilihat dari contoh kecilnya)
function rapat(im){if(tembus.has(im))return !tembus.get(im);const q=createCanvas(96,54),g=q.getContext('2d');g.drawImage(im,0,0,96,54);const d=g.getImageData(0,0,96,54).data;let t=false;for(let i=3;i<d.length;i+=4)if(d[i]<255){t=true;break}tembus.set(im,t);return !t}
export const hitung={kena:0,simpan:0,lewat:0}
export function cepatkan(c,{paling=10,luas=1500000}={}){
 if(process.env.CEPAT==='0')return c;pantau();const biasa=c.drawImage.bind(c),murni=c.murni||c.setTransform.bind(c),L=new Map(),S=[false],{save,restore,clip}=c;let jam=0
 c.save=function(){S.push(S.at(-1));return save.call(c)};c.restore=function(){if(S.length>1)S.pop();return restore.call(c)};c.clip=function(...a){S[S.length-1]=true;return clip.apply(c,a)}
 c.drawImage=function(im,...a){
  const w=im.width,h=im.height,lewat=()=>{hitung.lewat++;return biasa(im,...a)}
  if(w*h<luas||S.at(-1)||c.globalAlpha!==1||c.globalCompositeOperation!=='source-over'||(c.filter&&c.filter!=='none')||a.length>4)return lewat()
  const m=c.getTransform(),[x,y,lw=w,lh=h]=a,W=c.canvas.width,H=c.canvas.height
  return m.b||m.c||m.a*x+m.e>0||m.d*y+m.f>0||m.a*(x+lw)+m.e<W||m.d*(y+lh)+m.f<H?lewat():simpanan(im,a,m)
 }
 function simpanan(im,a,m){
  if(!rapat(im)){hitung.lewat++;return biasa(im,...a)}
  const v=typeof im.getContext==='function'?versi.get(im)||0:0,k=[m.a,m.d,m.e,m.f,v,c.imageSmoothingEnabled,c.imageSmoothingQuality,...a].join();let D=L.get(im);if(!D)L.set(im,D=new Map());let s=D.get(k);jam++
  if(!s){D.set(k,{jam,q:null});if(D.size>6)for(const [x,y] of D)if(y.jam<jam-200)D.delete(x);hitung.lewat++;return biasa(im,...a)}
  s.jam=jam
  if(!s.q){ // kedua kalinya sama: gambar seperti biasa, lalu salin hasilnya
   const isi=[...L.values()].flatMap(d=>[...d.values()].filter(x=>x.q));if(isi.length>=paling)isi.reduce((p,x)=>x.jam<p.jam?x:p).q=null
   biasa(im,...a);const q=createCanvas(c.canvas.width,c.canvas.height),g=q.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c.canvas,0,0);s.q=q;hitung.simpan++;return
  }
  hitung.kena++;save.call(c);murni(1,0,0,1,0,0);c.imageSmoothingEnabled=false;biasa(s.q,0,0);restore.call(c)
 }
 return c
}
