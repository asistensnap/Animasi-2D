// Membaca naskah.txt menjadi daftar butir film. Semua pesan salah menyebut nomor baris.
import fs from 'node:fs'
import {DAFTAR_EMOSI} from './akting.mjs'

export const NAMA=['ADIT','NARA','BU YATI']
// Nama lain yang juga diterima di naskah.
export const TOKOH={ADIT:0,NARA:1,'BU YATI':2,YATI:2}
export const LOKASI=['gang','kantin','pantai','atap']
export const WAKTU=['siang','malam']
export const EMOSI=DAFTAR_EMOSI
export const BIDIKAN=['dekat','wajah','berdua','lebar']
export const SISIPAN=['tiang','foto','langit']
export const BENDA=['kamera','foto','kado']
export const GAYA=['dhot','riplay','campur']

const daftar=a=>a.join(', ')

export function bacaNaskah(berkas){
 return urai(fs.readFileSync(berkas,'utf8'))
}

export function urai(isi){
 const film={judul:'Tanpa judul',gaya:'campur',subtitle:true,musik:true,channel:'',butir:[]}
 const salah=[]
 let nomor=0,lokasi=false
 const baris=isi.replace(/^\uFEFF/,'').split(/\r?\n/)
 baris.forEach((asli,k)=>{
  const s=asli.trim(),di='Baris '+(k+1)+': '
  if(!s||s.startsWith('#'))return
  const tolak=pesan=>salah.push(di+pesan)
  const pilih=(nilai,boleh,apa)=>{
   if(boleh.includes(nilai))return nilai
   tolak(apa+' "'+nilai+'" belum ada. Pilihan: '+daftar(boleh))
   return boleh[0]
  }
  const tokoh=nama=>{
   const t=TOKOH[(nama||'').toUpperCase().replace(/\s+/g,' ')]
   if(t===undefined)tolak('tokoh "'+(nama||'')+'" belum ada. Pilihan: '+daftar(NAMA))
   return t??0
  }

  // Nama tokoh boleh dua kata, misalnya BU YATI.
  const ambil=kata=>kata.length>1&&TOKOH[(kata[0]+' '+kata[1]).toUpperCase()]!==undefined?tokoh(kata.splice(0,2).join(' ')):tokoh(kata.shift())

  // Arahan di dalam kurung, misalnya (hening 1.2) atau (reaksi NARA kaget)
  if(s.startsWith('(')){
   if(!s.endsWith(')'))return tolak('kurung belum ditutup')
   const kata=s.slice(1,-1).trim().split(/\s+/),perintah=kata.shift()?.toLowerCase()
   const angka=(kata.length&&/^\d+([.,]\d+)?$/.test(kata.at(-1)))?Number(kata.pop().replace(',','.')):null
   if(angka!==null&&(angka<.3||angka>20))return tolak('lama harus 0.3 sampai 20 detik')
   if(!lokasi&&perintah!=='teks')return tolak('tulis LOKASI dulu sebelum arahan')
   switch(perintah){
    case 'hening':film.butir.push({jenis:'hening',lama:angka??1.2,tokoh:kata[0]?ambil(kata):null,emosi:kata[0]?pilih(kata[0].toLowerCase(),EMOSI,'emosi'):null});break
    case 'reaksi':film.butir.push({jenis:'reaksi',lama:angka??1.1,tokoh:ambil(kata),emosi:pilih((kata[0]||'kaget').toLowerCase(),EMOSI,'emosi')});break
    case 'datang':film.butir.push({jenis:'datang',lama:angka??2.8,tokoh:ambil(kata)});break
    case 'pergi':film.butir.push({jenis:'pergi',tokoh:ambil(kata)});break
    case 'lebar':film.butir.push({jenis:'lebar',lama:angka??2.2});break
    case 'sisipan':film.butir.push({jenis:'sisipan',lama:angka??1.7,apa:pilih((kata[0]||'').toLowerCase(),SISIPAN,'sisipan')});break
    case 'pegang':film.butir.push({jenis:'pegang',tokoh:ambil(kata),benda:pilih((kata[0]||'').toLowerCase(),BENDA,'benda')});break
    case 'lepas':film.butir.push({jenis:'pegang',tokoh:ambil(kata),benda:''});break
    case 'teks':film.butir.push({jenis:'teks',lama:angka??2.4,isi:kata.join(' ')});break
    default:tolak('arahan "'+perintah+'" belum ada. Pilihan: hening, reaksi, datang, pergi, lebar, sisipan, pegang, lepas, teks')
   }
   return
  }

  const p=s.match(/^([A-Za-z ]+?)\s*(\[[^\]]*\])?\s*:\s*(.*)$/)
  if(!p)return tolak('tidak dikenali. Contoh dialog: NARA [curiga]: Tadi kamu motret apa?')
  const [,kepala,tanda,nilai]=p,kunci=kepala.toUpperCase()
  const yakin=()=>/^(ya|iya|on)$/i.test(nilai)
  switch(kunci){
   case 'JUDUL':film.judul=nilai;return
   case 'GAYA':film.gaya=pilih(nilai.toLowerCase(),GAYA,'gaya');return
   case 'SUBTITLE':film.subtitle=yakin();return
   case 'MUSIK':film.musik=yakin();return
   case 'CHANNEL':film.channel=nilai;return
   case 'LOKASI':{
    const [tempat,waktu='siang']=nilai.toLowerCase().split(',').map(x=>x.trim())
    lokasi=true
    film.butir.push({jenis:'lokasi',lokasi:pilih(tempat,LOKASI,'lokasi'),waktu:pilih(waktu,WAKTU,'waktu')})
    return
   }
  }
  const siapa=tokoh(kepala)
  if(!lokasi)return tolak('tulis LOKASI dulu sebelum dialog')
  if(!nilai)return tolak('dialog kosong')
  let emosi='biasa',bidikan=null
  for(const t of (tanda||'').replace(/[[\]]/g,'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean)){
   if(BIDIKAN.includes(t))bidikan=t
   else emosi=pilih(t,EMOSI,'emosi')
  }
  film.butir.push({jenis:'dialog',nomor:++nomor,tokoh:siapa,emosi,bidikan,teks:nilai,baris:k+1})
 })
 if(!film.butir.length)salah.push('Naskah masih kosong')
 if(salah.length)throw Object.assign(Error('Naskah perlu diperbaiki\n - '+salah.join('\n - ')),{naskah:true})
 return film
}
