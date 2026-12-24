// Menggabungkan beberapa scene menjadi satu film, disusun dari gambar bersih dan potongan suaranya (bukan dari MP4 jadi):
// tidak ada layar gelap di tengah film, logo hanya masuk satu kali, dan gambar tidak dikompres ulang dua kali.
//   node Film/editor/gabung.mjs <nama-episode> 1 2 [--proyek]      angka = scene yang digabung, berurutan
// Hasil: editor/proyek-awal.json (seluruh film, terbuka lewat BUKA-EDITOR.cmd) dan hasil/<nama>-scene-1-2.mp4.
// Proyek scene 1 saja tetap tersimpan sebagai editor/proyek-scene-1.json.
import '../../scripts/local-env.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {spawn,spawnSync} from 'node:child_process'
import {once} from 'node:events'
import {createCanvas} from '@napi-rs/canvas'
import {binary,run,probe,root} from '../../scripts/common.mjs'
import {bingkaiRekam} from '../mesin/adegan.mjs'
import {FPS,W,H} from './susun.mjs'
import {ekspor,pembaca} from './ekspor.mjs'
import {gambarKecil} from './siapkan.mjs'
const LEBUR=60 // bingkai (1 detik) tempat kedua scene bertemu; dua-duanya tetap video hidup, tidak ada gambar yang membeku
// Cara bertemu: "2" atau "2:kamera" = kamera bergeser dari tokoh lama ke tokoh baru di ruangan yang sama;
//               "3:lebur" = melebur pelan, untuk pindah tempat atau waktu.
//               "4:lebur:30:51" = melebur 30 bingkai, dan 51 bingkai terakhir scene sebelumnya dibuang. Untuk scene yang dibuka klaper:
//               leburannya selesai tepat saat klaper menutup, musik lama terpotong oleh bunyinya, dan klaper di akhir scene lama tidak dipakai dua kali.
//               "5:lebur:50:0:20" = untuk scene lama yang berakhir gelap: gelapnya ditahan 20 bingkai lagi, baru scene baru muncul pelan selama 50 bingkai.
const arg=process.argv.slice(2),[episode]=arg,pilih=arg.filter(a=>/^\d+(:(kamera|lebur)(:\d+(:\d+(:\d+)?)?)?)?$/.test(a)).map(a=>a.split(':')),scene=pilih.map(a=>Number(a[0])),EP=path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))),'episode',episode),ED=path.join(EP,'editor')
if(scene.length<2||scene[0]!==1||scene.some((n,i)=>n!==i+1))throw Error('Tulis scene berurutan mulai dari 1, misalnya: 1 2')
const panjang=i=>pilih[i]?Number(pilih[i][2]||LEBUR):0,buang=i=>pilih[i]?Number(pilih[i][3]||0):0,tahan=i=>pilih[i]?.[1]==='lebur'?Number(pilih[i][4]||0):0 // i = urutan scene yang datang
const baca=p=>JSON.parse(fs.readFileSync(p,'utf8')),bulat=x=>Math.round(x*1e4)/1e4,db=x=>10**(x/20)
const letak=n=>n===1?ED:path.join(EP,'menit-'+n,'editor'),dari=(n,b)=>n===1?b:'../menit-'+n+'/editor/'+b
const awal=path.join(ED,'proyek-awal.json'),satu=path.join(ED,'proyek-scene-1.json')
if(!baca(awal).scene)fs.copyFileSync(awal,satu) // scene 1 baru disusun ulang: simpan proyeknya
const Q=scene.map(n=>baca(n===1?satu:path.join(letak(n),'proyek-awal.json')))
const film={nama:Q[0].nama.replace(/-menit-\d+$/,'')+'-scene-'+scene.join('-'),judul:Q[0].judul.replace(/, menit \d+$/,'')+', scene '+scene.slice(0,-1).join(', ')+' dan '+scene.at(-1),scene,penguat:Q[0].penguat,akhir:Q.at(-1).akhir,jalur:Q[0].jalur,sumber:{},gambar:[],suara:[],teks:[]}
const WARNA=['-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709']
function lebur(fa,a0,fb,keluar,n,L,T=0){ // T = bingkai pertama yang ditahan sebelum mulai melebur
 const u=`max(0,N+1-${T})/${L+1}`,tunggu=T?`,tpad=start=${T}:start_mode=clone`:'',e=`(${u})*(${u})*(3-2*(${u}))`
 run('ffmpeg',['-v','error','-nostdin','-y','-ss',((a0-.25)/FPS).toFixed(5),'-i',fa,'-i',fb,'-filter_complex',`[0:v]setpts=N/${FPS}/TB${tunggu}[a];[1:v]trim=end_frame=${L},setpts=N/${FPS}/TB${tunggu}[b];[a][b]blend=all_expr='A+(B-A)*${e}':shortest=1[v]`,'-map','[v]','-frames:v',String(L+T),'-r',String(FPS),'-c:v','libx264','-preset','medium','-crf','8',...WARNA,'-an',keluar])
}
// Kedua gambar dijajarkan seperti satu ruangan panjang, kainnya dileburkan di pertemuannya, lalu kamera bergeser sekali jalan:
// mulai pelan, cepat di tengah, berhenti pelan. Setiap bingkai tajam: geseran yang dikaburkan terlihat seperti ngelag.
async function kamera(fa,a0,fb,keluar,n,L){
 const BULU=330,tmp=path.join(root,'.runtime','tanpa-rec-'+process.pid+'.mp4'),naik=u=>u<=0?0:u>=1?1:u*u*u*(u*(6*u-15)+10)
 // Awal scene baru digambar lagi tanpa bingkai REC, supaya tulisan itu diam di layar dan tidak ikut bergeser.
 const r=spawnSync(process.execPath,[path.join(EP,'menit-'+n+'.mjs'),'potong','0',String(L),tmp],{env:{...process.env,TANPA_REC:'1'},encoding:'utf8',windowsHide:true});if(r.status)throw Error('Awal scene '+n+' gagal digambar: '+r.stderr.slice(-400))
 const Q2=[pembaca(fa,a0,L,W,H),pembaca(tmp,0,L,W,H)],buat=()=>{const k=createCanvas(W,H);return [k,k.getContext('2d')]},[ka,ca]=buat(),[kb,cb]=buat(),[kp,cp]=buat(),[ks,cs]=buat(),rec=/bingkaiRekam/.test(fs.readFileSync(path.join(EP,'menit-'+n+'.mjs'),'utf8'))
 const ff=spawn(binary('ffmpeg'),['-v','error','-nostdin','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(FPS),'-i','pipe:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','8',...WARNA,'-an',keluar],{stdio:['pipe','ignore','inherit'],windowsHide:true}),tutup=once(ff,'close')
 for(let i=0;i<L;i++){
  const [da,db]=[await Q2[0].maju(),await Q2[1].maju()];if(!da||!db)throw Error('Gambar sambungan habis di bingkai '+i);ca.putImageData(da,0,0);cb.putImageData(db,0,0)
  // s = tepi kiri gambar baru di layar, w = lebar kain yang bertumpuk: tipis di awal dan akhir, jadi tidak ada yang muncul tiba-tiba
  const e=naik((i+1)/(L+1)),s=W*(1-e),w=Math.max(1,BULU*4*e*(1-e))
  cs.globalCompositeOperation='source-over';cs.clearRect(0,0,W,H);cs.drawImage(kb,s,0)
  cs.globalCompositeOperation='destination-in';const g=cs.createLinearGradient(s,0,s+w,0);for(let q=0;q<=8;q++){const v=q/8;g.addColorStop(v,`rgba(0,0,0,${v*v*(3-2*v)})`)}cs.fillStyle=g;cs.fillRect(0,0,W,H)
  cp.clearRect(0,0,W,H);cp.drawImage(ka,s+w-W,0);cp.drawImage(ks,0,0)
  const m=Math.min(1,Math.max(0,(i/L-.45)/.45));if(rec&&m){cp.save();cp.globalAlpha=1;bingkaiRekam(cp,i/FPS,0,.92*m*m*(3-2*m));cp.restore()}
  if(!ff.stdin.write(kp.data()))await once(ff.stdin,'drain')
 }
 ff.stdin.end();const [k]=await tutup;for(const q of Q2)q.tutup();fs.rmSync(tmp,{force:true});if(k)throw Error('ffmpeg '+k)
}
let f=0,cap=''
for(const [i,n] of scene.entries()){
 const q=Q[i],kode='scene'+n,s=q.sumber.film,video=path.join(letak(n),s.berkas),L=panjang(i),L2=panjang(i+1),B2=buang(i+1),T=tahan(i),mulai=(f+T)/FPS,lebih=db(q.penguat-film.penguat),lamaScene=(s.total-B2)/FPS,akhir=i===scene.length-1
 film.sumber[kode]={...s,berkas:dari(n,s.berkas),kecil:dari(n,s.kecil)};cap+=fs.statSync(video).size+JSON.stringify(q)
 if(i){ // potongan sambungan: ujung scene sebelumnya melebur ke awal scene ini, dua-duanya video hidup
  const k='sambungan-'+(n-1)+'-'+n,keluar=path.join(ED,k+'.mp4'),A=Q[i-1].sumber.film,fa=path.join(letak(n-1),A.berkas)
  await(pilih[i][1]==='lebur'?lebur:kamera)(fa,A.total-buang(i)-L,video,keluar,n,L,T)
  const v=probe(keluar).streams[0];if(Number(v.nb_frames)!==L+T)throw Error('Sambungan berisi '+v.nb_frames+' bingkai')
  gambarKecil(keluar,path.join(ED,k+'-kecil.jpg'),L+T);film.sumber[k]={berkas:k+'.mp4',jenis:'video',total:L+T,kecil:k+'-kecil.jpg'}
  film.gambar.push({id:'s'+n+'-sambung',nama:'Sambungan scene '+(n-1)+' ke '+n,sumber:k,a:0,b:L+T,laju:1,zoom:1,x:0,y:0})
 }
 for(const g of q.gambar){
  const k={...g,id:'s'+n+'-'+g.id,sumber:kode};if(i)k.a=Math.max(k.a,L);if(!akhir)k.b=Math.min(k.b,s.total-B2-L2)
  if(k.b<=k.a)throw Error('Potongan "'+g.nama+'" lebih pendek dari sambungan');film.gambar.push(k)
 }
 for(const p of q.suara){ // musik dan suasana menyilang selama sambungan, dialog dan efek utuh
  if(B2&&p.mulai>lamaScene-.1)continue // klaper penutup scene lama: diganti klaper pembuka scene baru
  const k={...p,id:'s'+n+'-'+p.id,berkas:dari(n,p.berkas),mulai:bulat(p.mulai+mulai),dasar:(p.dasar??1)*lebih},silang=/musik|suasana/.test(p.jalur)
  if(B2&&p.mulai+p.lama>lamaScene)k.lama=bulat(lamaScene-p.mulai)
  if(silang&&i&&p.mulai<L/FPS/2)k.muncul=Math.max(p.muncul||0,p.jalur==='musik'?.35:L/FPS)
  if(silang&&!akhir&&p.mulai+p.lama>lamaScene-L2/FPS/2)k.hilang=Math.max(p.hilang||0,p.jalur!=='musik'?L2/FPS:B2?.012:1.2)
  film.suara.push(k)
 }
 for(const t of q.teks)if(t.jenis!=='logo')film.teks.push({...t,id:'s'+n+'-'+t.id,a:bulat(t.a+mulai),b:bulat(t.b+mulai)})
 f=film.gambar.reduce((j,g)=>j+g.b-g.a,0)
}
film.teks.push({...Q[0].teks.find(t=>t.jenis==='logo'),b:bulat(f/FPS),sampaiAkhir:true});film.versi=createHash('sha1').update(cap+LEBUR+pilih).digest('hex').slice(0,12)
fs.writeFileSync(awal,JSON.stringify({versi:film.versi,...film},null,1))
// Editan pemilik film dari versi lama disimpan terpisah, tidak pernah dihapus diam-diam.
const saya=path.join(ED,'proyek-saya.json');if(fs.existsSync(saya)&&baca(saya).versi!==film.versi){fs.renameSync(saya,path.join(ED,'proyek-saya-sebelumnya.json'));console.log('PERHATIAN: ada editan untuk versi lama, disimpan sebagai proyek-saya-sebelumnya.json')}
console.log(film.judul+': '+f+' bingkai, '+(f/FPS).toFixed(2)+' detik, '+film.gambar.length+' potongan, '+film.suara.length+' suara')
if(!arg.includes('--proyek')){const m=Date.now();let p=0;console.log(await ekspor({folder:ED,proyek:film,keluar:path.join(EP,'hasil',film.nama+'.mp4'),lapor:x=>{const q=Math.floor(x*5)*20;if(q>p){p=q;console.log('Menyusun '+q+'% '+Math.round((Date.now()-m)/1000)+' detik')}}}))}
