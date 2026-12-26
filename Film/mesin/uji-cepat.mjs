// Membuktikan cepat.mjs tidak mengubah gambar: bingkai yang sama digambar dengan dan tanpa simpanan, lalu dibandingkan titik demi titik.
//   node Film/mesin/uji-cepat.mjs <menit-N.mjs> [detik awal ...] [--besar]
import path from 'node:path';import {pathToFileURL} from 'node:url'
import {createCanvas,W,H,siapkanLogo} from './adegan.mjs';import {cepatkan,hitung} from './cepat.mjs'
const [f,...sisa]=process.argv.slice(2),besar=sisa.includes('--besar'),M=await import(pathToFileURL(path.resolve(f)).href),ts=sisa.filter(x=>!isNaN(x)).map(Number);await siapkanLogo()
const buat=()=>{const w=besar?W:854,h=besar?H:480,kanvas=createCanvas(w,h),c=kanvas.getContext('2d'),k=h/H,asli=c.setTransform.bind(c);c.murni=asli;c.setTransform=(a,b,d,e,p,q)=>typeof a==='number'?asli(a*k,b*k,d*k,e*k,p*k,q*k):asli(a);return {kanvas,c}}
const A=buat(),B=buat();cepatkan(B.c);let ta=0,tb=0,beda=0,titik=0,n=0,parah=0
for(const t0 of ts.length?ts:[2,10,20,30])for(let j=0;j<12;j++){const t=t0+j/60
 const urut=j%2?[A,B]:[B,A];for(const U of urut){const m=performance.now();U.c.setTransform(1,0,0,1,0,0);U.c.globalAlpha=1;await M.lukis(U.c,t,true);U.c.setTransform(1,0,0,1,0,0);U.c.globalAlpha=1;M.tulis(U.c,t);const l=(U.isi=U.kanvas.data(),performance.now()-m);if(j>2)U===A?ta+=l:tb+=l}
 const a=A.isi,b=B.isi;let x=0,q=0,di=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);if(d){q++;if(d>x){x=d;di=i}}}if(x>1&&parah<4)console.log('  beda '+x+' di detik '+t.toFixed(3)+', titik ('+(di/4|0)%A.kanvas.width+','+((di/4|0)/A.kanvas.width|0)+')');beda=Math.max(beda,x);titik+=q;n+=a.length;if(x>1)parah++}
console.log('biasa',(ta/9/(ts.length||4)).toFixed(0)+' md','cepat',(tb/9/(ts.length||4)).toFixed(0)+' md','=',(ta/tb).toFixed(2)+'x | beda paling besar',beda,'dari 255 | titik berbeda',(100*titik/n).toFixed(3)+'% | bingkai beda >1:',parah,JSON.stringify(hitung));process.exit(beda>1?1:0)
