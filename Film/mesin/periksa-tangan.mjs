// Penjaga tangan. Pakai: node Film/mesin/periksa-tangan.mjs <menit-N.mjs>     Wajib BAIK sebelum contoh 480p dibuat.
// 1) Pose tangan hanya boleh berganti saat SELURUH gambarnya berganti (alir 'larut' atau potongan biasa), tidak saat kamera bergeser atau di tengah bidikan.
// 2) Tangan dan lengan tidak boleh dibengkokkan lewat ubahPose. Lengan yang harus bergerak = lapisan utuh yang berputar di bahu (lengan-naik.mjs).
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const berkas=process.argv[2];if(!berkas){console.log('Pakai: node Film/mesin/periksa-tangan.mjs <menit-N.mjs>');process.exit(1)}
const url=pathToFileURL(path.resolve(berkas)),M=await import(url),salah=[]
let RUAS={};try{({RUAS}=await import(new URL('aset/anggota.mjs',url)))}catch{}
const FPS=60,LENGAN=/lengan|tangan|jari|^hp$/,batas=6
for(const [nama,ambil] of Object.entries(M.muat)){
 const o=await ambil();if(!o?.main?.pose)continue
 let lalu=null,buruk=null
 for(let f=0;f<=M.LAMA*FPS;f++){
  const t=f/FPS,p=o.main.pose(t),kini=p.lengan?.kini
  if(lalu!==null&&kini!==lalu){const s=M.BIDIKAN.find(s=>Math.abs(s.a-t)<1.6/FPS),a=s?.alir;if(!s)salah.push(`${nama} ${t.toFixed(2)}: pose ${lalu} -> ${kini} berganti di tengah bidikan`);else if(a?.jenis==='luncur')salah.push(`${nama} ${t.toFixed(2)}: pose ${lalu} -> ${kini} berganti saat kamera bergeser`)}
  lalu=kini
  if(p.ubahPose&&RUAS[nama]?.[kini])for(const [n,g] of Object.entries(RUAS[nama][kini])){if(!LENGAN.test(n))continue
   const [x,y]=p.ubahPose(kini,...g.b),d=Math.hypot(x-g.b[0],y-g.b[1]);if(d>batas&&(!buruk||t-buruk>1)){salah.push(`${nama} ${t.toFixed(2)}: ${n} di pose ${kini} dibengkokkan ${d.toFixed(0)} titik`);buruk=t}}
 }
}
console.log(salah.length?salah.join('\n')+'\nTangan: SALAH':'Tangan: BAIK');process.exit(salah.length?1:0)
