// Mengubah butir naskah menjadi daftar bidikan. Aturannya diambil dari pola Dhot Design dan Rizky Riplay.
import {FPS,gaya} from './akting.mjs'
import {NAMA} from './naskah.mjs'
import {rencanaJalan,TEMPO_JALAN} from './gerak.mjs'

const f=detik=>Math.max(1,Math.round(detik*FPS))
const lantang=['kaget','marah','panik','ngamuk','syok','semangat','takut','nangis']
const manis=['malu','manis','imut','cinta','berbinar','terharu']

export function susun(film){
 const g=gaya[film.gaya],shot=[],ucap=[],bunyi=[],salah=[]
 let fr=0,lokasi=null,waktu='siang',sejakBerdua=0,nomorShot=0,adegan=0,anggota=[0,1]
 const semua=NAMA.map((_,i)=>i),hadir=semua.map(i=>i<2),pegang=semua.map(()=>''),rasa=semua.map(()=>'biasa')
 // Lawan bicara: yang terakhir bicara selain i, kalau tidak ada yang mana pun yang hadir.
 const lawan=i=>[...ucap].reverse().find(u=>u.tokoh!==i&&hadir[u.tokoh]&&u.adegan===adegan)?.tokoh??anggota.find(j=>j!==i&&hadir[j])

 const tambah=(jenis,lama,o={})=>{
  const s={no:++nomorShot,jenis,a:fr,b:fr+f(lama),lokasi,waktu,adegan,anggota,hadir:[...hadir],pegang:[...pegang],rasa:[...rasa],...o}
  if(s.fokus!==undefined)s.lawan=lawan(s.fokus)
  shot.push(s);fr=s.b
  sejakBerdua=['berdua','lebar'].includes(jenis)?0:sejakBerdua+1
  return s
 }
 const suara=(nama,saat,keras=1)=>bunyi.push({nama,saat:saat/FPS,keras})

 film.butir.forEach((b,k)=>{
  const lanjut=film.butir[k+1]
  switch(b.jenis){
  case 'lokasi':{
   const pindah=lokasi!==null
   lokasi=b.lokasi;waktu=b.waktu
   // Siapa yang belum ada di tempat dilihat dari arahan (datang ...) sebelum tokoh itu bicara.
   // Tokoh yang tidak disebut di adegan ini tidak ikut digambar.
   const nanti=film.butir.slice(k+1),batas=nanti.findIndex(x=>x.jenis==='lokasi'),isi=batas<0?nanti:nanti.slice(0,batas)
   const disebut=semua.filter(i=>isi.some(x=>x.tokoh===i))
   anggota=disebut.length?disebut:[0,1];adegan++
   for(const i of semua){
    const datang=isi.findIndex(x=>x.jenis==='datang'&&x.tokoh===i),ucapan=isi.findIndex(x=>x.jenis==='dialog'&&x.tokoh===i)
    hadir[i]=anggota.includes(i)&&(datang<0||(ucapan>=0&&ucapan<datang))
   }
   // Tempat baru dimulai dengan tangan kosong dan wajah biasa.
   rasa.fill('biasa');pegang.fill('')
   let j=k+1
   while(film.butir[j]?.jenis==='pegang'){pegang[film.butir[j].tokoh]=film.butir[j].benda;j++}
   tambah('lebar',2.4,{pindah,pembuka:true})
   break
  }
  case 'datang':{
   hadir[b.tokoh]=true
   const s=tambah('lebar',b.lama,{datang:b.tokoh})
   // Bunyi langkah tepat saat telapak menyentuh lantai.
   for(const t of rencanaJalan((s.b-s.a)/FPS,TEMPO_JALAN[b.tokoh]).tapak)suara('langkah',s.a+t*FPS,.5)
   break
  }
  case 'pergi':hadir[b.tokoh]=false;break
  case 'pegang':pegang[b.tokoh]=b.benda;break
  case 'lebar':tambah('lebar',b.lama);break
  case 'teks':{const s=tambah('teks',b.lama,{isi:b.isi});for(let i=0;i<b.isi.length;i++)if(b.isi[i]!==' ')suara('ketik',s.a+(.25+i/16)*FPS,.35);break}
  case 'sisipan':{
   const s=tambah('sisipan',b.lama,{apa:b.apa})
   if(b.apa!=='langit')suara('dung',s.a,.9)
   break
  }
  case 'reaksi':{
   rasa[b.tokoh]=b.emosi
   const s=tambah('wajah',b.lama,{fokus:b.tokoh,hentak:lantang.includes(b.emosi)})
   suara(lantang.includes(b.emosi)?'sentak':'plop',s.a,.8)
   break
  }
  case 'hening':{
   const i=b.tokoh??(shot.at(-1)?.fokus!==undefined?lawan(shot.at(-1).fokus)??shot.at(-1).fokus:anggota[0])
   if(b.emosi)rasa[i]=b.emosi
   else if(b.tokoh===null)rasa[i]='datar'
   const s=tambah(hadir[i]?'dekat':'lebar',b.lama,{fokus:i,sepi:true})
   if(b.lama>=1)suara('jangkrik',s.a+.12*FPS,.7)
   break
  }
  case 'dialog':{
   const i=b.tokoh
   if(!hadir[i]){salah.push('Baris '+b.baris+': tokoh ini belum datang atau sudah pergi');break}
   rasa[i]=b.emosi
   const keras=lantang.includes(b.emosi),pendek=b.lama<1.5
   const berdua=anggota.filter(j=>hadir[j]).length>1
   let jenis=b.bidikan
   if(!jenis)jenis=keras&&pendek?'wajah':berdua&&sejakBerdua>=4?'berdua':'dekat'
   const depan=keras?.12:.2,ekor=lanjut?.jenis==='dialog'?g.ekor:g.ekor+.12
   const total=depan+b.lama+ekor
   const awal=fr
   // Ucapan panjang tidak ditahan di satu gambar. Potong ke gambar berdua di koma atau dua pertiga jalan.
   if(total>3.5&&berdua&&!b.bidikan&&jenis!=='berdua'){
    const target=depan+b.lama*.62
    const jeda=b.words.slice(1).map((w,n)=>({t:depan+w[1],sela:w[1]-b.words[n][2]})).filter(x=>x.t>1.5&&x.t<total-1.1)
    const titik=jeda.sort((x,y)=>(Math.abs(x.t-target)-x.sela*3)-(Math.abs(y.t-target)-y.sela*3))[0]?.t??target
    tambah(jenis,titik,{fokus:i,hentak:keras})
    tambah('berdua',total-titik,{fokus:i})
   }else tambah(jenis,total,{fokus:i,hentak:keras})
   const u={...b,adegan,a:awal+f(depan),b:awal+f(depan)+f(b.lama)}
   ucap.push(u)
   if(keras)suara('sentak',awal,.55)
   else if(manis.includes(b.emosi))suara('ting',awal+.08*FPS,.4)
   break
  }
  }
 })
 if(salah.length)throw Object.assign(Error('Naskah perlu diperbaiki\n - '+salah.join('\n - ')),{naskah:true})
 return {shot,ucap,bunyi,total:fr,gaya:g}
}

// Angka tempo untuk dibandingkan dengan video acuan.
export function tempo(r){
 const l=r.shot.map(s=>(s.b-s.a)/FPS).sort((a,b)=>a-b)
 return {bidikan:l.length,detik:+(r.total/FPS).toFixed(1),tengah:+l[l.length>>1].toFixed(2),terpendek:+l[0].toFixed(2),terpanjang:+l.at(-1).toFixed(2)}
}
