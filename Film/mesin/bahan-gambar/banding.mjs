// Tokoh rakitan di samping gambar aslinya: node banding.mjs Nama keluar.png
import {muatBoneka,gambarBoneka} from '../rig/boneka.mjs'
import {createCanvas} from '../rig/mesh.mjs'
import fs from 'node:fs'
const [nama,keluar]=process.argv.slice(2),o=await muatBoneka(nama);await o.kepala('b1');const R=o.R
const c0=createCanvas(R.lebar+80,R.tinggi),c=c0.getContext('2d');c.fillStyle='#00ff00';c.fillRect(0,0,c0.width,c0.height)
c.translate((R.kaki.dekatT[0]+R.kaki.jauhT[0])/2+40,R.kaki.dekatT[1]);gambarBoneka(c,o,{})
fs.writeFileSync(keluar,c0.toBuffer('image/png'))
