// Lihat dari dekat: node dekat.mjs keluar.png Nama[:baju] ... (leher dan siku tiap tokoh, tiga pose)
import {muatBoneka,gambarBoneka} from '../rig/boneka.mjs'
import {createCanvas} from '../rig/mesh.mjs'
import fs from 'node:fs'
const [keluar,...nama]=process.argv.slice(2),K=createCanvas(480*4,560*nama.length),g=K.getContext('2d');let b=0
for(const n of nama){const [a,baju]=n.split(':'),o=await muatBoneka(a,baju?'rangka-'+baju:'rangka');for(const s of ['b1','b3','b6'])await o.kepala(s)
 const y=o.R.lehery-o.R.kaki.dekatT[1],s=1.15;let k=0
 for(const p of [{},{toleh:.9,tunduk:.8,condong:.10,miring:.08,tangan0:{x:.42,y:.42,bentuk:'kepal',siku:1},tangan1:{x:.3,y:.72}},{miring:-.12,tunduk:-.6,condong:-.06,tangan0:{x:-.02,y:.60,bentuk:'kepal',siku:1},tangan1:{x:.2,y:.62,siku:-1}},{hadapKepala:-1,tangan0:{x:.30,y:.30,bentuk:'lemas',siku:1}}]){
  const c0=createCanvas(480,560),c=c0.getContext('2d');c.fillStyle='#9fb4cc';c.fillRect(0,0,480,560);c.translate(240,210-y*s);c.scale(s,s);gambarBoneka(c,o,p);g.drawImage(c0,480*k++,560*b)}
 b++}
fs.writeFileSync(keluar,K.toBuffer('image/png'))
