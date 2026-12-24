// Storyboard satu scene: satu gambar bernomor tiap bidikan, dengan lama, nama adegan dan dialognya. WAJIB dikirim ke pemilik film dan disetujui sebelum membuat video apa pun.
//   node Film/mesin/storyboard.mjs Film/episode/<nama-episode>/menit-N.mjs                semua bidikan
//   node Film/mesin/storyboard.mjs Film/episode/<nama-episode>/menit-N.mjs 4 9 12          hanya nomor yang direvisi, nomornya tetap sama
//   ... 4=12.5      gambar nomor 4 diambil di detik 12.5
// Hasil: folder contoh di episodenya, scene-N-storyboard-1.jpg dan seterusnya (paling banyak 20 gambar tiap lembar).
// Nama adegan diambil dari `cerita` di BIDIKAN kalau ada, kalau tidak dari `nama`. Tulis kalimat yang dimengerti pemilik film, misalnya "Nara bertanya".
import '../../scripts/local-env.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {createCanvas,W,H,siapkanLogo} from './adegan.mjs'
const [file,...pilih]=process.argv.slice(2);if(!file||!fs.existsSync(file)){console.log('Pakai: node Film/mesin/storyboard.mjs Film/episode/<nama-episode>/menit-N.mjs [nomor ...]');process.exit(2)}
const M=await import(pathToFileURL(path.resolve(file)).href),nomor=path.basename(file).match(/\d+/)?.[0]??'1',B=M.BIDIKAN,TEKS=M.TEKS||[],tuju=path.join(path.dirname(path.resolve(file)),'contoh');fs.mkdirSync(tuju,{recursive:true});await siapkanLogo()
const minta=new Map(pilih.map(p=>p.split('=')).map(([n,t])=>[Number(n),t===undefined?null:Number(t)]));for(const [n,t] of minta)if(!B[n-1]||Number.isNaN(t))throw Error('Nomor '+n+' tidak ada. Scene ini punya '+B.length+' bidikan.')
const akhir=i=>B[i].b??B[i+1]?.a??M.LAMA,isi=t=>Array.isArray(t.teks)?t.teks.join(' '):String(t.teks??t[2]??''),mulai=t=>t.a??t[0],habis=t=>t.b??t[1],kata=(a,b)=>TEKS.filter(t=>{const m=Math.min(b,habis(t))-Math.max(a,mulai(t));return m>.25||m>.6*(habis(t)-mulai(t))})
// Gambar diambil saat ada yang bicara, supaya mulut dan dialognya terlihat. Kalau tidak ada dialog, sedikit sesudah tengah bidikan.
const detik=i=>{const a=B[i].a,b=akhir(i),k=kata(a,b).sort((x,y)=>(habis(y)-mulai(y))-(habis(x)-mulai(x)))[0];if(!k)return a+(b-a)*.6;const p=Math.max(a,mulai(k)),q=Math.min(b,habis(k));return Math.min(b-.05,Math.max(a+Math.min(.3,(b-a)/2),p+(q-p)*.5))}
const daftar=B.map((s,i)=>i).filter(i=>!minta.size||minta.has(i+1)),KOL=4,w=960,h=540,ATAS=70,BAWAH=104,SELA=12,PER=20,kanvas=createCanvas(W,H),c=kanvas.getContext('2d'),hasil=[]
const orang=s=>s==='Raka'?'Adit':s.replace(/([a-z])([A-Z])/g,'$1 $2') // folder Raka = tokoh Adit
const bungkus=(g,s,l)=>{const O=[''];for(const k of s.split(' ')){const u=(O.at(-1)+' '+k).trim();if(g.measureText(u).width>l&&O.at(-1))O.push(k);else O[O.length-1]=u}if(O.length>2){O.length=2;O[1]=O[1].replace(/.{0,2}$/,'')+' …'}return O}
for(let p=0;p*PER<daftar.length;p++){
 const L=daftar.slice(p*PER,p*PER+PER),k=createCanvas(KOL*w+(KOL+1)*SELA,Math.ceil(L.length/KOL)*(ATAS+h+BAWAH)+SELA),g=k.getContext('2d');g.fillStyle='#17171c';g.fillRect(0,0,k.width,k.height);g.imageSmoothingQuality='high';g.textBaseline='middle'
 for(const [j,i] of L.entries()){
  const x=SELA+j%KOL*(w+SELA),y=Math.floor(j/KOL)*(ATAS+h+BAWAH),a=B[i].a,b=akhir(i),t=minta.get(i+1)??detik(i),lama=(b-a).toFixed(1).replace('.',',')+' dtk';c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;await M.lukis(c,t);g.drawImage(kanvas,x,y+ATAS,w,h)
  g.font='28px Arial';const r=g.measureText(lama).width;g.fillStyle='#9a9aa6';g.textAlign='right';g.fillText(lama,x+w-6,y+ATAS/2+4);g.textAlign='left'
  g.font='bold 40px Arial';g.fillStyle='#ffd84a';let n=(i+1)+'. '+(B[i].cerita??(B[i].nama??'').replace(/^\d+[A-Z] /,''));while(g.measureText(n).width>w-r-40&&n.length>6)n=n.slice(0,-2).trimEnd()+'…';g.fillText(n,x+6,y+ATAS/2+4)
  g.font='32px Arial';g.fillStyle='#fff';const U=[];for(const z of kata(a,b)){const s=isi(z).replace(/\s+/g,' ');if(U.at(-1)?.[0]===z.siapa)U.at(-1)[1]+=' '+s;else U.push([z.siapa,s])}const d=U.map(([o,s])=>(o?orang(o)+': ':'')+'"'+s+'"').join('  ');if(d)bungkus(g,d,w-12).forEach((z,q)=>g.fillText(z,x+6,y+ATAS+h+28+q*40))
 }
 const f=path.join(tuju,'scene-'+nomor+'-storyboard'+(minta.size?'-revisi':'')+'-'+(p+1)+'.jpg');fs.writeFileSync(f,k.toBuffer('image/jpeg',88));hasil.push(f)
}
console.log(daftar.length+' gambar, lama scene '+M.LAMA.toFixed(1)+' detik\n'+hasil.join('\n')+'\nKirim lembar ini ke pemilik film, lalu BERHENTI dan tunggu jawabannya sebelum membuat video.')
