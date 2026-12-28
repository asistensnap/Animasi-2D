// Mengukur tempo tiap scene dari menit-N.mjs, supaya film tidak terasa lambat.
//   node Film/mesin/ukur-tempo.mjs Film/episode/<folder film> [folder film pembanding ...]
// kata/menit = padatnya dialog. sepi = jeda di atas 3 detik tanpa orang bicara. tepi = detik sebelum kalimat pertama + sesudah kalimat terakhir. gambar = lama rata-rata satu gambar.
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
for(const folder of process.argv.slice(2)){
 console.log('\n'+path.basename(folder));let K=0,L=0,G=0,S=0,T=0
 for(let n=1;fs.existsSync(path.join(folder,'menit-'+n+'.mjs'));n++){
  const m=await import(pathToFileURL(path.resolve(folder,'menit-'+n+'.mjs')).href),lama=m.LAMA,gambar=m.BIDIKAN.length
  const d=m.DIALOG.map(q=>[q[1],m.T?.[q[0]]?.b??q[1]+(q[3]?.lama??0),q[2]]).sort((a,b)=>a[0]-b[0]);let akhir=d[0][0],sepi=[]
  for(const [a,b] of d){if(a-akhir>3)sepi.push((a-akhir).toFixed(1)+' dtk di '+Math.floor(akhir/60)+':'+String(Math.floor(akhir%60)).padStart(2,'0'));akhir=Math.max(akhir,b)}
  const kata=d.reduce((s,q)=>s+q[2].split(/\s+/).length,0),tepi=d[0][0]+lama-akhir;K+=kata;L+=lama;G+=gambar;S+=sepi.length;T+=tepi
  console.log(`scene ${n}: ${lama.toFixed(0)} dtk, ${(kata/lama*60).toFixed(0)} kata/menit, tepi ${tepi.toFixed(0)} dtk, gambar ${(lama/gambar).toFixed(1)} dtk, sepi: ${sepi.join('; ')||'tidak ada'}`)
 }
 console.log(`SEMUA: ${(L/60).toFixed(1)} menit, ${(K/L*60).toFixed(0)} kata/menit, tepi ${T.toFixed(0)} dtk, gambar ${(L/G).toFixed(1)} dtk, ${S} jeda sepi (${(S/L*60).toFixed(1)} per menit)`)
}
process.exit(0)
