// Pemeriksaan otomatis mesin film. Tidak mengubah episode apa pun.
//   node Film/mesin/uji.mjs                 naskah, bidikan dan bibir untuk semua episode
//   node Film/mesin/uji.mjs 01-Tiang-Listrik  ditambah pemeriksaan MP4 episode itu
import '../../scripts/local-env.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {binary,run,root} from '../../scripts/common.mjs'
import {bacaNaskah,urai} from './naskah.mjs'
import {susun} from './sutradara.mjs'
import {FPS,bicara,lips} from './akting.mjs'
import {pasangSuara,buka} from './suara.mjs'

let gagal=0
const cek=(nama,benar,ket='')=>{if(!benar)gagal++;console.log((benar?'  BAIK   ':'  GAGAL  ')+nama+(ket?'  ('+ket+')':''))}
const EPISODE=path.join(root,'Film','episode')
const muat=folder=>{const film=bacaNaskah(path.join(folder,'naskah.txt'));pasangSuara(film,folder);return {film,r:susun(film)}}

console.log('\nNaskah salah harus ditolak dengan nomor baris')
for(const [isi,baris] of [
 ['JUDUL: A\nLOKASI: hutan\nADIT: Halo',2],
 ['JUDUL: A\nLOKASI: gang\nBUDI: Halo',3],
 ['JUDUL: A\nLOKASI: gang\nADIT [lapar]: Halo',3],
 ['JUDUL: A\nLOKASI: gang\n(terbang NARA)\nADIT: Halo',3]
]){
 let pesan=''
 try{urai(isi)}catch(e){pesan=e.message}
 cek(isi.split('\n')[baris-1],new RegExp('[Bb]aris '+baris+'\\b').test(pesan),pesan.split('\n').find(b=>/baris/i.test(b))?.trim()??'tidak ada pesan')
}

const korelasi=(x,y)=>{
 const n=x.length,mx=x.reduce((a,b)=>a+b,0)/n,my=y.reduce((a,b)=>a+b,0)/n
 let a=0,b=0,c=0
 for(let i=0;i<n;i++){a+=(x[i]-mx)*(y[i]-my);b+=(x[i]-mx)**2;c+=(y[i]-my)**2}
 return a/Math.sqrt(b*c||1)
}
for(const nama of fs.readdirSync(EPISODE).filter(n=>fs.existsSync(path.join(EPISODE,n,'naskah.txt')))){
 const {r}=muat(path.join(EPISODE,nama)),{shot,ucap}=r
 console.log('\n'+nama)
 cek('Bidikan bersambung tanpa celah',shot.every((s,k)=>s.b>s.a&&s.a===(k?shot[k-1].b:0))&&shot.at(-1).b===r.total,shot.length+' bidikan')
 cek('Ucapan tidak bertumpuk',ucap.every((u,k)=>!k||u.a>=ucap[k-1].b))
 // Yang bicara harus terlihat selama ia bicara.
 cek('Yang bicara selalu ada di gambar',ucap.every(u=>shot.filter(s=>s.a<u.b&&s.b>u.a).every(s=>s.hadir[u.tokoh]&&(['berdua','lebar'].includes(s.jenis)||s.fokus===u.tokoh))))
 // Bukaan bibir dibandingkan dengan keras suara, juga saat digeser maju mundur, untuk mencari keterlambatan.
 const geseran=[-4,-3,-2,-1,0,1,2,3,4],buka=[],keras=geseran.map(()=>[])
 let bocor=0,sunyi=0,lantang=0,bungkam=0
 for(const u of ucap)for(let fr=0;fr<u.b-u.a;fr++){
  const l=bicara(u,fr,r.gaya),e=u.wave[Math.round((fr+.5)/FPS*60)]??0
  if(e>.35){lantang++;if(l.energi<.05)bungkam++}
  if(fr>=4&&fr<u.b-u.a-4){
   buka.push(l.energi)
   geseran.forEach((d,n)=>{const k=Math.round((fr+.5+d)/FPS*60);keras[n].push([-2,-1,0,1,2].reduce((s,j)=>s+(u.wave[k+j]??0),0)/5)})
  }
  const diam=[-3,-2,-1,0,1,2,3].every(d=>(u.wave[Math.round((fr+.5+d)/FPS*60)]??0)<.02)
  if(diam){sunyi++;if(Math.abs(l.lip[1]-lips.rest[1])>Math.abs(lips.A[1]-lips.rest[1])*.25)bocor++}
 }
 // Puncak parabola memberi keterlambatan lebih halus daripada satu bingkai.
 const k=keras.map(x=>korelasi(buka,x)),n=Math.min(7,Math.max(1,k.indexOf(Math.max(...k)))),[p,q,s]=k.slice(n-1,n+2)
 const telat=-(geseran[n]+.5*(p-s)/(p-2*q+s))*1000/FPS
 cek('Bibir tidak tertinggal dari suara',q>.7&&Math.abs(telat)<15,'selisih '+telat.toFixed(0)+' ms, kecocokan '+q.toFixed(2))
 cek('Mulut terbuka saat suara keras',bungkam<=lantang*.03,bungkam+' dari '+lantang+' bingkai keras tertutup')
 cek('Bibir tertutup saat hening',bocor<=sunyi*.05,bocor+' dari '+sunyi+' bingkai hening')
}

const pilih=process.argv[2]
if(pilih){
 const folder=path.join(EPISODE,pilih),{film,r}=muat(folder),hasil=path.join(folder,'hasil')
 const mp4=fs.readdirSync(hasil).filter(n=>n.endsWith('.mp4')&&!/-lama-/.test(n)).map(n=>path.join(hasil,n)).sort((a,b)=>fs.statSync(b).mtimeMs-fs.statSync(a).mtimeMs)[0]
 if(!mp4){console.log('\nBelum ada MP4 di '+hasil);process.exit(1)}
 console.log('\n'+path.basename(mp4))
 const m=JSON.parse(run('ffprobe',['-v','error','-show_entries','stream=codec_type,width,height,nb_frames,start_time,duration','-of','json',mp4])),v=m.streams.find(s=>s.codec_type==='video'),a=m.streams.find(s=>s.codec_type==='audio')
 cek('Jumlah bingkai sesuai naskah',Number(v.nb_frames)===r.total,v.width+' x '+v.height+', '+v.nb_frames+' bingkai')
 cek('Gambar dan suara mulai bersamaan',Math.abs((v.start_time??0)-(a.start_time??0))<.03&&Math.abs(v.duration-a.duration)<.1,'beda panjang '+Math.abs(v.duration-a.duration).toFixed(3)+' detik')

 // Cari letak tiap rekaman di dalam suara film. Selisihnya harus di bawah satu bingkai.
 const kecil=x=>{const n=Math.floor(x.length/8),o=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=0;j<8;j++)s+=x[i*8+j];o[i]=s/8}return o}
 const jadi=kecil(buka(mp4)),geser=[]
 for(const u of r.ucap.filter(u=>u.pcm)){
  const x=kecil(u.pcm).subarray(0,12000),awal=Math.round(u.a/FPS*6000)
  let bagus=-1,letak=0
  for(let d=-1500;d<=1500;d++){
   if(awal+d<0)continue
   let s=0,p=0
   for(let i=0;i<x.length;i+=2){const y=jadi[awal+d+i]||0;s+=x[i]*y;p+=y*y}
   const n=s/Math.sqrt(p||1);if(n>bagus){bagus=n;letak=d}
  }
  geser.push(letak/6)
 }
 cek('Letak semua dialog tepat',geser.length>0&&geser.every(g=>Math.abs(g)<1000/FPS),geser.length+' dialog, meleset paling jauh '+Math.max(0,...geser.map(Math.abs)).toFixed(1)+' ms')

 // Bingkai dari MP4 harus paling mirip dengan gambar bernomor sama, bukan tetangganya.
 const {pelukis,canvas}=await import('./panggung.mjs')
 const lukis=pelukis(film,r),w=480,t=270,c=canvas(w,t)
 const pilihan=r.ucap.filter((_,k)=>k%Math.ceil(r.ucap.length/5)===0).map(u=>Math.round((u.a+u.b)/2))
 let tepat=0
 for(const fr of pilihan){
  const q=spawnSync(binary('ffmpeg'),['-v','error','-nostdin','-ss',String(Math.max(0,(fr-.5)/FPS)),'-i',mp4,'-frames:v','1','-vf','scale='+w+':'+t+':flags=area','-f','rawvideo','-pix_fmt','rgba','pipe:1'],{maxBuffer:1e7,windowsHide:true}).stdout
  const beda=[-4,-2,0,2,4].map(d=>{
   c.setTransform(w/1280,0,0,w/1280,0,0);lukis(c,fr+d)
   const g=c.canvas.data();let s=0
   for(let i=0;i<g.length;i+=4)s+=Math.abs(g[i]-q[i])+Math.abs(g[i+1]-q[i+1])
   return s/(g.length/2)
  })
  if(beda.indexOf(Math.min(...beda))===2)tepat++
 }
 cek('Gambar di MP4 sesuai waktunya',tepat===pilihan.length,tepat+' dari '+pilihan.length+' contoh')
}
console.log(gagal?'\n'+gagal+' pemeriksaan GAGAL':'\nSemua pemeriksaan baik')
process.exitCode=gagal?1:0
