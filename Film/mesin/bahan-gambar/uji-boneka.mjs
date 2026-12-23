// Lembar uji rangka: node uji-boneka.mjs Nama keluar.jpg
import {muatBoneka,gambarBoneka} from '../rig/boneka.mjs'
import {createCanvas} from '../rig/mesh.mjs'
import fs from 'node:fs'
const [nama,keluar,baju='rangka']=process.argv.slice(2),o=await muatBoneka(nama,baju);for(const s of ['b1','b3','b6','b8','e4','e8','f1'])await o.kepala(s)
const c0=createCanvas(1920,1080),c=c0.getContext('2d');c.fillStyle='#9fb4cc';c.fillRect(0,0,1920,1080)
const pose=[
 {},
 {toleh:.8,wajah:'b1',mulut:'b3',condong:.05,tangan0:{x:.42,y:.42,bentuk:'tunjuk',tekuk:-.1,siku:1},tangan1:{x:.3,y:.72,bentuk:'lemas'}},
 {toleh:-.6,tunduk:.6,wajah:'e8',condong:.12,tangan0:{x:.30,y:.30,bentuk:'kepal',siku:1},tangan1:{x:.32,y:.42,bentuk:'buka'}},
 {wajah:'e4',condong:-.05,miring:-.1,tangan0:{x:-.02,y:.60,bentuk:'kepal',siku:1,pendek:.1},tangan1:{x:.2,y:.62,bentuk:'kepal',siku:-1},bahu0:14,bahu1:14},
 {condong:.06,wajah:'b8',tangan0:{x:.30,y:.86,bentuk:'lemas'},tangan1:{x:-.25,y:.92,bentuk:'lemas'},kaki0:{x:-90,y:-14,putar:.35},kaki1:{x:70,y:0,putar:-.25}},
 {wajah:'f1',condong:.04,tangan0:{x:-.30,y:.92},tangan1:{x:.35,y:.84},kaki0:{x:95,y:0,putar:-.25},kaki1:{x:-85,y:-22,putar:.5}}]
const s=.68;let i=0
for(const p of pose){c.save();c.translate(165+i*318,1040);c.scale(s,s);const t0=performance.now();gambarBoneka(c,o,p,{arah:i===3?-1:1});c.restore();if(i<2)console.log(nama,(performance.now()-t0).toFixed(0)+' ms');i++}
fs.writeFileSync(keluar,c0.toBuffer('image/jpeg',90))
