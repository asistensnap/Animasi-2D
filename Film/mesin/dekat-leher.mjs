// Leher satu tokoh dari gambar film asli pada detik tertentu, diperbesar. BESAR=.72 ATAS=1.15 untuk melihat sampai bahu.
//   node Film/mesin/dekat-leher.mjs <menit-N.mjs> <Tokoh> keluar.png 24 26.2 ...
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const [,,menit,nama,keluar,...D]=process.argv
const A=await import('./adegan.mjs'),{catatan}=await import('./rig/boneka.mjs'),m=await import(pathToFileURL(path.resolve(menit)).href),fs=await import('node:fs')
const w=600,h=520,K=4,L=A.createCanvas(K*w,Math.ceil(D.length/K)*h),g=L.getContext('2d'),k=A.createCanvas(1920,1080),c=k.getContext('2d');g.font='20px Arial'
for(let i=0;i<D.length;i++){const t=Number(D[i]);c.setTransform(1,0,0,1,0,0);catatan.aktif=true;catatan.isi=[];await m.lukis(c,t,true);catatan.aktif=false;const q=catatan.isi.find(x=>x.nama===nama);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,1920,1080);await m.lukis(c,t,true);if(!q)continue
 const r=Math.hypot(q.dagu[0]-q.ubun[0],q.dagu[1]-q.ubun[1])*Number(process.env.BESAR||.42);g.drawImage(k,q.dagu[0]-r*w/h,q.dagu[1]-r*Number(process.env.ATAS||.95),2*r*w/h,2*r,i%K*w,Math.floor(i/K)*h,w-3,h-3);g.fillStyle='#00f';g.fillText(t+' '+q.pose+' '+q.wajah,i%K*w+8,Math.floor(i/K)*h+24)}
fs.writeFileSync(keluar,L.toBuffer('image/png'));process.exit(0)
