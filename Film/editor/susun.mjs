// Cara menyusun film dari proyek editor. Dipakai oleh editor di browser (pratinjau) dan oleh ekspor.mjs (video jadi),
// jadi yang dilihat di editor sama dengan hasil ekspornya. Berkas ini hanya memakai kanvas dan angka biasa.
//
// Proyek:
//  gambar [{id,nama,sumber,a,b,laju,beku,zoom,x,y,gerak,cerah,kontras,warna,masuk:{jenis,lama}}]  a,b = nomor bingkai di sumber; klip bersambung tanpa celah; beku = jumlah bingkai diam
//  suara  [{id,jalur,nama,berkas,mulai,a,lama,total,dasar,keras,muncul,hilang}]              detik; dasar = pengali tetap, keras 1 = asli
//  teks   [{id,jenis,a,b,...}]   jenis: subtitle, judul, kartu, logo, foto (tempelan), catatan (catatan hanya terlihat di editor)
//  sumber {kode:{berkas,jenis:'video'|'foto',total}}
//  jalur  {dialog:{keras,bisu},...}, penguat = dB untuk hasil akhir, akhir = detik gambar dan suara menghilang
import {subtitle,kartuNama,ikon,logo,LOGO_BESAR} from '../mesin/tulisan.mjs'
import {gambarTransisi,TRANSISI,licin} from '../mesin/transisi.mjs'
export {TRANSISI,LOGO_BESAR}
export const W=1920,H=1080,FPS=60
export const JALUR={dialog:{nama:'Dialog'},efek:{nama:'Efek'},suasana:{nama:'Suasana',mundur:2.5},musik:{nama:'Musik',mundur:2.6}} // mundur = dB yang dikurangi saat ada yang bicara
const {min,max,floor,round,exp,abs}=Math
const sat=x=>min(1,max(0,x)),lerp=(a,b,t)=>a+(b-a)*t

// ---------- Waktu ----------
export const bingkaiKlip=k=>k.beku||max(1,round((k.b-k.a)/(k.laju||1)))
export function jadwal(p){
 let f=0;return p.gambar.map((k,i)=>{const n=bingkaiKlip(k),r={k,i,f0:f,f1:f+n,a:f/FPS,b:(f+n)/FPS};f+=n;return r})
}
export const totalBingkai=p=>p.gambar.reduce((n,k)=>n+bingkaiKlip(k),0)
export const lamaFilm=p=>totalBingkai(p)/FPS
export const klipPada=(J,f)=>{let a=0,b=J.length-1;while(a<b){const m=(a+b+1)>>1;if(J[m].f0<=f)a=m;else b=m-1}return J[a]}
// Nomor bingkai di sumber untuk bingkai film f.
export const bingkaiSumber=(s,f)=>s.k.beku?s.k.a:min(s.k.b-1,max(s.k.a,s.k.a+floor((f-s.f0)*(s.k.laju||1)+1e-6)))
// Setengah lama transisi di awal klip ke-i, tidak pernah melebihi setengah klip di kiri dan kanannya.
export function setengahTransisi(J,i){
 const s=J[i];if(!s||!i)return 0;const m=s.k.masuk;if(!m||m.jenis==='potong'||!TRANSISI[m.jenis])return 0
 const n=round((m.lama||TRANSISI[m.jenis].lama)*FPS/2);return max(0,min(n,floor((s.f1-s.f0)/2),floor((J[i-1].f1-J[i-1].f0)/2)))
}
// Yang harus digambar pada bingkai f: klip utama, dan transisi bila sedang berlangsung.
export function isiBingkai(J,f){
 const s=klipPada(J,f),d=setengahTransisi(J,s.i)
 if(d&&f<s.f0+d)return {s,alih:{jenis:s.k.masuk.jenis,u:(f-s.f0+d+.5)/(2*d),A:J[s.i-1],B:s,sesudah:true}}
 const n=J[s.i+1],e=n?setengahTransisi(J,n.i):0
 if(e&&f>=s.f1-e)return {s,alih:{jenis:n.k.masuk.jenis,u:(f-s.f1+e+.5)/(2*e),A:s,B:n,sesudah:false}}
 return {s}
}

// ---------- Gambar ----------
export const polos=k=>(k.zoom||1)===1&&!k.gerak&&(k.cerah??1)===1&&(k.kontras??1)===1&&(k.warna??1)===1
// Satu klip dengan zoom, geseran, gerak kamera dan warnanya. u = 0..1 sepanjang klip.
export function gambarKlip(c,im,k,u){
 if(polos(k)){c.drawImage(im,0,0,W,H);return}
 const m=k.gerak==='maju'?lerp(1,1.14,u):k.gerak==='mundur'?lerp(1.14,1,u):1,z=max(1,(k.zoom||1)*m),sisaX=W*(z-1)/2,sisaY=H*(z-1)/2
 c.save()
 const saring=[];if((k.cerah??1)!==1)saring.push(`brightness(${k.cerah})`);if((k.kontras??1)!==1)saring.push(`contrast(${k.kontras})`);if((k.warna??1)!==1)saring.push(`saturate(${k.warna})`)
 if(saring.length)c.filter=saring.join(' ')
 c.drawImage(im,-sisaX-(k.x||0)*sisaX,-sisaY-(k.y||0)*sisaY,W*z,H*z);c.filter='none';c.restore()
}
export const alihGambar=gambarTransisi
// ambilFoto(kode) mengembalikan gambar tempelan yang sudah dimuat.
export function gambarTeks(c,p,t,ambilFoto=()=>null){
 const biasa=[]
 for(const u of p.teks){
  if(u.jenis==='catatan'||t<u.a-.03||t>u.b+.3)continue
  if(u.jenis==='subtitle'&&u.x==null&&u.y==null){biasa.push({...u,sampai:u.b});continue} // subtitle biasa: hanya satu yang tampil
  if(u.jenis==='foto'){const im=ambilFoto(u.kode);if(im&&t>=u.a&&t<u.b){const l=(u.besar??1)*600,h=l*im.height/im.width,v=licin((t-u.a)/.18)*licin((u.b-t)/.18);c.save();c.globalAlpha=v;c.imageSmoothingQuality='high';c.drawImage(im,(u.x??W/2)-l/2,(u.y??H/2)-h/2,l,h);c.restore()}continue}
  if(u.jenis==='logo'){if(t>=u.a&&t<u.b)logo(c,t,{a:u.a,diam:u.gerak==='diam',besar:LOGO_BESAR*(u.besar??1),...(u.x!=null?{x:u.x,y:u.y}:{})})}
  else if(u.jenis==='kartu')kartuNama(c,{...u,ikon:ikon[u.ikon]},t)
  else subtitle(c,[{...u,sampai:u.b}],t)
 }
 if(biasa.length)subtitle(c,biasa.sort((a,b)=>a.a-b.a),t)
}
export function gambarAkhir(c,p,t){
 const d=p.akhir??0,L=lamaFilm(p);if(d&&t>L-d){c.save();c.globalAlpha=licin((t-L+d)/(d*.92));c.fillStyle='#000';c.fillRect(0,0,W,H);c.restore()}
}

// ---------- Suara ----------
// Bagian yang sedang ada dialog, dengan tepi yang turun dan naik pelan. Dipakai untuk memundurkan musik dan suasana.
export function bagianBicara(p){
 const L=p.suara.filter(s=>s.jalur==='dialog'&&(s.keras??1)>.02).map(s=>[s.mulai,s.mulai+max(.1,s.lama-.12)]).sort((a,b)=>a[0]-b[0]),o=[]
 if(p.jalur?.dialog?.bisu)return []
 for(const [a,b] of L){const l=o.at(-1);if(l&&a<l[1]+TURUN+NAIK+.01)l[1]=max(l[1],b);else o.push([a,b])}
 return o
}
// Titik keras-pelan satu potongan suara: [detik film, pengali].
export function titikKeras(p,s){
 const q=p.jalur?.[s.jalur]||{},g=q.bisu?0:(s.dasar??1)*(s.keras??1)*(q.keras??1),a=s.mulai,b=s.mulai+s.lama,m=min(s.lama/2,max(.004,s.muncul||0)),h=min(s.lama/2,max(.006,s.hilang||0))
 return {a,b,m,h,g}
}
export const pengaliMundur=jalur=>10**(-(JALUR[jalur]?.mundur||0)/20)
export const TURUN=.14,NAIK=.30 // detik musik turun sebelum dialog dan naik kembali sesudahnya
export const penguat=p=>10**((p.penguat||0)/20)
