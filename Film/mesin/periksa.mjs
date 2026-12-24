// Pemeriksaan gerak satu menit film sebelum contohnya dikirim. Tokoh tidak dilukis, hanya letaknya yang dihitung, jadi cepat (sekitar 1 menit).
//   node mesin/periksa.mjs episode/<nama-episode>/menit-2.mjs
// Yang dicari: potongan yang meloncat, kepala yang melompat atau goyang, pose atau bentuk kepala yang berganti di tengah bidikan, leher yang tidak menyatu.
import '../../scripts/local-env.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createCanvas,W,H} from './adegan.mjs'
import {catatan} from './rig/boneka.mjs'
import {TRANSISI} from './transisi.mjs'
const {abs,min,max,hypot,round,ceil}=Math,FPS=60
const file=process.argv[2];if(!file){console.log('Pakai: node mesin/periksa.mjs episode/<episode>/menit-N.mjs');process.exit(2)}
const letak=[path.resolve(file),fileURLToPath(new URL('../'+file.replaceAll('\\','/').replace(/^Film\//,''),import.meta.url))].find(p=>fs.existsSync(p));if(!letak)throw Error('Berkas tidak ada: '+file)
const M=await import(pathToFileURL(letak).href),B=M.BIDIKAN,total=round(M.LAMA*FPS),K=.1
const kanvas=createCanvas(W*K,H*K),c=kanvas.getContext('2d'),asli=c.setTransform.bind(c);c.murni=asli;c.setTransform=(a,b,d,e,f,g)=>typeof a==='number'?asli(a*K,b*K,d*K,e*K,f*K,g*K):asli(a)
// Untuk periksa_video.py: letak potongan dan bentuk mulut tiap bingkai.
if(process.argv[3]==='--bibir'){const bibir=[];for(const u of M.UCAPAN.filter(u=>M.muat[u.siapa])){const A=await M.muat[u.siapa]();let s='';for(let t=u.a;t<u.b;t+=1/FPS)s+=(A.main.pose(t).mulut||'-').slice(-1);bibir.push([u.id,u.a,s])}
 fs.writeFileSync(process.argv[4],JSON.stringify({potongan:B.map(s=>[s.a,s.alih?.[1]??TRANSISI[s.alih?.[0]]?.lama??0]),bibir}));process.exit(0)}
catatan.aktif=true
const F=B.map(s=>ceil(s.a*FPS-1e-6)),ke=f=>{let i=0;while(i+1<F.length&&F[i+1]<=f)i++;return i}
const bingkai=[];for(let f=0;f<total;f++){catatan.isi=[];await M.lukis(c,f/FPS,true);bingkai.push(catatan.isi.map(x=>({...x,mata:x.mata.map(v=>v/K),dagu:x.dagu.map(v=>v/K),ubun:x.ubun.map(v=>v/K),skala:x.skala/K})))}
const salah=[],lihat=[],kata=t=>t.toFixed(2)+' dtk',DAGU={}
const letakDagu=n=>DAGU[n]??=(p=>fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):{})(fileURLToPath(new URL('../tokoh-anime/'+n+'/potongan/menyatu/dagu.json',import.meta.url)))
// 1. Potongan gambar: tokoh yang sama, sudut sama, ukuran hampir sama = meloncat.
for(let i=1;i<B.length;i++){
 if(B[i].alih?.[0]&&B[i].alih[0]!=='potong')continue
 const A=bingkai[F[i]-1],Z=bingkai[F[i]],s0=B[i-1].sudut,s1=B[i].sudut
 for(const a of A){const z=Z.find(x=>x.nama===a.nama);if(!z)continue;const besar=max(z.skala/a.skala,a.skala/z.skala),geser=hypot(z.mata[0]-a.mata[0],z.mata[1]-a.mata[1])/W
  const tampak=x=>x.mata[0]>0&&x.mata[0]<W&&x.mata[1]>0&&x.mata[1]<H;if(!tampak(a)||!tampak(z))continue
  if((s0||'')===(s1||'')&&besar<1.2&&geser<.14)salah.push(kata(B[i].a)+'  potongan "'+B[i].nama+'" meloncat: '+a.nama+' ukurannya hanya berubah '+round((besar-1)*100)+'% dan bergeser '+round(geser*100)+'% layar')}
}
// 2. Di dalam bidikan: kepala (tanpa gerak kamera), pose dan wajah.
for(let i=0;i<B.length;i++){
 const a=F[i],b=F[i+1]??total,jejak={}
 for(let f=a;f<b;f++){const k=B[i].cam(f/FPS);for(const x of bingkai[f])(jejak[x.nama]??=[]).push({f,x:(x.mata[0]-W/2)/k.z+k.x,y:(x.mata[1]-H/2)/k.z+k.y,kepala:abs(x.dagu[1]-x.ubun[1])/k.z,...x})}
 for(const [n,J] of Object.entries(jejak)){
  let lompat=0,di=0,goyang=0,arah=[0,0],ujung=[J[0].x,J[0].y]
  for(let j=1;j<J.length;j++){const p=J[j-1],q=J[j],r=J[j-2],h=q.kepala
   if(q.f!==p.f+1)continue
   if(q.pose!==p.pose&&!q.pudar)salah.push(kata(q.f/FPS)+'  pose '+n+' berganti di tengah bidikan "'+B[i].nama+'": '+p.pose+' ke '+q.pose)
   if(q.wajah!==p.wajah){const D=letakDagu(n),u=D[p.wajah],v=D[q.wajah];if(u&&v&&hypot(u[0]-v[0],u[1]-v[1])>14)(hypot(u[0]-v[0],u[1]-v[1])>20?salah:lihat).push(kata(q.f/FPS)+'  bentuk kepala '+n+' berganti di tengah bidikan "'+B[i].nama+'": '+p.wajah+' ke '+q.wajah+' (dagu bergeser '+round(hypot(u[0]-v[0],u[1]-v[1]))+' titik)')}
   if(r&&r.f===q.f-2){const d=hypot(q.x-2*p.x+r.x,q.y-2*p.y+r.y)/h*100;if(d>lompat){lompat=d;di=q.f}}
   ;[q.x,q.y].forEach((v,k)=>{const d=v-ujung[k];if(!arah[k]){if(abs(d)>h*.012){arah[k]=Math.sign(d);ujung[k]=v}}else if(Math.sign(d)===arah[k])ujung[k]=v;else if(abs(d)>h*.012){goyang++;arah[k]*=-1;ujung[k]=v}})
  }
  const lama=J.length/FPS;if(lompat>1.1)salah.push(kata(di/FPS)+'  kepala '+n+' melompat di "'+B[i].nama+'" ('+lompat.toFixed(2)+'% tinggi kepala per bingkai)')
  if(goyang/lama>1.6&&goyang>2)salah.push(kata(B[i].a)+'  kepala '+n+' goyang di "'+B[i].nama+'": '+goyang+' kali balik arah dalam '+lama.toFixed(1)+' dtk')
 }
}
// 3. Leher dan transisi.
for(const n of new Set(bingkai.flat().filter(x=>!x.menyatu).map(x=>x.nama)))(file.includes('menit-1')?lihat:salah).push('Leher '+n+' belum menyatu dengan badan. Pakai muatBoneka(...,{menyatu:true}) dan bahan-gambar/leher_menyatu.py')
const T=B.filter(s=>s.alih?.[0]&&s.alih[0]!=='potong');if(T.length>M.LAMA/8)salah.push('Transisi terlalu banyak: '+T.length+' dalam '+M.LAMA+' detik');if(T.some(s=>s.alih[0]==='halus'))salah.push('Transisi "halus" membuat wajah bertumpuk, jangan dipakai')
console.log(B.length+' bidikan, '+T.length+' transisi ('+T.map(s=>TRANSISI[s.alih[0]].nama+' '+s.a.toFixed(1)).join(', ')+')')
if(lihat.length)console.log('\nPerlu dilihat:\n'+lihat.map(x=>'  '+x).join('\n'))
console.log(salah.length?'\nHARUS DIBETULKAN:\n'+salah.map(x=>'  '+x).join('\n'):'\nGerak, potongan dan leher: BAIK');process.exit(salah.length?1:0)
