// Pemeriksa gerak kamera antar gambar (alir 'terbang'). node Film/mesin/periksa-kamera.mjs <menit-N.mjs>
// Patokan tempo film: puncak sekitar 1% layar tiap bingkai, paling tinggi 1,8% (pengguna, 27 Desember 2026: laju 2% ke atas terasa terlalu cepat).
// Yang dicari: laju yang melonjak atau patah, gerak yang terlalu cepat, dan gambar yang tidak sempat diam.
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {W,H} from './adegan.mjs'
import {kameraTerbang} from './terbang.mjs'
const M=await import(pathToFileURL(path.resolve(process.argv[2])).href),B=M.BIDIKAN,FPS=60,salah=[],{hypot,log,abs,max}=Math
// Gerak antar bingkai dalam persen lebar layar: geser dan zoom (di tepi layar).
const jaga=({x,y,z})=>({x:max(W/2/z+3,Math.min(W-W/2/z-3,x)),y:max(H/2/z+3,Math.min(H-H/2/z-3,y)),z}) // sama dengan jaga di panggung
const beda=(a,b)=>{const z=Math.sqrt(a.z*b.z);return hypot((b.x-a.x)*z/19.2,(b.y-a.y)*z/19.2,log(b.z/a.z)*50)}
let diamMin=9
for(let i=1;i<B.length;i++){const s=B[i],o=s.alir;if(o?.jenis!=='terbang')continue
 const V=[];for(let f=Math.ceil((s.a-o.sblm)*FPS)-2;f<=(s.a+o.ssdh)*FPS+1;f++){const t=f/FPS,ganti=o.dariB&&(t<s.a)!==(t+1/FPS<s.a);V.push(ganti?null:beda(kameraTerbang(t,B,jaga),kameraTerbang(t+1/FPS,B,jaga)))}
 const v=V.map((x,j)=>x??(V[j-1]+V[j+1])/2),puncak=max(...v);let patah=0,di=0;for(let j=1;j<v.length;j++){const d=abs(v[j]-v[j-1])/puncak;if(d>patah){patah=d;di=j}}
 const tepi=max(v[0],v[1],v[2],v.at(-1),v.at(-2),v.at(-3));if(tepi>.12)salah.push(`${i+1}: gambar meloncat saat kamera mulai atau berhenti (${tepi.toFixed(2)}% layar)`)
 const diam=(B[i+1]?B[i+1].a-(B[i+1].alir?.sblm??0):M.LAMA)-(s.a+o.ssdh);diamMin=Math.min(diamMin,diam)
 console.log(String(i+1).padStart(2),(s.cerita||s.nama).padEnd(40),(s.a-o.sblm).toFixed(2)+'-'+(s.a+o.ssdh).toFixed(2),'puncak',puncak.toFixed(1)+'%/bingkai','ubah laju',(patah*100).toFixed(0)+'%','lalu diam',diam.toFixed(2))
 if(puncak>1.8)salah.push(`${i+1}: terlalu cepat (${puncak.toFixed(1)}% layar tiap bingkai)`);if(patah>.22)salah.push(`${i+1}: laju melonjak ${(patah*100).toFixed(0)}% di bingkai ${di}`);if(diam<.12)salah.push(`${i+1}: gambarnya tidak sempat diam (${diam.toFixed(2)} dtk)`)
}
console.log(salah.length?'\nHARUS DIBETULKAN:\n  '+salah.join('\n  ')+'\nKamera: SALAH':'\nKamera: BAIK');process.exit(salah.length?1:0)
