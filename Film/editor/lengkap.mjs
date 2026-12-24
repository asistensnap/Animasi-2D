// Memasang pembuka dan penutup tetap ke film gabungan: OPENING + film + CLOSING jadi satu MP4 1080p.
//   node Film/editor/lengkap.mjs <nama-episode>        hasil: hasil/<nama film>-LENGKAP.mp4
// Urutan: gabung.mjs (gambar film) -> python mesin/ratakan_film.py (suara rata) -> lengkap.mjs.
// Gambar film tidak dikompres ulang: potongannya disalin apa adanya dari MP4 gabungan. Yang digambar hanya pembuka, penutup, dan beberapa detik sebelum penutup.
// Suaranya dicampur lagi dari proyek-awal.json, jadi hasil ratakan_film.py langsung terpakai.
import '../../scripts/local-env.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import {run,probe,root} from '../../scripts/common.mjs'
import {FPS} from './susun.mjs'
import {campur} from './ekspor.mjs'
import {A,Z} from '../pembuka-penutup/pembuka-penutup.mjs'
const FILM=path.dirname(path.dirname(fileURLToPath(import.meta.url))),EP=path.join(FILM,'episode',process.argv[2]||''),ED=path.join(EP,'editor'),PP=path.join(FILM,'pembuka-penutup','pembuka-penutup.mjs')
const p=JSON.parse(fs.readFileSync(path.join(ED,'proyek-awal.json'),'utf8')),film=path.join(EP,'hasil',p.nama+'.mp4'),keluar=path.join(EP,'hasil',p.nama.replace(/-(scene|menit)-.*$/,'')+'-LENGKAP.mp4')
const SAPU=78 // bingkai awal penutup (1,3 detik) yang menyapu detik terakhir film
// Sama persis dengan potongan di ekspor.mjs, supaya semua bagian bisa disambung tanpa dikompres ulang.
export const SETELAN=['-c:v','libx264','-preset','veryfast','-crf','13','-threads','1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709']
const kerja=path.join(root,'.runtime','lengkap-'+process.pid),di=n=>path.join(kerja,n),mulai=Date.now(),lapor=t=>console.log(Math.round((Date.now()-mulai)/1000)+' detik: '+t)
const jalan=async(alat,arg)=>{const a=spawn(alat,arg,{stdio:['ignore','ignore','pipe'],windowsHide:true});let s='';a.stderr.on('data',d=>s+=d);const [k]=await once(a,'close');if(k)throw Error(path.basename(alat)+' '+arg.slice(0,4).join(' ')+': '+s.slice(-600))}
const parameter=f=>{run('ffmpeg',['-v','error','-nostdin','-y','-i',f,'-map','0:v','-c','copy','-frames:v','1','-bsf:v','h264_mp4toannexb,filter_units=pass_types=7-8','-f','h264',di('sps')]);return fs.readFileSync(di('sps')).toString('hex')}
fs.mkdirSync(kerja,{recursive:true})
try{
 const total=Number(probe(film).streams.find(s=>s.codec_type==='video').nb_frames),harap=p.gambar.reduce((j,g)=>j+(g.b-g.a)/(g.laju||1),0);if(Math.abs(total-harap)>1)throw Error('MP4 gabungan berisi '+total+' bingkai, proyeknya '+harap+'. Jalankan gabung.mjs dulu.')
 const potong=total-SAPU // film berjalan penuh sampai bingkai ini, lalu sapuan penutup mulai menutupnya
 const kunci=run('ffprobe',['-v','error','-select_streams','v','-show_entries','packet=pts_time,flags','-of','csv=p=0',film]).split(/\r?\n/).filter(b=>/,K/.test(b)).map(b=>Math.round(parseFloat(b)*FPS)).filter(n=>n<=potong).at(-1)
 // Gambar film di balik pembuka (gambar pertama) dan penutup (detik terakhir)
 const JPG=['-vf','scale=in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601:out_range=pc,format=yuvj444p','-q:v','1','-qmin','1']
 for(const d of ['awal','akhir'])fs.mkdirSync(di(d));run('ffmpeg',['-v','error','-nostdin','-y','-i',film,'-frames:v','1',...JPG,di('awal/0001.jpg')]);run('ffmpeg',['-v','error','-nostdin','-y','-ss',((potong-.25)/FPS).toFixed(5),'-i',film,'-frames:v',String(SAPU),...JPG,di('akhir/%04d.jpg')])
 if(fs.readdirSync(di('akhir')).length!==SAPU)throw Error('Gambar akhir film kurang');lapor('film '+total+' bingkai, disalin sampai '+kunci+', sapuan penutup mulai '+potong)
 const klip=(n,a,b,dir,f)=>['node',()=>jalan(process.execPath,[PP,'video',n,di(f),String(a),String(b),'--film',di(dir),'--gabung'])],nP=Math.round(A.habis*FPS),nZ=Math.round(Z.habis*FPS),P=[0,150,nP],Q=[0,180,360,540,nZ]
 // Diperiksa dulu dengan satu bingkai, supaya setelan yang berbeda ketahuan sebelum menggambar semuanya
 const acuan=parameter(film);if(!acuan)throw Error('Setelan video film tidak terbaca');await klip('pembuka',nP-1,nP,'awal','uji.mp4')[1]();if(parameter(di('uji.mp4'))!==acuan)throw Error('Setelan video pembuka berbeda dari film')
 // Suara: pembuka selesai saat film mulai; suara film mengecil di bawah sapuan penutup, jadi tidak ada jeda dan tidak ada bunyi terpotong
 campur(ED,{...p,akhir:0},di('film.wav'));await jalan(path.join(root,'.runtime','kata','Scripts','python.exe'),[path.join(FILM,'pembuka-penutup','suara.py'),kerja])
 const s=n=>Math.round(n/FPS*48000),t=potong/FPS
 run('ffmpeg',['-v','error','-nostdin','-y','-i',di('pembuka.wav'),'-i',di('film.wav'),'-i',di('penutup.wav'),'-filter_complex',`[1:a]afade=t=in:d=0.05,afade=t=out:st=${(t+.1).toFixed(3)}:d=0.8,adelay=${s(nP)}S:all=1[f];[2:a]adelay=${s(nP+potong)}S:all=1[z];[0:a][f][z]amix=inputs=3:normalize=0:duration=longest,apad,atrim=end_sample=${s(nP+potong+nZ)},aresample=192000,alimiter=limit=0.8511:attack=3:release=60:level=false,aresample=48000[a]`,'-map','[a]','-c:a','pcm_s24le',di('suara.wav')]);lapor('suara jadi')
 const tugas=[...P.slice(1).map((b,i)=>klip('pembuka',P[i],b,'awal','a'+i+'.mp4')),...Q.slice(1).map((b,i)=>klip('penutup',Q[i],b,'akhir','z'+i+'.mp4'))].map(t=>t[1])
 tugas.push(()=>jalan('ffmpeg',['-v','error','-nostdin','-y','-i',film,'-map','0:v','-c','copy','-frames:v',String(kunci),di('f0.mp4')]))
 if(potong>kunci)tugas.push(()=>jalan('ffmpeg',['-v','error','-nostdin','-y','-ss',((kunci-.25)/FPS).toFixed(5),'-i',film,'-map','0:v','-frames:v',String(potong-kunci),'-pix_fmt','yuv420p',...SETELAN,di('f1.mp4')]))
 await Promise.all([1,2,3].map(async()=>{for(let t;(t=tugas.shift());)await t()}));lapor('gambar jadi')
 const bagian=['a0','a1','f0',...(potong>kunci?['f1']:[]),'z0','z1','z2','z3'].map(n=>di(n+'.mp4'));for(const b of bagian)if(parameter(b)!==acuan)throw Error(path.basename(b)+' memakai setelan video yang berbeda dari film')
 fs.writeFileSync(di('d.txt'),bagian.map(b=>"file '"+path.basename(b)+"'").join('\n'));run('ffmpeg',['-v','error','-nostdin','-y','-f','concat','-safe','0','-i',di('d.txt'),'-i',di('suara.wav'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',di('jadi.mp4')])
 const n=Number(probe(di('jadi.mp4')).streams.find(s=>s.codec_type==='video').nb_frames),h=nP+potong+nZ;if(n!==h)throw Error('Bingkai '+n+' seharusnya '+h)
 const lama=keluar+'.lama';if(fs.existsSync(keluar))fs.renameSync(keluar,lama);fs.copyFileSync(di('jadi.mp4'),keluar);if(fs.statSync(keluar).size!==fs.statSync(di('jadi.mp4')).size)throw Error('Salinan tidak utuh, versi lama masih ada: '+lama)
 fs.rmSync(lama,{force:true});fs.copyFileSync(di('suara.wav'),path.join(root,'.runtime','lengkap-suara.wav'));lapor('selesai, '+n+' bingkai = '+(n/FPS).toFixed(2)+' detik\n'+keluar)
}finally{fs.rmSync(kerja,{recursive:true,force:true,maxRetries:5,retryDelay:300})}
