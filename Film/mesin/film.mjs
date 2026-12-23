// Pintu utama mesin film. Tambahkan --buka supaya hasilnya langsung dibuka.
//   node Film/mesin/film.mjs baru "Judul Film"             folder episode baru berisi contoh naskah
//   node Film/mesin/film.mjs cek  <folder episode>          papan cerita, satu gambar per bidikan
//   node Film/mesin/film.mjs coba <folder episode>          video kecil 960 x 540, cepat, untuk menilai
//   node Film/mesin/film.mjs buat <folder episode>          MP4 1920 x 1080 dengan suara
//   node Film/mesin/film.mjs gambar <folder episode> 3.5 8  gambar ukuran penuh pada detik tertentu
import '../../scripts/local-env.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import {binary,run,probe,root} from '../../scripts/common.mjs'
import {bacaNaskah,NAMA} from './naskah.mjs'
import {susun,tempo} from './sutradara.mjs'
import {FPS,aturFPS} from './akting.mjs'
import {pasangSuara,campur} from './suara.mjs'

const argumen=process.argv.slice(2),langsungBuka=argumen.includes('--buka')
const [mode='cek',masukan,...sisa]=argumen.filter(a=>a!=='--buka')
const EPISODE=path.join(root,'Film','episode')

function cariEpisode(){
 if(masukan&&masukan!=='terbaru'){
  const p=[path.resolve(masukan),path.join(EPISODE,masukan)].find(p=>fs.existsSync(p))
  if(!p)throw Object.assign(Error('Folder episode tidak ditemukan: '+masukan),{naskah:true})
  return fs.statSync(p).isDirectory()?p:path.dirname(p)
 }
 // Tanpa pilihan: episode yang naskahnya terakhir disimpan.
 const semua=fs.readdirSync(EPISODE).map(n=>path.join(EPISODE,n)).filter(p=>fs.existsSync(path.join(p,'naskah.txt')))
 if(!semua.length)throw Object.assign(Error('Belum ada episode di Film\\episode'),{naskah:true})
 return semua.sort((a,b)=>fs.statSync(path.join(b,'naskah.txt')).mtimeMs-fs.statSync(path.join(a,'naskah.txt')).mtimeMs)[0]
}
const jam=fr=>{const d=fr/FPS;return Math.floor(d/60)+':'+(d%60).toFixed(1).padStart(4,'0')}

const bukaBerkas=p=>{if(langsungBuka)spawn('explorer.exe',[p],{detached:true,stdio:'ignore'}).unref()}

async function episodeBaru(){
 let judul=masukan
 if(!judul){
  const {createInterface}=await import('node:readline/promises'),tanya=createInterface({input:process.stdin,output:process.stdout})
  judul=(await tanya.question('Ketik judul film lalu tekan Enter: ')).trim();tanya.close()
 }
 const nama=(judul||'').replace(/[^\p{L}\p{N} -]/gu,'').trim().replace(/\s+/g,'-')
 if(!nama)throw Object.assign(Error('Judul belum diisi, tidak ada yang dibuat'),{naskah:true})
 const nomor=Math.max(0,...fs.readdirSync(EPISODE).map(n=>parseInt(n)||0))+1
 const folder=path.join(EPISODE,String(nomor).padStart(2,'0')+'-'+nama),berkas=path.join(folder,'naskah.txt')
 fs.mkdirSync(path.join(folder,'suara'),{recursive:true})
 const contoh=fs.readFileSync(new URL('./contoh-naskah.txt',import.meta.url),'utf8').replace('{JUDUL}',()=>judul)
 fs.writeFileSync(berkas,contoh.replace(/\r?\n/g,'\r\n'),{flag:'wx'})
 console.log('Episode baru: '+folder);bukaBerkas(berkas)
}

async function utama(){
 if(mode==='baru')return episodeBaru()
 // Film jadi 60 bingkai per detik, hasil coba 30 supaya cepat.
 if(mode==='coba'||mode==='cek'||(mode==='potong'&&sisa[4]==='30'))aturFPS(30)
 const folder=cariEpisode(),film=bacaNaskah(path.join(folder,'naskah.txt'))
 pasangSuara(film,folder)
 const rencana=susun(film),hasil=path.join(folder,'hasil')
 fs.mkdirSync(hasil,{recursive:true})

 if(mode==='potong'){
  const [a,b,tujuan]=[Number(sisa[0]),Number(sisa[1]),sisa[2]],lebar=Number(sisa[3])||1920,tinggi=lebar*9/16,k=lebar/1280
  const {pelukis,canvas}=await import('./panggung.mjs')
  const lukis=pelukis(film,rencana),c=canvas(lebar,tinggi)
  const ff=spawn(binary('ffmpeg'),['-v','error','-nostdin','-y','-f','rawvideo','-pix_fmt','rgba','-s',lebar+'x'+tinggi,'-r',String(FPS),'-i','pipe:0','-c:v','libx264','-preset','veryfast','-crf','17','-threads','1','-pix_fmt','yuv420p','-an',tujuan],{stdio:['pipe','ignore','inherit'],windowsHide:true})
  const selesai=once(ff,'close')
  for(let fr=a;fr<b;fr++){
   c.setTransform(k,0,0,k,0,0);lukis(c,fr)
   const data=c.canvas.data()
   if(!ff.stdin.write(data))await once(ff.stdin,'drain')
   if((fr-a)%12===11)process.stdout.write('+12\n')
  }
  ff.stdin.end()
  const [kode]=await selesai
  if(kode)throw Error('ffmpeg berhenti dengan kode '+kode)
  return
 }

 const dialog=film.butir.filter(b=>b.jenis==='dialog'),bisu=dialog.filter(d=>!d.asal)
 console.log('\n'+film.judul+'  |  gaya '+film.gaya)
 const h=tempo(rencana)
 console.log(h.detik+' detik, '+h.bidikan+' bidikan, panjang tengah '+h.tengah+' detik (terpendek '+h.terpendek+', terpanjang '+h.terpanjang+')')
 console.log(dialog.length+' dialog, '+(dialog.length-bisu.length)+' punya rekaman'+(bisu.length?', belum ada suara: nomor '+bisu.map(b=>String(b.nomor).padStart(2,'0')).join(', '):''))

 if(mode==='cek'||mode==='gambar'){
  const {pelukis,canvas}=await import('./panggung.mjs')
  const lukis=pelukis(film,rencana)
  if(mode==='gambar'){
   for(const d of sisa.map(Number)){
    const c=canvas(1920,1080);c.scale(1.5,1.5);lukis(c,Math.min(rencana.total-1,Math.round(d*FPS)))
    const p=path.join(hasil,'gambar-'+d.toFixed(2)+'.jpg');fs.writeFileSync(p,c.canvas.toBuffer('image/jpeg',92));console.log(p)
   }
   return
  }
  const kolom=4,w=480,t=270,label=34,isi=rencana.shot,papan=canvas(kolom*w,Math.ceil(isi.length/kolom)*(t+label))
  papan.fillStyle='#17161b';papan.fillRect(0,0,papan.canvas.width,papan.canvas.height)
  isi.forEach((s,k)=>{
   const c=canvas(960,540);c.scale(.75,.75)
   const u=rencana.ucap.find(u=>u.a<s.b&&u.b>s.a),tengah=u?Math.max(s.a,Math.min(s.b-1,Math.round((Math.max(u.a,s.a)+Math.min(u.b,s.b))/2))):Math.floor(s.a+(s.b-s.a)*.62)
   lukis(c,tengah)
   const x=k%kolom*w,y=Math.floor(k/kolom)*(t+label)
   papan.drawImage(c.canvas,x,y,w-4,t-2)
   papan.fillStyle='#fff';papan.font='600 17px Bahnschrift, Arial'
   papan.fillText(s.no+'. '+s.jenis+(s.fokus!==undefined?' '+NAMA[s.fokus]+' '+s.rasa[s.fokus]:s.apa?' '+s.apa:'')+'   '+jam(s.a)+'   '+((s.b-s.a)/FPS).toFixed(1)+'s',x+8,y+t+20)
  })
  const p=path.join(hasil,'papan-cerita.jpg')
  fs.writeFileSync(p,papan.canvas.toBuffer('image/jpeg',90))
  console.log('Papan cerita: '+p);bukaBerkas(p)
  const daftar=path.join(hasil,'daftar-rekaman.txt')
  if(bisu.length){
   fs.writeFileSync(daftar,'Simpan rekaman di folder suara dengan nama ini (wav, mp3, m4a atau ogg)\r\n\r\n'+bisu.map(b=>String(b.nomor).padStart(2,'0')+'.wav   '+NAMA[b.tokoh]+' ['+b.emosi+']   '+b.teks).join('\r\n')+'\r\n')
   console.log('Daftar suara yang belum ada: '+daftar)
  }else fs.rmSync(daftar,{force:true})
  return
 }
 if(mode!=='buat'&&mode!=='coba')throw Object.assign(Error('Perintah tidak dikenal: '+mode),{naskah:true})

 // Tiga pekerja, satu inti prosesor dibiarkan bebas supaya komputer tetap bisa dipakai.
 const kerja=path.join(root,'.runtime','film-'+process.pid),jumlah=Math.min(3,Math.max(1,Math.ceil(rencana.total/FPS/2)))
 fs.mkdirSync(kerja,{recursive:true})
 const coba=mode==='coba',mulai=Date.now(),wav=path.join(kerja,'suara.wav')
 let selesai=0,persen=-1
 try{
  const bagian=Array.from({length:jumlah},(_,k)=>[Math.round(rencana.total*k/jumlah),Math.round(rencana.total*(k+1)/jumlah),path.join(kerja,'b'+k+'.mp4')])
  const semua=Promise.all(bagian.map(async([a,b,p])=>{
   const anak=spawn(process.execPath,[fileURLToPath(import.meta.url),'potong',folder,a,b,p,coba?960:1920,FPS].map(String),{stdio:['ignore','pipe','inherit'],windowsHide:true})
   anak.stdout.on('data',d=>{
    selesai+=12*(String(d).match(/\+12/g)||[]).length
    const q=Math.floor(selesai/rencana.total*10)*10
    if(q>persen){persen=q;console.log('Menggambar '+q+'%')}
   })
   const [kode]=await once(anak,'close')
   if(kode)throw Error('Bagian '+a+'-'+b+' gagal')
  }))
  campur(film,rencana,folder,wav)
  await semua
  fs.writeFileSync(path.join(kerja,'daftar.txt'),bagian.map(([,,p])=>"file '"+path.basename(p)+"'").join('\n'))
  const nama=film.judul.replace(/[^\p{L}\p{N} -]/gu,'').trim().replace(/\s+/g,'-')||'film',keluar=path.join(hasil,nama+(coba?'-coba':'')+'.mp4'),sementara=path.join(kerja,'jadi.mp4')
  run('ffmpeg',['-v','error','-nostdin','-y','-f','concat','-safe','0','-i',path.join(kerja,'daftar.txt'),'-i',wav,'-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-14:TP=-2:LRA=11','-ar','48000','-ac','2','-c:a','aac','-b:a','192k','-movflags','+faststart',sementara])
  const m=probe(sementara),v=m.streams.find(s=>s.codec_type==='video')
  if(Number(v.nb_frames)!==rencana.total)throw Error('Jumlah bingkai '+v.nb_frames+' seharusnya '+rencana.total)
  if(!m.streams.some(s=>s.codec_type==='audio'))throw Error('Suara tidak masuk ke video')
  // Versi lama disimpan, tidak ditimpa. Hanya video percobaan yang selalu diganti.
  if(!coba&&fs.existsSync(keluar))fs.renameSync(keluar,path.join(hasil,nama+'-lama-'+new Date(fs.statSync(keluar).mtimeMs).toISOString().slice(0,19).replace(/[:T]/g,'')+'.mp4'))
  fs.copyFileSync(sementara,keluar)
  console.log('Selesai dalam '+Math.round((Date.now()-mulai)/1000)+' detik\n'+keluar);bukaBerkas(keluar)
 }finally{fs.rmSync(kerja,{recursive:true,force:true})}
}
utama().catch(e=>{console.error('\n'+(e.naskah?e.message:e.stack));process.exitCode=1})
