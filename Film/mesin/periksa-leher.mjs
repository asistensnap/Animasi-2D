// Leher satu tokoh dari dekat, sekali untuk tiap pasangan pose dan wajah yang benar-benar dipakai di menit itu. Hasilnya satu gambar untuk dilihat.
//   node mesin/periksa-leher.mjs episode/<nama-episode>/menit-2.mjs Samsul keluar.png
import '../../scripts/local-env.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createCanvas} from './adegan.mjs'
import {gambarBoneka,catatan} from './rig/boneka.mjs'
const [,,file,nama,keluar]=process.argv;if(!keluar){console.log('Pakai: node mesin/periksa-leher.mjs episode/<episode>/menit-N.mjs <Tokoh> keluar.png');process.exit(2)}
const letak=[path.resolve(file),fileURLToPath(new URL('../'+file.replaceAll('\\','/').replace(/^Film\//,''),import.meta.url))].find(p=>fs.existsSync(p));if(!letak)throw Error('Berkas tidak ada: '+file)
const M=await import(pathToFileURL(letak).href),A=await M.muat[nama](),ada=new Map()
for(let t=0;t<M.LAMA;t+=.1){const p=A.main.pose(t),k=(p.lengan?.kini||'')+' '+p.wajah,arah=Math.abs(p.miring||0)+Math.abs(p.tunduk||0)+Math.abs(p.toleh||0);if(!ada.has(k)||ada.get(k)[1]<arah)ada.set(k,[t,arah])}
const D=[...ada].map(([k,[t]])=>[k,t]).sort((a,b)=>a[1]-b[1]),K=8,w=300,h=330,L=createCanvas(K*w,Math.ceil(D.length/K)*h),g=L.getContext('2d'),kan=createCanvas(1920,1080),c=kan.getContext('2d')
const s=8.2*A.o.skala
g.font='15px Arial'
D.forEach(([k,t],i)=>{const p=A.main.pose(t);c.setTransform(1,0,0,1,0,0);c.fillStyle='#c8af8c';c.fillRect(0,0,1920,1080);catatan.aktif=true;const [kx,ky]=gambarBoneka(c,A.o,A.main.pose(t)).kepala;catatan.aktif=false;c.save();c.translate(960-kx*s,480-ky*s);c.scale(s,s);gambarBoneka(c,A.o,p,{tanpaKaki:true,tanpaBawah:true});c.restore()
 const x=i%K*w,y=Math.floor(i/K)*h;g.drawImage(kan,690,240,540,594,x,y,w-2,h-2);g.fillStyle='#c00';g.fillText(t.toFixed(1)+' '+k,x+4,y+15)})
fs.writeFileSync(keluar,L.toBuffer('image/png'));console.log(D.length+' pasangan pose dan wajah '+nama+': '+keluar);process.exit(0)
