// Mesin kecil di balik BUKA-EDITOR.cmd. Hanya bisa dibuka dari PC ini (127.0.0.1) dan mati sendiri setelah jendelanya ditutup.
//   node Film/editor/server.mjs [nama folder episode] [--tanpa-jendela]
import '../../scripts/local-env.mjs'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {binary} from '../../scripts/common.mjs'
import {ekspor,MUTU,NAMA_EKSPOR} from './ekspor.mjs'
import {gambarKecil} from './siapkan.mjs'
const SINI=path.dirname(fileURLToPath(import.meta.url)),FILM=path.dirname(SINI),EPISODE=path.join(FILM,'episode'),PUSTAKA=path.join(FILM,'bahan','suara'),LARANG='7-berhak-cipta'
const arg=process.argv.slice(2),tanpaJendela=arg.includes('--tanpa-jendela'),PORT=Number(process.env.PORT)||4870
const punya=fs.readdirSync(EPISODE).filter(n=>fs.existsSync(path.join(EPISODE,n,'editor','proyek-awal.json'))).sort()
const nama=arg.find(a=>!a.startsWith('--'))||punya.at(-1)
if(!nama||!punya.includes(nama)){console.log('\nBelum ada film yang siap diedit. Minta Claude menyiapkannya dulu.');process.exit(1)}
const ROOT=path.join(EPISODE,nama,'editor'),HASIL=path.join(EPISODE,nama,'hasil'),AWAL=path.join(ROOT,'proyek-awal.json'),SAYA=path.join(ROOT,'proyek-saya.json')
const baca=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const tulis=(p,o)=>{const s=p+'.baru';fs.writeFileSync(s,JSON.stringify(o,null,1));fs.renameSync(s,p)}
const TIPE={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.mp4':'video/mp4','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.flac':'audio/flac','.wav':'audio/wav','.mp3':'audio/mpeg','.m4a':'audio/mp4'}
// Film gabungan memakai gambar dan suara scene lain di menit-N/editor (lihat gabung.mjs).
const milikFilm=b=>/^\.\.\/menit-\d+\/editor\//.test(b)?didalam(path.join(EPISODE,nama),b.slice(3)):didalam(ROOT,b)
const didalam=(dasar,p)=>{const q=path.resolve(dasar,p);if(q!==dasar&&!q.startsWith(dasar+path.sep))return null;return fs.existsSync(q)&&fs.statSync(q).isFile()?q:null}
function kirim(req,res,p){ // berkas dengan dukungan loncat posisi, dibutuhkan oleh pemutar video
 const n=fs.statSync(p).size,r=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||''),h={'content-type':TIPE[path.extname(p).toLowerCase()]||'application/octet-stream','accept-ranges':'bytes','cache-control':'no-cache'}
 let a=0,b=n-1;if(r){if(r[1])a=Number(r[1]);if(r[2])b=Math.min(b,Number(r[2]));if(!r[1]&&r[2]){a=Math.max(0,n-Number(r[2]));b=n-1}if(a>b||a>=n){res.writeHead(416,{'content-range':'bytes */'+n});return res.end()}h['content-range']=`bytes ${a}-${b}/${n}`}
 h['content-length']=b-a+1;res.writeHead(r?206:200,h);if(req.method==='HEAD')return res.end();const s=fs.createReadStream(p,{start:a,end:b});s.on('error',()=>res.destroy());res.on('close',()=>s.destroy());s.pipe(res)
}
const json=(res,o,k=200)=>{const b=Buffer.from(JSON.stringify(o));res.writeHead(k,{'content-type':'application/json','content-length':b.length,'cache-control':'no-store'});res.end(b)}
const badan=async(req,batas)=>{const L=[];let n=0;for await(const b of req){n+=b.length;if(n>batas)throw Error('Berkas terlalu besar.');L.push(b)}return Buffer.concat(L)}
// Proyek yang disimpan harus masuk akal dan hanya menunjuk berkas di folder editor.
function periksa(p){
 if(!p||!Array.isArray(p.gambar)||!Array.isArray(p.suara)||!Array.isArray(p.teks)||!p.sumber)throw Error('Isi proyek tidak lengkap.')
 for(const s of [...Object.values(p.sumber),...p.suara])if(!milikFilm(String(s.berkas)))throw Error('Berkas tidak ditemukan: '+s.berkas)
 for(const k of p.gambar)if(!p.sumber[k.sumber]||!Number.isInteger(k.a)||!Number.isInteger(k.b)||k.b<=k.a||!(k.laju>=.1&&k.laju<=8)||(k.beku!=null&&!(Number.isInteger(k.beku)&&k.beku>0&&k.beku<36000)))throw Error('Potongan gambar tidak wajar: '+k.nama)
 for(const u of p.teks)if(!(u.b>u.a)||(u.jenis==='foto'&&!p.sumber[u.kode]))throw Error('Teks tidak wajar: '+(u.teks||u.nama||u.jenis))
 for(const s of p.suara)if(!(s.mulai>=-60&&s.lama>0&&s.a>=0))throw Error('Potongan suara tidak wajar: '+s.nama)
 return p
}
const pustaka=()=>fs.readdirSync(PUSTAKA).filter(d=>d!==LARANG&&fs.statSync(path.join(PUSTAKA,d)).isDirectory()).map(d=>({map:d,berkas:fs.readdirSync(path.join(PUSTAKA,d)).filter(f=>/\.(mp3|wav|flac|m4a)$/i.test(f))}))
const aman=n=>n.normalize('NFKD').replace(/[^\w.-]+/g,'-').replace(/^-+|-+$/g,'').slice(-60)||'berkas'
const ff=a=>{const r=spawnSync(binary('ffmpeg'),['-v','error','-nostdin','-y',...a],{encoding:'utf8',windowsHide:true});if(r.status)throw Error('Berkas ini tidak bisa dibaca. '+r.stderr.slice(-200))}
const ukur=p=>JSON.parse(spawnSync(binary('ffprobe'),['-v','error','-show_entries','format=duration:stream=codec_type,nb_frames','-of','json',p],{encoding:'utf8',windowsHide:true}).stdout||'{}')
// Suara yang dipakai disalin ke folder editor episode sebagai FLAC 48 kHz, jadi proyeknya utuh walaupun pustaka berubah.
function masukSuara(asal,judul){
 const d=path.join(ROOT,'tambahan');fs.mkdirSync(d,{recursive:true});const kode=aman(path.parse(judul).name)+'-'+fs.statSync(asal).size.toString(36),t=path.join(d,kode+'.flac')
 if(!fs.existsSync(t))ff(['-i',asal,'-vn','-ac','2','-ar','48000','-sample_fmt','s16','-c:a','flac',t]);return {berkas:'tambahan/'+kode+'.flac',nama:path.parse(judul).name.replace(/[-_]+/g,' ').slice(0,60),total:Math.floor(Number(ukur(t).format?.duration||0)*1e4)/1e4}
}
function masukMedia(asal,judul){
 const ext=path.extname(judul).toLowerCase(),d=path.join(ROOT,'tambahan');fs.mkdirSync(d,{recursive:true})
 if(['.mp3','.wav','.flac','.m4a','.ogg','.aac'].includes(ext))return {suara:masukSuara(asal,judul)}
 const kode=aman(path.parse(judul).name)+'-'+fs.statSync(asal).size.toString(36),n=path.parse(judul).name.slice(0,60),pas='scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1'
 if(['.jpg','.jpeg','.png','.webp'].includes(ext)){const t=path.join(d,kode+'.jpg'),k=path.join(d,kode+'-kecil.jpg'),o=path.join(d,kode+'-asli.png');ff(['-i',asal,'-vf',"scale='min(1920,iw)':-1",'-frames:v','1',o]);ff(['-i',asal,'-vf',pas,'-frames:v','1','-q:v','2',t]);ff(['-i',t,'-vf','scale=160:90','-q:v','4',k]);return {gambar:{kode,nama:n,sumber:{berkas:'tambahan/'+kode+'.jpg',jenis:'foto',total:36000,kecil:'tambahan/'+kode+'-kecil.jpg'},tempel:{berkas:'tambahan/'+kode+'-asli.png',jenis:'foto',total:36000}}}}
 if(['.mp4','.mov','.webm','.mkv','.avi'].includes(ext)){
  const t=path.join(d,kode+'.mp4');if(!fs.existsSync(t)){ff(['-i',asal,'-an','-vf',pas+',fps=60,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','fast','-crf','16','-g','30','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',t+'.tmp.mp4']);fs.renameSync(t+'.tmp.mp4',t)}
  const total=Number(ukur(t).streams?.[0]?.nb_frames||0),k=path.join(d,kode+'-kecil.jpg');if(!total)throw Error('Video ini kosong.');gambarKecil(t,k,total)
  return {gambar:{kode,nama:n,sumber:{berkas:'tambahan/'+kode+'.mp4',jenis:'video',total,kecil:'tambahan/'+kode+'-kecil.jpg'}},suara:ukur(asal).streams?.some(s=>s.codec_type==='audio')?masukSuara(asal,judul):null}
 }
 throw Error('Jenis berkas ini belum bisa dipakai. Pakai video MP4, foto JPG/PNG, atau suara MP3/WAV.')
}
let kerja={jalan:false,maju:0,pesan:'',hasil:null},batal={}
function mulaiEkspor(mutu){
 if(kerja.jalan)throw Error('Ekspor sebelumnya masih berjalan.')
 const p=periksa(fs.existsSync(SAYA)?baca(SAYA):baca(AWAL)),keluar=path.join(HASIL,p.nama+NAMA_EKSPOR[mutu]+'.mp4'),mulai=Date.now();batal={};kerja={jalan:true,maju:0,pesan:'',hasil:null,mulai}
 ekspor({folder:ROOT,proyek:p,keluar,mutu,batal,lapor:x=>{kerja.maju=x}}).then(h=>{kerja={jalan:false,maju:1,hasil:h,nama:path.basename(h),besar:fs.statSync(h).size,lama:Date.now()-mulai,pesan:''}}).catch(e=>{kerja={jalan:false,maju:0,hasil:null,pesan:e.message}})
}
const layanan=http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://x'),jalan=decodeURIComponent(u.pathname),host=(req.headers.host||'').split(':')[0]
  // Situs lain di browser tidak boleh memerintah editor ini.
  if(!['127.0.0.1','localhost'].includes(host)||(req.headers.origin&&!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.origin))||(req.method!=='GET'&&req.method!=='HEAD'&&req.headers['x-editor']!=='1')){res.writeHead(403);return res.end()}
  if(req.method==='GET'||req.method==='HEAD'){
   if(jalan==='/')return kirim(req,res,path.join(SINI,'index.html'))
   if(jalan==='/hidup'){res.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-store'});res.write(':ok\n\n');hidup.add(res);const d=setInterval(()=>res.write(':\n\n'),15000);req.on('close',()=>{clearInterval(d);hidup.delete(res);terakhir=Date.now()});return}
   if(jalan==='/api/proyek'){const awal=baca(AWAL),saya=fs.existsSync(SAYA)?baca(SAYA):null;return json(res,{episode:nama,awal,saya:saya&&saya.versi===awal.versi?saya:null,pustaka:pustaka(),mutu:MUTU})}
   if(jalan==='/api/ekspor')return json(res,kerja)
   const peta=[['/aplikasi/',SINI],['/mesin/',path.join(FILM,'mesin')],['/ep/',ROOT],['/pustaka/',PUSTAKA],['/bahan/',path.join(FILM,'bahan')]].find(([a])=>jalan.startsWith(a))
   if(/^\/menit-\d+\/editor\//.test(jalan)){const p=milikFilm('..'+jalan);if(p&&TIPE[path.extname(p).toLowerCase()])return kirim(req,res,p)}
   if(peta){const p=didalam(peta[1],jalan.slice(peta[0].length));if(p&&!p.includes(LARANG)&&TIPE[path.extname(p).toLowerCase()])return kirim(req,res,p)}
   res.writeHead(404);return res.end()
  }
  if(req.method==='PUT'&&jalan==='/api/proyek'){const p=periksa(JSON.parse(await badan(req,2e7)));tulis(SAYA,p);return json(res,{ok:true})}
  if(req.method==='POST'){
   if(jalan==='/api/awal'){if(fs.existsSync(SAYA))fs.renameSync(SAYA,path.join(ROOT,'proyek-saya-sebelumnya.json'));return json(res,{awal:baca(AWAL)})}
   if(jalan==='/api/pustaka'){const {map,berkas}=JSON.parse(await badan(req,1e4)),p=didalam(PUSTAKA,path.join(String(map),String(berkas)));if(!p||p.includes(LARANG))throw Error('Suara tidak ditemukan.');return json(res,masukSuara(p,String(berkas)))}
   if(jalan==='/api/unggah'){const n=path.basename(u.searchParams.get('nama')||'berkas'),t=path.join(ROOT,'_unggah'+path.extname(n));fs.writeFileSync(t,await badan(req,2e9));try{return json(res,masukMedia(t,n))}finally{fs.rmSync(t,{force:true})}}
   if(jalan==='/api/ekspor'){const {mutu}=JSON.parse(await badan(req,1e4));if(!MUTU[mutu])throw Error('Pilihan mutu tidak dikenal.');mulaiEkspor(mutu);return json(res,{ok:true})}
   if(jalan==='/api/batal'){batal.ya=true;return json(res,{ok:true})}
   if(jalan==='/api/putar'||jalan==='/api/folder'){if(!kerja.hasil||!fs.existsSync(kerja.hasil))throw Error('Videonya belum ada.');jalan==='/api/putar'?spawn('explorer.exe',[kerja.hasil],{detached:true,stdio:'ignore'}).unref():spawn('explorer.exe',['/select,',kerja.hasil],{detached:true,stdio:'ignore'}).unref();return json(res,{ok:true})}
  }
  res.writeHead(404);res.end()
 }catch(e){if(!res.headersSent)json(res,{salah:e.message},400);else res.destroy()}
})
const hidup=new Set();let terakhir=Date.now()+60000
if(!tanpaJendela)setInterval(()=>{if(!hidup.size&&!kerja.jalan&&Date.now()-terakhir>20000)process.exit(0)},4000)
function buka(url){
 const e=['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe','C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe','C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].find(p=>fs.existsSync(p))
 e?spawn(e,['--app='+url,'--start-maximized'],{detached:true,stdio:'ignore'}).unref():spawn('cmd',['/c','start','',url],{detached:true,stdio:'ignore',windowsHide:true}).unref()
}
const alamat='http://127.0.0.1:'+PORT+'/'
layanan.on('error',e=>{if(e.code==='EADDRINUSE'){console.log('Editor sudah terbuka, jendelanya ditampilkan lagi.');if(!tanpaJendela)buka(alamat);setTimeout(()=>process.exit(0),1500)}else{console.log(e.message);process.exit(1)}})
layanan.listen(PORT,'127.0.0.1',()=>{console.log('\n Editor film terbuka: '+nama+'\n Jendela hitam ini mesinnya. Boleh dikecilkan, akan menutup sendiri setelah editor ditutup.\n '+alamat);if(!tanpaJendela)buka(alamat)})
