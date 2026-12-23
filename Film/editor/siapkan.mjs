// Membuat proyek awal editor dari naskah film, lalu menyusun video jadinya. Dipanggil oleh menit-1.mjs susun / buat.
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {binary,run,probe,root} from '../../scripts/common.mjs'
import {FPS,TRANSISI} from './susun.mjs'
import {ekspor} from './ekspor.mjs'
const PY=path.join(root,'.runtime','kata','Scripts','python.exe')
// Nama bidikan "1C orang lewat L" menjadi "orang lewat".
const rapi=n=>{const q=n.replace(/^\S+\s+/,'').replace(/\s+[CSL]$/,'');return q[0].toUpperCase()+q.slice(1)}
const bulat=x=>Math.round(x*1e4)/1e4
// Gambar kecil untuk garis waktu: satu tiap setengah detik, disusun 20 ke samping.
export function gambarKecil(video,keluar,total){
 const n=Math.ceil(total/30),kol=20;run('ffmpeg',['-v','error','-nostdin','-y','-i',video,'-vf',`select='not(mod(n,30))',scale=160:90,tile=${kol}x${Math.ceil(n/kol)}`,'-frames:v','1','-fps_mode','vfr','-q:v','4',keluar])
}
export async function susun({episode,nama,judul,total,bidikan,teks,kartu,logoMulai,suara}){
 const folder=path.join(episode,'editor'),video=path.join(folder,'gambar-bersih.mp4');if(!fs.existsSync(video))throw Error('Gambar bersih belum ada. Jalankan perintah lukisan dulu.')
 const v=probe(video).streams.find(s=>s.codec_type==='video');if(Number(v.nb_frames)!==total)throw Error('Gambar bersih berisi '+v.nb_frames+' bingkai, naskah '+total+'. Jalankan perintah lukisan lagi.')
 const r=spawnSync(PY,[suara],{encoding:'utf8',windowsHide:true});if(r.status)throw Error('Suara gagal: '+r.stderr.slice(-800));console.log(r.stdout.trim())
 const S=JSON.parse(fs.readFileSync(path.join(folder,'suara.json'),'utf8'));gambarKecil(video,path.join(folder,'gambar-kecil.jpg'),total)
 const f=t=>Math.min(total,Math.ceil(t*FPS-1e-6))
 const proyek={
  versi:createHash('sha1').update(fs.statSync(video).size+JSON.stringify([bidikan.map(s=>[s.a,s.nama,s.alih]),teks.map(u=>[u.a,u.teks]),kartu,S])).digest('hex').slice(0,12),
  nama,judul,penguat:S.penguat,akhir:.6,jalur:{dialog:{keras:1},efek:{keras:1},suasana:{keras:1},musik:{keras:1}},
  sumber:{film:{berkas:'gambar-bersih.mp4',jenis:'video',total,kecil:'gambar-kecil.jpg'}},
  gambar:bidikan.map((s,i)=>({id:'g'+String(i+1).padStart(2,'0'),nama:rapi(s.nama),sumber:'film',a:f(s.a),b:i+1<bidikan.length?f(bidikan[i+1].a):total,laju:1,zoom:1,x:0,y:0,...(i&&s.alih?.[0]!=='potong'?{masuk:{jenis:s.alih[0],lama:s.alih[1]??TRANSISI[s.alih[0]].lama}}:{})})),
  suara:S.potongan.map(p=>({...p,keras:1})),
  teks:[...teks.map(u=>({id:'t-'+u.id,jenis:'subtitle',siapa:u.siapa,teks:u.teks,a:bulat(u.a),b:bulat(u.sampai)})),...kartu.map((k,i)=>({id:'kartu-'+(i+1),jenis:'kartu',...k,a:bulat(k.a),b:bulat(k.b)})),{id:'logo',jenis:'logo',a:logoMulai,b:bulat(total/FPS),sampaiAkhir:true}]
 }
 fs.writeFileSync(path.join(folder,'proyek-awal.json'),JSON.stringify(proyek,null,1))
 // Editan pemilik film dari versi gambar yang lama disimpan terpisah, tidak pernah dihapus diam-diam.
 const saya=path.join(folder,'proyek-saya.json')
 if(fs.existsSync(saya)&&JSON.parse(fs.readFileSync(saya,'utf8')).versi!==proyek.versi){fs.renameSync(saya,path.join(folder,'proyek-saya-sebelumnya.json'));console.log('PERHATIAN: ada editan untuk versi lama. Disimpan sebagai proyek-saya-sebelumnya.json, baca dan terapkan bila perlu.')}
 if(process.argv.includes('--proyek'))return 'Proyek editor siap, video belum disusun.'
 const mulai=Date.now();let p=0
 const keluar=await ekspor({folder,proyek,keluar:path.join(episode,'hasil',nama+'.mp4'),lapor:x=>{const q=Math.floor(x*5)*20;if(q>p){p=q;console.log('Menyusun '+q+'% '+Math.round((Date.now()-mulai)/1000)+' detik')}}})
 return 'Selesai\n'+keluar
}
