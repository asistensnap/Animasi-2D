// Menyusun proyek editor menjadi satu MP4: gambar bersih + transisi + teks + suara.
//   import {ekspor} from './ekspor.mjs'; await ekspor({folder,proyek,keluar,mutu:'tinggi',lapor:f=>{}})
// folder = folder "editor" milik episode. Cara menggambarnya ada di susun.mjs, sama dengan yang dipakai editor.
import '../../scripts/local-env.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import {createCanvas,loadImage,ImageData} from '@napi-rs/canvas'
import {binary,run,probe,root} from '../../scripts/common.mjs'
import {pasangKanvas} from '../mesin/transisi.mjs'
import {pasangLogo} from '../mesin/tulisan.mjs'
import {W,H,FPS,jadwal,totalBingkai,lamaFilm,isiBingkai,setengahTransisi,bingkaiSumber,polos,gambarKlip,alihGambar,gambarTeks,gambarAkhir,bagianBicara,titikKeras,pengaliMundur,TURUN,NAIK,penguat} from './susun.mjs'
const {min,max,round,floor}=Math
const SR=48000,INI=fileURLToPath(import.meta.url),FILM=path.dirname(path.dirname(INI))
export const MUTU={tinggi:{crf:13,skala:1,nama:'1080p kualitas tinggi',untuk:'Untuk diunggah ke YouTube'},duaka:{crf:16,skala:4/3,nama:'2K (2560 x 1440)',untuk:'Gambarnya tidak lebih detail, tapi YouTube biasanya menampilkannya lebih tajam. Lebih lama'},ringan:{crf:23,skala:1,nama:'1080p ringan',untuk:'Ukuran kecil, untuk dikirim lewat chat'}}
export const NAMA_EKSPOR={tinggi:'-edit',duaka:'-edit-2K',ringan:'-edit-ringan'}
pasangKanvas(createCanvas)

// ---------- Gambar ----------
const awal=n=>String(max(0,(n-.25)/FPS))
const saring=(LX,LY)=>'scale='+LX+':'+LY+':flags=lanczos:in_color_matrix=bt709:in_range=tv,format=rgba'
async function satuBingkai(berkas,n,LX,LY){ // satu bingkai sebagai kanvas
 const d=spawn(binary('ffmpeg'),['-v','error','-nostdin','-ss',awal(n),'-i',berkas,'-frames:v','1','-vf',saring(LX,LY),'-f','rawvideo','-'],{stdio:['ignore','pipe','inherit'],windowsHide:true}),L=[]
 for await(const b of d.stdout)L.push(b);const b=Buffer.concat(L);if(b.length!==LX*LY*4)throw Error('Bingkai '+n+' tidak terbaca dari '+berkas)
 const k=createCanvas(LX,LY);k.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.buffer,b.byteOffset,b.length),LX,LY),0,0);return k
}
// Membaca bingkai berurutan dari satu video tanpa menumpuknya di memori.
function pembaca(berkas,mulai,jumlah,LX,LY){
 const d=spawn(binary('ffmpeg'),['-v','error','-nostdin','-threads','1','-ss',awal(mulai),'-i',berkas,'-frames:v',String(jumlah),'-vf',saring(LX,LY),'-f','rawvideo','-'],{stdio:['ignore','pipe','inherit'],windowsHide:true})
 const it=d.stdout[Symbol.asyncIterator]();let sisa=null;const isi=Buffer.allocUnsafe(LX*LY*4),data=new ImageData(new Uint8ClampedArray(isi.buffer,isi.byteOffset,isi.length),LX,LY)
 return {async maju(){let n=0;while(n<isi.length){if(!sisa){const q=await it.next();if(q.done)return null;sisa=q.value}const k=min(sisa.length,isi.length-n);sisa.copy(isi,n,0,k);n+=k;sisa=k<sisa.length?sisa.subarray(k):null}return data},tutup(){d.stdout.destroy();d.kill()}}
}
async function potong({folder,proyek:p,f0,f1,keluar,crf,skala=1}){
 pasangLogo(await loadImage(path.join(FILM,'bahan','logo-2d.png')))
 const LX=round(W*skala),LY=round(H*skala),lembar=()=>{const k=createCanvas(LX,LY),g=k.getContext('2d');g.scale(skala,skala);g.imageSmoothingQuality='high';return [k,g]}
 const J=jadwal(p),s=J.find(q=>f0>=q.f0&&f0<q.f1),sumber=k=>({...p.sumber[k.sumber],jalan:path.join(folder,p.sumber[k.sumber].berkas)})
 const tempelan={};for(const u of p.teks)if(u.jenis==='foto'&&u.a<=f1/FPS+.1&&u.b>=f0/FPS-.1)tempelan[u.kode]??=await loadImage(path.join(folder,p.sumber[u.kode].berkas))
 const kini=sumber(s.k),foto=kini.jenis==='foto'?await loadImage(kini.jalan):null
 const diam=async(q,n)=>{const [k,g]=lembar(),o=sumber(q.k),im=o.jenis==='foto'?await loadImage(o.jalan):await satuBingkai(o.jalan,n,LX,LY);gambarKlip(g,im,q.k,n<=q.k.a?0:1);return k}
 // Gambar diam dari klip sebelah, dipakai selama transisi.
 const dKiri=setengahTransisi(J,s.i),dKanan=J[s.i+1]?setengahTransisi(J,s.i+1):0
 const kiri=dKiri&&f0<s.f0+dKiri?await diam(J[s.i-1],J[s.i-1].k.b-1):null,kanan=dKanan&&f1>s.f1-dKanan?await diam(J[s.i+1],J[s.i+1].k.a):null
 const n0=bingkaiSumber(s,f0),baca=foto?null:pembaca(kini.jalan,n0,bingkaiSumber(s,f1-1)-n0+1,LX,LY)
 const [mentah,m]=lembar(),[klip,q]=lembar(),[kanvas,c]=lembar()
 if(foto)m.drawImage(foto,0,0,W,H)
 const ff=spawn(binary('ffmpeg'),['-v','error','-nostdin','-y','-f','rawvideo','-pix_fmt','rgba','-s',LX+'x'+LY,'-r',String(FPS),'-i','pipe:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf',String(crf),'-threads','1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-an',keluar],{stdio:['pipe','ignore','inherit'],windowsHide:true}),selesai=once(ff,'close')
 let di=n0-1;const halus=polos(s.k)
 for(let f=f0;f<f1;f++){
  if(baca){const mau=bingkaiSumber(s,f);let data=null;while(di<mau){const d=await baca.maju();if(!d)break;data=d;di++}if(data)m.putImageData(data,0,0)}
  const u=(f-s.f0)/max(1,s.f1-s.f0-1),{alih}=isiBingkai(J,f),t=f/FPS;let im=mentah
  if(!halus){gambarKlip(q,mentah,s.k,u);im=klip}
  c.setTransform(skala,0,0,skala,0,0);c.globalAlpha=1;c.imageSmoothingQuality='high'
  if(alih)alihGambar(c,alih.jenis,alih.u,alih.sesudah?kiri:im,alih.sesudah?im:kanan);else c.drawImage(im,0,0,W,H)
  gambarTeks(c,p,t,k=>tempelan[k]);gambarAkhir(c,p,t)
  if(!ff.stdin.write(kanvas.data()))await once(ff.stdin,'drain')
  if((f-f0)%15===14)process.stdout.write('+15\n')
 }
 baca?.tutup();ff.stdin.end();const [k]=await selesai;if(k)throw Error('ffmpeg '+k)
}

// ---------- Suara ----------
function bukaSuara(berkas,a,lama){
 const r=run2(['-v','error','-nostdin','-ss',String(max(0,a)),'-t',String(lama),'-i',berkas,'-ac','2','-ar',String(SR),'-f','f32le','-']);return new Float32Array(r.buffer,r.byteOffset,floor(r.length/4))
}
import {spawnSync} from 'node:child_process'
const run2=a=>{const r=spawnSync(binary('ffmpeg'),a,{windowsHide:true,maxBuffer:4e8});if(r.status)throw Error('Suara tidak terbaca: '+String(r.stderr).slice(-300));return Buffer.from(r.stdout)}
export function campur(folder,p,keluar){
 const L=lamaFilm(p),N=round(L*SR),x=new Float32Array(N*2)
 // Musik dan suasana mundur sedikit selama ada dialog.
 const bicara=bagianBicara(p),mundur=new Float32Array(N)
 for(const [a,b] of bicara){const i0=max(0,floor((a-TURUN)*SR)),i1=min(N,round((b+NAIK)*SR));for(let i=i0;i<i1;i++){const t=i/SR,v=t<a?(t-a+TURUN)/TURUN:t<=b?1:1-(t-b)/NAIK;if(v>mundur[i])mundur[i]=v}}
 for(const s of p.suara){
  const {a,m,h,g}=titikKeras(p,s);if(!g||a>=L||s.lama<=0)continue
  const y=bukaSuara(path.join(folder,s.berkas),s.a||0,s.lama),n=min(floor(y.length/2),round(s.lama*SR)),i0=round(a*SR),r=pengaliMundur(s.jalur)
  for(let i=max(0,-i0);i<n&&i0+i<N;i++){const t=i/SR,e=min(1,t/m,(n/SR-t)/h),q=i0+i,v=g*max(0,e)*(r<1?1-(1-r)*mundur[q]:1);x[q*2]+=y[i*2]*v;x[q*2+1]+=y[i*2+1]*v}
 }
 const P=penguat(p),d=p.akhir||0;for(let i=0;i<N;i++){const s=L-i/SR,v=P*(d&&s<d*.85?10**(-70*(1-max(0,s-.05)/(d*.85-.05))/20):1);x[i*2]*=v;x[i*2+1]*=v}
 const mentah=keluar+'.f32';fs.writeFileSync(mentah,Buffer.from(x.buffer))
 try{run('ffmpeg',['-v','error','-nostdin','-y','-f','f32le','-ar',String(SR),'-ac','2','-i',mentah,'-af','aresample=192000,alimiter=limit=0.8511:attack=3:release=60:level=false,aresample=48000','-c:a','pcm_s24le',keluar])}finally{fs.rmSync(mentah,{force:true})}
}

// ---------- Seluruh film ----------
export async function ekspor({folder,proyek:p,keluar,mutu='tinggi',lapor=()=>{},batal={}}){
 if(!p.gambar.length)throw Error('Belum ada gambar di garis waktu.')
 for(const s of p.suara)if(!fs.existsSync(path.join(folder,s.berkas)))throw Error('Berkas suara hilang: '+s.nama)
 const J=jadwal(p),total=totalBingkai(p),kerja=path.join(root,'.runtime','ekspor-'+process.pid+'-'+Date.now()),{crf,skala}=MUTU[mutu]
 fs.mkdirSync(kerja,{recursive:true})
 try{
  const wav=path.join(kerja,'suara.wav');campur(folder,p,wav);lapor(.04)
  const bagian=[];for(const s of J){const n=max(1,round((s.f1-s.f0)/240));for(let i=0;i<n;i++){const f0=s.f0+round((s.f1-s.f0)*i/n),f1=s.f0+round((s.f1-s.f0)*(i+1)/n);if(f1>f0)bagian.push({f0,f1,keluar:path.join(kerja,'b'+String(bagian.length).padStart(4,'0')+'.mp4')})}}
  fs.writeFileSync(path.join(kerja,'proyek.json'),JSON.stringify(p))
  const antre=[...bagian].sort((a,b)=>(b.f1-b.f0)-(a.f1-a.f0)),anak=new Set();let sudah=0
  const pekerja=async()=>{for(let b;(b=antre.shift());){
   if(batal.ya)throw Error('Dibatalkan')
   const q=path.join(kerja,path.basename(b.keluar)+'.json');fs.writeFileSync(q,JSON.stringify({folder,proyek:path.join(kerja,'proyek.json'),...b,crf,skala}))
   const a=spawn(process.execPath,[INI,'potong',q],{stdio:['ignore','pipe','pipe'],windowsHide:true});anak.add(a);let salah='';a.stderr.on('data',d=>{salah+=d})
   a.stdout.on('data',d=>{sudah+=15*(String(d).match(/\+15/g)||[]).length;lapor(.04+.92*min(1,sudah/total));if(batal.ya)a.kill()})
   const [k]=await once(a,'close');anak.delete(a);if(batal.ya)throw Error('Dibatalkan');if(k)throw Error('Bagian '+b.f0+' gagal: '+salah.slice(-500))
  }}
  try{await Promise.all([pekerja(),pekerja(),pekerja()])}catch(e){for(const a of anak)a.kill();throw e}
  fs.writeFileSync(path.join(kerja,'d.txt'),bagian.map(b=>"file '"+path.basename(b.keluar)+"'").join('\n'));const sem=path.join(kerja,'jadi.mp4')
  run('ffmpeg',['-v','error','-nostdin','-y','-f','concat','-safe','0','-i',path.join(kerja,'d.txt'),'-i',wav,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',sem])
  const v=probe(sem).streams.find(s=>s.codec_type==='video');if(Number(v.nb_frames)!==total)throw Error('Bingkai '+v.nb_frames+' seharusnya '+total)
  // Video lama baru dihapus setelah versi baru tersalin utuh, supaya folder hasil tidak penuh.
  fs.mkdirSync(path.dirname(keluar),{recursive:true});const lama=keluar+'.lama';if(fs.existsSync(keluar))fs.renameSync(keluar,lama)
  fs.copyFileSync(sem,keluar);if(fs.statSync(keluar).size!==fs.statSync(sem).size)throw Error('Salinan tidak utuh, video lama masih ada: '+lama)
  fs.rmSync(lama,{force:true});lapor(1);return keluar
 }finally{fs.rmSync(kerja,{recursive:true,force:true,maxRetries:5,retryDelay:300})}
}
if(process.argv[1]&&path.resolve(process.argv[1])===INI&&process.argv[2]==='potong'){const q=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));await potong({...q,proyek:JSON.parse(fs.readFileSync(q.proyek,'utf8'))})}
