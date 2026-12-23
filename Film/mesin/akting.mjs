// Emosi, kedipan dan gerak bibir. Bibir mengikuti huruf, besar bukaannya mengikuti keras suara.
import {lips,mix} from '../../Animation/Adit/Full-Body/cast/speech.js'
import {R,P,min,max,sin} from '../../scripts/bidik/world.mjs'

// Bingkai per detik. Film jadi memakai 60 supaya gerak mulus, hasil coba memakai 30.
export let FPS=60
export const aturFPS=n=>{FPS=n}

// Angka dari pengukuran video acuan. Lihat GAYA-FILM.md.
// mulut: satu bentuk ditahan berapa detik. badan: besar ayunan. dorong: laju kamera mendekat.
export const gaya={
 dhot:  {mulut:1/12,badan:.35,tangan:.25,dorong:.016,ekor:.30},
 riplay:{mulut:1/30,badan:1,  tangan:1,  dorong:.030,ekor:.42},
 campur:{mulut:1/20,badan:.7, tangan:.8, dorong:.034,ekor:.32}
}

// Nilai pose untuk rig. alis minus berarti turun, tukik = alis marah, sendu = alis cemas, tangan dan lebar 0 sampai 1.
// mata, mulut, efek dan latar adalah gambar khusus anime. Lihat rig/anime.mjs dan efek.mjs.
export const emosi={
 biasa: {senyum:.12},
 senang:{senyum:1.25,alis:.45,tangan:.4,lebar:.3},
 manis: {senyum:.9,alis:.2,miring:.08,malu:.4,mata:'lengkung'},
 curiga:{senyum:-.35,alis:-.2,tukik:.55,miring:-.07},
 sindir:{senyum:1.0,alis:.15,tukik:.3,miring:.1,tangan:.3},
 sebal: {senyum:-1.05,alis:-.35,tukik:.8,miring:-.04,lirik:-.5},
 marah: {senyum:-1.05,alis:-.5,tukik:1.2,tangan:.55,urat:1,garis:1,lebar:1,latar:'garis'},
 kaget: {senyum:-.1,kaget:1.15,alis:.6,garis:1,lebar:.8,mulut:'nganga',latar:'garis'},
 panik: {senyum:-.7,sendu:1,kaget:.7,alis:.4,keringat:1,tangan:.75,getar:1,lebar:.6,mulut:'gelombang'},
 gugup: {senyum:-.75,sendu:.9,alis:.35,malu:.5,keringat:.8,lirik:-1.5,getar:.4,mulut:'gelombang'},
 malu:  {senyum:.5,sendu:.5,alis:.3,malu:1,tunduk:.45,lirik:-.8,mulut:'gelombang'},
 ngakak:{senyum:1.3,ketawa:1,alis:.45,lebar:1,mata:'silang',efek:['sudut']},
 sedih: {senyum:-1.2,sendu:1,alis:.25,tunduk:.6,miring:.06,mata:'kaca',efek:['tetes']},
 bangga:{senyum:1.15,alis:.45,miring:-.11,tunduk:-.4,tangan:.5,mata:'pejam'},
 datar: {senyum:0,alis:-.25,diam:1,mata:'segaris'},
 // Lucu
 imut:    {senyum:.9,alis:.4,malu:.75,miring:.12,mata:'bintang',mulut:'kucing',latar:'kilau'},
 ngambek: {senyum:-.8,alis:-.3,tukik:.9,malu:.8,miring:-.08,mulut:'manyun',tanda:'uap'},
 ngantuk: {senyum:-.1,sendu:.4,tunduk:.4,miring:.12,mata:'pejam',mulut:'kecil',tanda:'zzz'},
 bengong: {senyum:0,alis:.5,mata:'titik',mulut:'kecil',tanda:'titik'},
 // Sedih
 nangis:  {senyum:-1.3,sendu:1.2,alis:.3,getar:.6,lebar:.9,mata:'lengkung',mulut:'teriak',efek:['deras'],latar:'suram'},
 terharu: {senyum:.5,sendu:1,alis:.4,malu:.5,getar:.3,mata:'kaca',mulut:'gelombang',efek:['sudut'],latar:'kilau'},
 putusasa:{senyum:-1,sendu:1,tunduk:.6,mata:'kosong',mulut:'gelombang',efek:['suram'],latar:'suram'},
 // Kocak
 syok:    {senyum:-.6,kaget:1.2,alis:.8,sendu:.6,lebar:1,mata:'putih',mulut:'teriak',efek:['suram'],latar:'petir'},
 pusing:  {senyum:-.6,sendu:.6,miring:.14,mata:'pusar',mulut:'gelombang',tanda:'pusar'},
 ngamuk:  {senyum:-1,alis:-.6,tukik:1.5,urat:1,getar:.8,lebar:1,tangan:.8,mata:'putih',mulut:'gigi',latar:'api'},
 licik:   {senyum:1.2,alis:-.1,tukik:.9,miring:.08,mulut:'seringai',efek:['gelap'],tanda:'kilat'},
 malas:   {senyum:-.4,alis:-.1,mata:'segaris',mulut:'segitiga',keringat:.9},
 // Seru
 berbinar:{senyum:1.35,alis:.6,malu:.45,lebar:.6,tangan:.5,mata:'bintang',mulut:'segitiga',latar:'kilau'},
 cinta:   {senyum:1.2,alis:.5,malu:1,miring:.08,lebar:.5,mata:'hati',mulut:'segitiga',latar:'hati'},
 semangat:{senyum:.7,alis:-.1,tukik:1,lebar:.8,tangan:.8,mata:'api',mulut:'seringai',latar:'cepat'},
 takut:   {senyum:-.9,sendu:1.2,kaget:.9,alis:.4,keringat:1,getar:1,lebar:.6,mata:'putih',mulut:'gelombang',efek:['suram'],latar:'suram'}
}
export const DAFTAR_EMOSI=Object.keys(emosi)

// Kedipan tiap 3 sampai 5 detik, tidak pernah serempak antar tokoh.
// Satu kedipan: menutup 0,08 detik, tertutup sekejap, membuka 0,16 detik. u = waktu sejak mata tertutup penuh.
export const kelopak=u=>P(u,-.09,-.01,.05,.21)
// lain = detik kedipan lain (saat ekspresi berganti). Kedipan alami yang jaraknya kurang dari 1,2 detik dilewati, supaya tidak berkedip dua kali.
export function kedip(t,i,lain=[]){
 const q=t+1.7*i,u=q%3.83-1.47,v=q%8.19-6.82,sepi=x=>!lain.some(k=>Math.abs(k-(t-x))<1.2)
 const w=(q-v)%3.83-1.47,dekat=Math.min(Math.abs(w),3.83-Math.abs(w))<1.2
 return max(sepi(u)?kelopak(u):0,!dekat&&sepi(v)?kelopak(v):0)
}

const bentuk=h=>'mbp'.includes(h)?'M':'fv'.includes(h)?'F':h==='l'?'L':h==='w'?'U':'aiueo'.includes(h)?h.toUpperCase():'S'
const bobot=h=>'aiueo'.includes(h)?1.6:'mbp'.includes(h)?.95:.62
const huruf=kata=>kata.toLowerCase().replace(/[^a-z]/g,'')
const berat=kata=>[...huruf(kata)].reduce((s,h)=>s+bobot(h),0)

// Naskah tanpa rekaman tetap bisa dianimasikan. Lama ucapan ditaksir dari jumlah huruf.
export function waktuTaksiran(teks){
 const words=[]
 let t=.06
 for(const kata of teks.split(/\s+/).filter(Boolean)){
  const w=berat(kata)
  if(w){words.push([huruf(kata),t,t+w*.062]);t+=w*.062}
  t+=/\.\.\.|…/.test(kata)?.34:/[,.!?]$/.test(kata)?.2:.045
 }
 const lama=max(.55,t+.02),wave=new Array(Math.ceil(lama*60)+1).fill(0)
 for(const [kata,a,b] of words){
  const total=berat(kata)
  let s=a
  for(const h of kata){
   const l=(b-a)*bobot(h)/total
   for(let k=Math.round(s*60);k<Math.round((s+l)*60);k++)wave[k]='aiueo'.includes(h)?.8:'mbp'.includes(h)?.2:.42
   s+=l
  }
 }
 // Suara manusia mereda sebentar di akhir kata, tidak putus mendadak.
 for(let k=1;k<wave.length;k++)if(!wave[k]&&wave[k-1]>.03)wave[k]=wave[k-1]*.45
 return {lama,words,wave}
}

// Rekaman baru tanpa data kata. Huruf dibagi rata di bagian yang benar benar bersuara.
export function waktuDariSuara(teks,wave){
 const bersuara=[]
 wave.forEach((e,k)=>{if(e>.09)bersuara.push(k/60)})
 const kata=teks.split(/\s+/).filter(k=>huruf(k)),total=kata.reduce((s,k)=>s+berat(k),0)
 if(!bersuara.length||!total)return []
 const di=p=>bersuara[min(bersuara.length-1,Math.floor(p*bersuara.length))]
 let s=0
 return kata.map(k=>{const a=di(s/total);s+=berat(k);return [huruf(k),a,max(a+.06,di(min(.9999,s/total))+1/60)]})
}

function mulut(d,t){
 const e=k=>d.wave[Math.round(k*60)]||0
 const energi=e(t)*.52+.24*e(t-.034)+.24*e(t+.034)
 let kata=d.words.find(([,a,b])=>t>=a-.025&&t<b+.01)
 // Suara keras di sela data kata tetap membuka mulut, memakai huruf dari kata terdekat.
 if(!kata&&energi>.14)kata=[...d.words].sort((x,y)=>max(x[1]-t,t-x[2])-max(y[1]-t,t-y[2]))[0]
 if(!kata||energi<.03)return {lip:lips.rest,energi:0,ketuk:0}
 const [mentah,a,b]=kata,isi=huruf(mentah),total=berat(isi)||1
 let sisa=max(0,min(.999,(t-a+.013)/max(.08,b-a)))*total,h=isi[0]||'a'
 for(const x of isi){h=x;sisa-=bobot(x);if(sisa<0)break}
 let f=bentuk(h)
 if(f==='M'&&energi>.7)f='S'
 const lip=[...lips[f]]
 lip[0]*=1.12*min(1.25,.47+energi*.91)
 return {lip,energi,ketuk:Math.exp(-(((t-a-.096)/.093)**2))}
}

// Wajah tokoh yang sedang bicara pada bingkai fr sejak ucapan dimulai.
export function bicara(d,fr,g){
 // Waktu diambil di tengah lama tampil satu bentuk mulut, supaya bibir tidak tertinggal dari suara.
 const t=(Math.floor(fr/FPS/g.mulut+1e-6)+.5)*g.mulut
 const f=mulut(d,t)
 return {lip:mix(mix(mulut(d,t-.027).lip,mulut(d,t+.027).lip,.48),f.lip,.62),energi:f.energi,ketuk:f.ketuk}
}
export {lips,mix}
