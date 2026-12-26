// Lembar bingkai berurutan di tiap perpindahan. node lihat-gerak.mjs <menit-N.mjs> <keluar.jpg> <nomor bidikan...>
import path from 'node:path';import fs from 'node:fs';import {pathToFileURL} from 'node:url'
const [f,out,...no]=process.argv.slice(2),R=process.cwd(),M=await import(pathToFileURL(path.resolve(f))),{createCanvas,W,H}=await import(pathToFileURL(path.resolve('Film/mesin/adegan.mjs')))
const n=10,w=480,h=270,o=createCanvas(w*5+16,(h*2+30)*no.length),g=o.getContext('2d');g.fillStyle='#111';g.fillRect(0,0,o.width,o.height)
const k=createCanvas(W/2,H/2),c=k.getContext('2d'),asli=c.setTransform.bind(c);c.murni=asli;c.setTransform=(a,b,d,e,p,q)=>typeof a==='number'?asli(a/2,b/2,d/2,e/2,p/2,q/2):asli(a)
for(const [i,q] of no.entries()){const s=M.BIDIKAN[+q-1],a=s.alir,y=i*(h*2+30);g.fillStyle='#ffe14a';g.font='bold 20px Arial';g.fillText(q+'. '+s.cerita+'   '+(s.a-a.sblm).toFixed(2)+' s/d '+(s.a+a.ssdh).toFixed(2),6,y+20)
 for(let j=0;j<n;j++){const t=s.a-a.sblm+(a.sblm+a.ssdh)*(.12+.76*j/(n-1));await M.lukis(c,Math.min(M.LAMA-.02,t),true);g.drawImage(k,(j%5)*(w+4),y+26+Math.floor(j/5)*(h+2),w,h)}}
fs.writeFileSync(out,await o.encode('jpeg',86));console.log(out);process.exit(0)
