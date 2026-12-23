import {muatBoneka,gambarBoneka,duduk} from '../rig/boneka.mjs'
import {createCanvas} from '../rig/mesh.mjs'
import fs from 'node:fs'
const keluar=process.argv[2],daftar=process.argv.slice(3)
const c0=createCanvas(1920,1080),c=c0.getContext('2d');c.fillStyle='#9fb4cc';c.fillRect(0,0,1920,1080)
let i=0
for(const n of daftar){
 const o=await muatBoneka(n);for(const s of ['b1','b3','b6','b7','e3'])await o.kepala(s)
 const D=duduk(o)
 for(const p of [{...D,tangan0:{x:.42,y:.62,bentuk:'lemas',tekuk:.2},tangan1:{x:.40,y:.66,bentuk:'lemas',siku:1}},{...D,wajah:'b7',hadapKepala:-1,condong:.03,tangan0:{x:.34,y:.42,bentuk:'buka'},tangan1:{x:.45,y:.40,bentuk:'buka',siku:1}}]){
  c.save();c.translate(230+i*460,1010);c.scale(.68,.68);const s=(o.R.tinggi-60)/o.R.cm
  c.fillStyle='#8a5a34';c.fillRect(-60-20*s*.5,-45*s,42*s*.8,5*s);c.fillRect(-60-20*s*.5,-88*s,5*s,88*s)
  gambarBoneka(c,o,p);c.restore();i++}
}
fs.writeFileSync(keluar,c0.toBuffer('image/jpeg',90))
