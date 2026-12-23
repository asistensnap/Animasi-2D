// Editor film di browser. Cara menggambar dan aturan suaranya ada di susun.mjs, dipakai juga oleh ekspor, jadi hasilnya sama.
import {W,H,FPS,JALUR,LOGO_BESAR,TRANSISI,jadwal,totalBingkai,lamaFilm,klipPada,bingkaiSumber,bingkaiKlip,setengahTransisi,isiBingkai,polos,gambarKlip,alihGambar,gambarTeks,gambarAkhir,bagianBicara,titikKeras,pengaliMundur,TURUN,NAIK,penguat} from './susun.mjs'
import {pasangLogo} from '../mesin/tulisan.mjs'
const {min,max,abs,floor,round,ceil}=Math,batas=(x,a,b)=>min(b,max(a,x)),bulat=x=>round(x*1e4)/1e4
const $=s=>document.querySelector(s)
const el=(tag,sifat={},...anak)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(sifat)){if(v==null||v===false)continue;if(k==='kelas')e.className=v;else if(k==='gaya')e.style.cssText=v;else if(k==='ikon')e.innerHTML=IKON[v];else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='value')e.value=v;else if(k in e&&typeof v!=='string')e[k]=v;else e.setAttribute(k,v===true?'':v)}e.append(...anak.flat().filter(a=>a!=null&&a!==false));return e}
const garis=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const IKON={urung:garis('<path d="M9 7 4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -4)"/>'),ulang:garis('<path d="m15 7 5 5-5 5"/><path d="M20 12H10a6 6 0 0 0 0 12h2" transform="translate(0 -4)"/>'),
 putar:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z"/></svg>',henti:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1"/><rect x="13.8" y="5" width="4.2" height="14" rx="1"/></svg>',
 awal:garis('<path d="M6 5v14M19 6l-9 6 9 6z"/>'),mundur:garis('<path d="m15 6-6 6 6 6"/>'),maju:garis('<path d="m9 6 6 6-6 6"/>'),penuh:garis('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
 potong:garis('<path d="M12 3v18"/><path d="M8 7H4v10h4M16 7h4v10h-4"/>'),hapus:garis('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),ganda:garis('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>'),catat:garis('<path d="M5 21V4h13l-3 5 3 5H5"/>'),
 ikat:garis('<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>'),magnet:garis('<path d="M5 4v8a7 7 0 0 0 14 0V4h-4v8a3 3 0 0 1-6 0V4zM5 8h4M15 8h4"/>'),kurang:garis('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6"/>'),tambah:garis('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6M11 8v6"/>'),
 plus:garis('<path d="M12 5v14M5 12h14"/>'),bunyi:garis('<path d="M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 0 1 0 6"/>'),bisu:garis('<path d="M4 10v4h4l5 4V6L8 10zM17 9l5 6M22 9l-5 6"/>'),alih:garis('<path d="M4 5v14l7-7zM20 5v14l-7-7z"/>'),teks:garis('<path d="M5 6h14M12 6v13"/>')}
for(const b of document.querySelectorAll('[data-ikon]'))b.insertAdjacentHTML('afterbegin',IKON[b.dataset.ikon])

// ---------- Keadaan ----------
let P,AWAL,J,LAMA,t=0,main=false,pilih=null,pps=22,ikat=true,magnet=true,tabKini='suara',PUSTAKA=[],MUTU={},EPISODE=''
const URUNG=[],ULANG=[],MULAI=12 // MULAI = jarak kiri garis waktu, piksel
let nomor=Date.now();const idBaru=h=>h+'-'+(nomor++).toString(36)
const jam=x=>{x=max(0,x);const m=floor(x/60),d=x-m*60;return String(m).padStart(2,'0')+':'+(floor(d*10)/10).toFixed(1).padStart(4,'0')}
const alamat=b=>'/ep/'+b.split('/').map(encodeURIComponent).join('/')
let hPesan;const pesan=(s,salah)=>{const p=$('#pesan');p.textContent=s;p.className='ada'+(salah?' salah':'');clearTimeout(hPesan);hPesan=setTimeout(()=>p.className='',salah?6500:2600)}
const minta=async(url,isi,cara='POST')=>{const r=await fetch(url,{method:cara,headers:{'x-editor':'1','content-type':'application/json'},body:isi instanceof Blob?isi:JSON.stringify(isi??{})}),j=await r.json().catch(()=>({salah:'Mesin editor tidak menjawab. Tutup lalu buka lagi BUKA-EDITOR.'}));if(!r.ok)throw Error(j.salah||'Gagal');return j}
const cariPilih=()=>{if(!pilih)return null;const L=pilih.jenis==='alih'?P.gambar:P[pilih.jenis];return L?.find(x=>x.id===pilih.id)||null}

// ---------- Mengubah proyek ----------
let kunciAkhir='',saatAkhir=0
function ubah(fn,kunci=''){
 const lama=JSON.stringify(P);fn(P);if(JSON.stringify(P)===lama)return
 const kini=performance.now();if(!(kunci&&kunci===kunciAkhir&&kini-saatAkhir<900)){URUNG.push(lama);if(URUNG.length>120)URUNG.shift()}
 kunciAkhir=kunci;saatAkhir=kini;ULANG.length=0;segarkan(!!kunci)
}
const kembali=(dari,ke)=>{if(!dari.length)return;ke.push(JSON.stringify(P));P=JSON.parse(dari.pop());kunciAkhir='';if(!cariPilih())pilih=null;segarkan()}
function segarkan(panelTetap=false){
 J=jadwal(P);LAMA=lamaFilm(P);for(const u of P.teks)if(u.sampaiAkhir)u.b=bulat(LAMA);t=batas(t,0,LAMA)
 $('#urung').disabled=!URUNG.length;$('#ulang').disabled=!ULANG.length;$('#panjang').textContent=jam(LAMA)
 mintaTrek();if(!panelTetap)panelKanan();if(tabKini==='teks'||tabKini==='catatan')if(!panelTetap)panelKiri();simpan();siapkanDiam()
 if(main)jadwalkanSuara(waktuKini());else tampil()
}
let hSimpan,versiSimpan=0
function simpan(){
 $('#simpan').textContent='Menyimpan…';clearTimeout(hSimpan);const v=++versiSimpan
 hSimpan=setTimeout(async()=>{try{await minta('/api/proyek',P,'PUT');if(v===versiSimpan)$('#simpan').textContent='Tersimpan otomatis'}catch(e){$('#simpan').textContent='Belum tersimpan';pesan('Belum tersimpan: '+e.message,true)}},500)
}
// Mengubah susunan gambar. Suara dan teks menempel pada gambar tempatnya mulai, jadi ikut bergeser bila "Ikut gambar" menyala.
function ubahGambar(p,fn,urut=false){
 const J0=jadwal(p),L0=lamaFilm(p),dulu=new Map(J0.map(s=>[s.k.id,{i:s.i,a:s.a,b:s.b,ka:s.k.a,laju:s.k.laju||1,beku:s.k.beku}]))
 const jangkar=x=>{const s=klipPada(J0,floor(max(0,x)*FPS+1e-3));return [s.k.id,x-s.a]}
 const isi=[...p.suara.map(o=>({o,q:'mulai',panjang:o.jalur==='suasana'||o.jalur==='musik',akhir:o.mulai+o.lama})),...p.teks.filter(o=>o.jenis!=='catatan'||1).map(o=>({o,q:'a'}))].map(x=>({...x,j:jangkar(x.o[x.q]),e:x.panjang?jangkar(x.akhir-.002):null}))
 fn(p);if(!ikat)return
 const J1=jadwal(p),L1=lamaFilm(p),baru=new Map(J1.map(s=>[s.k.id,s]))
 const peta=([id,d])=>{const s=baru.get(id),l=dulu.get(id);if(!s)return null;if(abs(s.b-s.a-l.b+l.a)<.001&&s.k.a===l.ka)return s.a+d;if(s.k.beku||l.beku)return s.a+min(d,s.b-s.a);if(d<0)return s.a+d;return s.a+batas((l.ka+d*FPS*l.laju-s.k.a)/FPS/(s.k.laju||1),0,max(0,s.b-s.a-.02))}
 const tetangga=(id,arah)=>{for(let i=dulu.get(id).i+arah;i>=0&&i<J0.length;i+=arah){const s=baru.get(J0[i].k.id);if(s)return arah>0?s.a:s.b}return arah>0?L1:0}
 const buang=new Set
 for(const x of isi){
  if(x.o.jenis==='logo'&&x.o.sampaiAkhir&&!baru.has(x.j[0])){x.o.a=bulat(tetangga(x.j[0],1));continue}
  if(x.panjang){
   if(urut)continue
   const a=peta(x.j)??tetangga(x.j[0],1),b=x.akhir>=L0-.01?L1+x.akhir-L0:(peta(x.e)??tetangga(x.e[0],-1)),lama=min(b-a,x.o.total-x.o.a);if(lama<.15){buang.add(x.o);continue}
   x.o.mulai=bulat(a);if(abs(lama-x.o.lama)>.006)x.o.lama=bulat(lama);continue
  }
  const a=peta(x.j);if(a==null){buang.add(x.o);continue}
  const d=a-x.o[x.q];x.o[x.q]=bulat(a);if(x.q==='a')x.o.b=bulat(x.o.b+d)
 }
 p.suara=p.suara.filter(o=>!buang.has(o));p.teks=p.teks.filter(o=>!buang.has(o))
}
function potong(){
 const f=round(t*FPS),x=cariPilih()
 if(pilih?.jenis==='suara'&&x&&t>x.mulai+.05&&t<x.mulai+x.lama-.05)return ubah(p=>{const s=p.suara.find(q=>q.id===x.id),d=bulat(t-s.mulai),b={...s,id:idBaru('s'),mulai:bulat(t),a:bulat(s.a+d),lama:bulat(s.lama-d),muncul:0};s.lama=d;s.hilang=0;p.suara.push(b);pilih={jenis:'suara',id:b.id}})
 if(pilih?.jenis==='teks'&&x&&t>x.a+.05&&t<x.b-.05)return ubah(p=>{const s=p.teks.find(q=>q.id===x.id),b={...s,id:idBaru('t'),a:bulat(t)};s.b=bulat(t);delete s.sampaiAkhir;p.teks.push(b);pilih={jenis:'teks',id:b.id}})
 const s=klipPada(J,f);if(f-s.f0<3||s.f1-f<3)return pesan('Garis merah terlalu dekat dengan tepi potongan.')
 ubah(p=>{const i=s.i,k=p.gambar[i],b={...k,id:idBaru('g')};delete b.masuk;if(k.beku){b.beku=s.f1-f;k.beku=f-s.f0}else{const n=batas(k.a+round((f-s.f0)*(k.laju||1)),k.a+1,k.b-1);b.a=n;k.b=n}p.gambar.splice(i+1,0,b);pilih={jenis:'gambar',id:b.id}})
}
function hapus(){
 const x=cariPilih();if(!x)return pesan('Klik dulu potongan yang mau dihapus.')
 if(pilih.jenis==='alih')return ubah(p=>{delete p.gambar.find(k=>k.id===x.id).masuk})
 if(pilih.jenis==='gambar'){if(P.gambar.length<2)return pesan('Film harus punya paling tidak satu gambar.');return ubah(p=>{ubahGambar(p,q=>{q.gambar=q.gambar.filter(k=>k.id!==x.id)});delete p.gambar[0].masuk;pilih=null})}
 const j=pilih.jenis;ubah(p=>{p[j]=p[j].filter(k=>k.id!==x.id);pilih=null})
}
function gandakan(){
 const x=cariPilih();if(!x||pilih.jenis==='alih')return pesan('Klik dulu potongan yang mau digandakan.')
 const j=pilih.jenis,b={...structuredClone(x),id:idBaru(j[0])}
 ubah(p=>{if(j==='gambar')ubahGambar(p,q=>{delete b.masuk;q.gambar.splice(q.gambar.findIndex(k=>k.id===x.id)+1,0,b)});else{if(j==='suara')b.mulai=bulat(x.mulai+x.lama);else{b.a=x.b;b.b=bulat(x.b+x.b-x.a);delete b.sampaiAkhir}p[j].push(b)}pilih={jenis:j,id:b.id}})
}
function bekukan(){
 const f=floor(t*FPS+1e-3),s=klipPada(J,f);if(s.k.beku)return pesan('Gambar ini sudah diam.')
 ubah(p=>ubahGambar(p,q=>{const i=q.gambar.findIndex(k=>k.id===s.k.id),k=q.gambar[i],n=bingkaiSumber(s,f),d={...k,id:idBaru('g'),a:n,b:n+1,laju:1,beku:60,nama:'Diam: '+k.nama};delete d.masuk;const sisip=[d]
  if(n-k.a<2){d.masuk=k.masuk;delete k.masuk;q.gambar.splice(i,0,d)}else{if(k.b-n>=3){const b={...k,id:idBaru('g'),a:n};delete b.masuk;sisip.push(b);k.b=n}q.gambar.splice(i+1,0,...sisip)}pilih={jenis:'gambar',id:d.id}}))
}
function tambahTeks(u){ubah(p=>{const b={id:idBaru('t'),a:bulat(t),b:bulat(t+2.5),...u};p.teks.push(b);pilih={jenis:'teks',id:b.id}});if(!main&&u.jenis!=='catatan'&&u.a==null)pergi(t+.2)}
function catatan(){tambahTeks({jenis:'catatan',b:bulat(t+1),teks:''});setTimeout(()=>$('#kanan textarea')?.focus(),30)}

// ---------- Gambar pratinjau ----------
const kanvas=$('#kanvas'),c=kanvas.getContext('2d',{alpha:false}),bantu=new OffscreenCanvas(1280,720),bc=bantu.getContext('2d'),bantu2=new OffscreenCanvas(1280,720),bc2=bantu2.getContext('2d')
const VID={},FOTO={},DIAM=new Map
const tunggu=ms=>new Promise(r=>setTimeout(r,ms)),acara=(o,n,ms)=>new Promise(r=>{const h=()=>{clearTimeout(w);o.removeEventListener(n,h);r()},w=setTimeout(h,ms);o.addEventListener(n,h)})
function video(kode,i){const q=VID[kode]??=[];if(!q[i]){const v=el('video',{muted:true,preload:'auto',playsInline:true});v.src=alamat(P.sumber[kode].berkas);q[i]=v}return q[i]}
const fotoKode=k=>{if(!FOTO[k]){const im=new Image;im.src=alamat(P.sumber[k].berkas);FOTO[k]=im;im.decode().then(()=>{if(!main)tampil()}).catch(()=>{})}return FOTO[k].complete&&FOTO[k].naturalWidth?FOTO[k]:null}
async function loncat(v,n){const w=(n+.5)/FPS;if(v.readyState<1)await acara(v,'loadedmetadata',8000);if(abs(v.currentTime-w)<.004&&v.readyState>=2&&!v.seeking)return;const s=acara(v,'seeked',4000);v.currentTime=w;await s;if(v.readyState<2)await acara(v,'loadeddata',3000)}
// Bingkai pertama dan terakhir klip, disimpan kecil untuk transisi.
let antreDiam=[],kerjaDiam=false
const kunciDiam=(k,n)=>k.sumber+':'+n
function siapkanDiam(){
 antreDiam=[];for(let i=1;i<J.length;i++)if(setengahTransisi(J,i))for(const [k,n] of [[J[i-1].k,J[i-1].k.beku?J[i-1].k.a:J[i-1].k.b-1],[J[i].k,J[i].k.a]])if(P.sumber[k.sumber].jenis==='video'&&!DIAM.has(kunciDiam(k,n)))antreDiam.push([k.sumber,n,J[i].a])
 if(!kerjaDiam)isiDiam()
}
async function ambilDiam(kode,n){const q=kode+':'+n;if(DIAM.has(q))return DIAM.get(q);const v=video(kode,2);await loncat(v,n);const k=new OffscreenCanvas(960,540);k.getContext('2d').drawImage(v,0,0,960,540);DIAM.set(q,k);if(DIAM.size>140)DIAM.delete(DIAM.keys().next().value);return k}
async function isiDiam(){
 kerjaDiam=true
 while(antreDiam.length){antreDiam.sort((a,b)=>abs(a[2]-t)-abs(b[2]-t));if(main&&!(antreDiam[0][2]>t&&antreDiam[0][2]<t+5)){await tunggu(300);continue}const [k,n]=antreDiam.shift();await ambilDiam(k,n)}
 kerjaDiam=false
}
const sumberDiam=(k,ujung)=>{if(P.sumber[k.sumber].jenis==='foto')return fotoKode(k.sumber);return DIAM.get(kunciDiam(k,ujung&&!k.beku?k.b-1:k.a))||null}
function lukis(x,im){
 const f=min(totalBingkai(P)-1,floor(x*FPS+1e-3)),{s,alih}=isiBingkai(J,f),u=(f-s.f0)/max(1,s.f1-s.f0-1),z=kanvas.width/W;c.setTransform(z,0,0,z,0,0);c.globalAlpha=1;c.filter='none';c.imageSmoothingQuality='high'
 if(!im)im=sumberDiam(s.k,u>.5);if(!im)return
 const susun=(k,q,g,sumber,v)=>{g.setTransform(q.width/W,0,0,q.width/W,0,0);gambarKlip(g,sumber,k,v);return q}
 if(alih){const lain=alih.sesudah?sumberDiam(alih.A.k,true):sumberDiam(alih.B.k,false),ini=susun(s.k,bantu,bc,im,u);if(lain){const itu=susun((alih.sesudah?alih.A:alih.B).k,bantu2,bc2,lain,alih.sesudah?1:0);alihGambar(c,alih.jenis,alih.u,alih.sesudah?itu:ini,alih.sesudah?ini:itu)}else c.drawImage(ini,0,0,W,H)}
 else if(polos(s.k))c.drawImage(im,0,0,W,H);else c.drawImage(susun(s.k,bantu,bc,im,u),0,0,W,H)
 gambarTeks(c,P,x,k=>fotoKode(k));gambarAkhir(c,P,x);bingkaiPilih(x)
}
// Kotak tipis di sekitar teks yang dipilih saat film berhenti, tanda bahwa teksnya bisa digeser langsung.
function bingkaiPilih(x){
 const u=pilih?.jenis==='teks'&&!main?cariPilih():null,geser=u&&u.jenis!=='catatan'&&x>=u.a-.02&&x<=u.b;kanvas.classList.toggle('geser',!!geser||(pilih?.jenis==='gambar'&&(cariPilih()?.zoom||1)>1));if(!geser)return
 const [X,Y]=letak(u);c.save();c.strokeStyle='#ffc52e';c.lineWidth=3;c.setLineDash([12,9]);c.beginPath();if(u.jenis==='kartu')c.roundRect(X-14,Y-14,560,210,24);else if(u.jenis==='logo')c.roundRect(X-LOGO_BESAR*(u.besar??1)-8,Y-8,LOGO_BESAR*(u.besar??1)+16,LOGO_BESAR*(u.besar??1)+16,16);else if(u.jenis==='foto')c.roundRect(X-300*(u.besar??1),Y-200*(u.besar??1),600*(u.besar??1),400*(u.besar??1),16);else c.roundRect(X-600,Y-58*(u.besar??1),1200,80*(u.besar??1),16);c.stroke();c.restore()
}
const letak=u=>u.jenis==='kartu'?[u.x,u.y]:u.jenis==='logo'?[u.x??W-34,u.y??24]:u.jenis==='foto'?[u.x??W/2,u.y??H/2]:[u.x??W/2,u.y??H-70]
let mau=null,mencari=false
async function tampil(x=t){
 mau=x;if(mencari)return;mencari=true
 try{while(mau!=null&&!main){
  const y=mau;mau=null;const f=min(totalBingkai(P)-1,floor(y*FPS+1e-3)),{s,alih}=isiBingkai(J,f);let im
  if(P.sumber[s.k.sumber].jenis==='foto')im=fotoKode(s.k.sumber);else{im=video(s.k.sumber,0);im.pause();await loncat(im,bingkaiSumber(s,f))}
  if(alih){const k=alih.sesudah?alih.A.k:alih.B.k;if(P.sumber[k.sumber].jenis==='video')await ambilDiam(k.sumber,alih.sesudah&&!k.beku?k.b-1:k.a)}
  if(!main){lukis(y,im);$('#tunggu').textContent=''}
 }}catch(e){console.error(e)}mencari=false
}

// ---------- Suara ----------
const AC=new AudioContext({sampleRate:48000}),utama=AC.createGain(),batasi=AC.createDynamicsCompressor(),keluar=AC.createGain(),BUS={},BUNYI=new Map
batasi.threshold.value=-1.4;batasi.knee.value=0;batasi.ratio.value=20;batasi.attack.value=.003;batasi.release.value=.06;keluar.gain.value=10**(-.8/20);utama.connect(batasi).connect(keluar).connect(AC.destination)
for(const j of Object.keys(JALUR)){BUS[j]=AC.createGain();BUS[j].connect(utama)}
async function muatBunyi(b){
 if(BUNYI.has(b))return BUNYI.get(b);const d={buffer:null,puncak:null};BUNYI.set(b,d)
 try{const a=await (await fetch(alamat(b))).arrayBuffer();d.buffer=await AC.decodeAudioData(a);const x=d.buffer.getChannelData(0),y=d.buffer.numberOfChannels>1?d.buffer.getChannelData(1):x,n=ceil(d.buffer.duration*100),q=new Float32Array(n),l=480;for(let i=0;i<n;i++){let m=0;for(let k=i*l;k<min(x.length,(i+1)*l);k+=3)m=max(m,abs(x[k]),abs(y[k]));q[i]=m}d.puncak=q}catch(e){pesan('Suara tidak terbaca: '+b,true)}
 return d
}
let sumberBunyi=[],saatMulai=0,filmMulai=0
const waktuKini=()=>main?batas(filmMulai+AC.currentTime-saatMulai-(AC.outputLatency||.02),filmMulai,LAMA):t
function hentikanBunyi(){for(const s of sumberBunyi){try{s.stop()}catch{}s.disconnect()}sumberBunyi=[]}
function jadwalkanSuara(dari){
 hentikanBunyi();const T0=AC.currentTime+.06,W0=x=>T0+max(0,x-dari);saatMulai=T0;filmMulai=dari
 const bicara=bagianBicara(P)
 for(const j of Object.keys(JALUR)){
  const g=BUS[j].gain,r=pengaliMundur(j);g.cancelScheduledValues(0);g.setValueAtTime(1,0);if(r>=1)continue
  const nilai=x=>{let m=0;for(const [a,b] of bicara){if(x<a-TURUN||x>b+NAIK)continue;m=max(m,x<a?(x-a+TURUN)/TURUN:x<=b?1:1-(x-b)/NAIK)}return 1-(1-r)*m}
  g.setValueAtTime(nilai(dari),T0);for(const [a,b] of bicara){if(b+NAIK<=dari)continue;if(a-TURUN>dari)g.setValueAtTime(1,W0(a-TURUN));if(a>dari)g.linearRampToValueAtTime(r,W0(a));if(b>dari)g.setValueAtTime(r,W0(b));g.linearRampToValueAtTime(1,W0(b+NAIK))}
 }
 const P0=penguat(P),d=P.akhir||0,g=utama.gain;g.cancelScheduledValues(0);g.setValueAtTime(P0,T0);if(d){const a=LAMA-d*.85;if(dari<a)g.setValueAtTime(P0,W0(a));g.exponentialRampToValueAtTime(P0*3e-4,W0(LAMA-.05))}
 for(const s of P.suara){
  const {a,b,m,h,g:v}=titikKeras(P,s),q=BUNYI.get(s.berkas)?.buffer;if(!v||!q||b<=dari||a>=LAMA)continue
  const n=AC.createBufferSource(),k=AC.createGain();n.buffer=q;const x=max(a,dari),nilai=y=>v*max(0,min(1,(y-a)/m,(b-y)/h));k.gain.setValueAtTime(nilai(x),W0(x));if(a+m>x)k.gain.linearRampToValueAtTime(v,W0(a+m));if(b-h>x)k.gain.setValueAtTime(v,W0(b-h));k.gain.linearRampToValueAtTime(0,W0(b))
  n.connect(k).connect(BUS[s.jalur]||utama);n.start(W0(x),max(0,(s.a||0)+x-a),b-x);sumberBunyi.push(n)
 }
}
const penguji=new Audio;let tombolUji=null
penguji.onended=()=>{if(tombolUji){tombolUji.innerHTML=IKON.putar;tombolUji=null}}
function ujiBunyi(url,b){if(tombolUji===b){penguji.pause();penguji.onended();return}penguji.onended();penguji.src=url;penguji.volume=.8;penguji.play().catch(()=>{});tombolUji=b;b.innerHTML=IKON.henti}

// ---------- Memutar ----------
let kini={k:null,v:null,i:0},siap=null
const mauWaktu=(s,x)=>s.k.beku?(s.k.a+.5)/FPS:(s.k.a+(x*FPS-s.f0)*(s.k.laju||1))/FPS
async function putar(){
 if(main)return berhenti();penguji.pause();penguji.onended?.()
 await AC.resume();if(t>=LAMA-.05)t=0;while(mencari)await tunggu(10)
 const s=klipPada(J,floor(t*FPS+1e-3));kini={k:null,v:null,i:0};siap=null;if(P.sumber[s.k.sumber].jenis==='video')await loncat(video(s.k.sumber,0),bingkaiSumber(s,floor(t*FPS+1e-3)))
 main=true;$('#putar').innerHTML=IKON.henti;jadwalkanSuara(t);requestAnimationFrame(langkah)
}
function berhenti(){if(!main)return;t=waktuKini();main=false;hentikanBunyi();for(const q of Object.values(VID))for(const v of q)v?.pause();$('#putar').innerHTML=IKON.putar;tampil();jarum()}
function langkah(){
 if(!main)return;t=waktuKini();if(t>=LAMA-.01){t=LAMA;berhenti();return}
 const f=floor(t*FPS+1e-3),s=klipPada(J,f),o=P.sumber[s.k.sumber];let im=null
 if(o.jenis==='foto'){kini.v?.pause();kini={k:s.k,v:null,i:kini.i};im=fotoKode(s.k.sumber)}
 else{
  const w=mauWaktu(s,t),laju=s.k.beku?0:s.k.laju||1
  if(kini.k!==s.k){
   const sama=kini.v&&kini.k&&kini.k.sumber===s.k.sumber&&abs(kini.v.currentTime-w)<.12
   if(!sama){kini.v?.pause();const i=siap?.k===s.k?siap.i:(kini.i+1)%2,v=video(s.k.sumber,i);if(siap?.k!==s.k)v.currentTime=w;kini={v,i}}
   kini.k=s.k;siap=null;if(laju){kini.v.playbackRate=laju;kini.v.play().catch(()=>{})}else kini.v.pause()
  }
  const v=kini.v,d=v.currentTime-w
  if(laju&&!v.seeking){if(abs(d)>.35)v.currentTime=w+.05;else{const q=abs(d)>.025?laju*(1-batas(d*1.6,-.2,.2)):laju;if(abs(v.playbackRate-q)>.004)v.playbackRate=q}if(v.paused)v.play().catch(()=>{})}
  if(v.readyState>=2&&!v.seeking)im=v
  // Klip berikutnya yang tidak menyambung disiapkan lebih dulu supaya potongannya tidak tersendat.
  const n=J[s.i+1];if(n&&!siap&&s.b-t<2.2&&P.sumber[n.k.sumber].jenis==='video'&&!(n.k.sumber===s.k.sumber&&n.k.a===s.k.b&&!s.k.beku)){const i=(kini.i+1)%2,q=video(n.k.sumber,i);q.pause();q.currentTime=(n.k.a+.5)/FPS;siap={k:n.k,i}}
 }
 lukis(t,im);jarum(true);requestAnimationFrame(langkah)
}
function pergi(x){t=batas(x,0,LAMA);if(main){kini={k:null,v:kini.v,i:kini.i};siap=null;jadwalkanSuara(t)}else tampil();jarum()}

// ---------- Garis waktu ----------
const gulung=$('#gulung'),bidang=$('#bidang'),trek=$('#trek'),mistar=$('#mistar')
const LAJUR=[['catatan','Catatan',21],['teks','Teks',21],['gambar','Gambar',54],['dialog','Dialog',30],['efek','Efek',20],['suasana','Suasana',24],['musik','Musik',30]]
const WARNA={gambar:'--gambar',dialog:'--dialog',efek:'--efek',suasana:'--suasana',musik:'--musik',teks:'--teksj',catatan:'--catatan'}
const nadaWarna=j=>getComputedStyle(document.documentElement).getPropertyValue(WARNA[j]).trim()
const X=x=>MULAI+x*pps
const barisan=L=>{const u=[];for(const o of L.sort((a,b)=>a.a-b.a)){let r=u.findIndex(e=>e<=o.a+.001);if(r<0)r=u.length;u[r]=max(o.b,o.a+18/pps);o.r=r}return max(1,u.length)}
const isiLajur=j=>j==='catatan'?P.teks.filter(u=>u.jenis==='catatan').map(u=>({o:u,jenis:'teks',a:u.a,b:u.a+90/pps,nama:u.teks||'Catatan baru'})):j==='teks'?P.teks.filter(u=>u.jenis!=='catatan').map(u=>({o:u,jenis:'teks',a:u.a,b:u.b,nama:u.jenis==='kartu'?'Kartu: '+u.nama:u.jenis==='logo'?'Logo':u.jenis==='foto'?'Foto: '+(u.nama||''):u.teks})):j==='gambar'?J.map(s=>({o:s.k,s,jenis:'gambar',a:s.a,b:s.b,nama:s.k.nama})):P.suara.filter(s=>s.jalur===j).map(s=>({o:s,jenis:'suara',a:s.mulai,b:s.mulai+s.lama,nama:s.nama}))
let hTrek=0;const mintaTrek=()=>{if(!hTrek)hTrek=requestAnimationFrame(()=>{hTrek=0;gambarTrek()})}
const KECIL={}
const gambarKecil=k=>{const s=P.sumber[k];if(!KECIL[k]){const im=new Image;im.src=alamat(s.kecil||s.berkas);im.onload=mintaTrek;KECIL[k]=im}return KECIL[k].complete&&KECIL[k].naturalWidth?KECIL[k]:null}
function lukisKlip(e,o,j,w,h){
 const lebar=min(6000,ceil(w)),k=el('canvas');k.width=max(1,lebar);k.height=h;k.style.width=w+'px';k.style.height=h+'px';const g=k.getContext('2d')
 if(j==='gambar'){const im=gambarKecil(o.sumber);if(im){const foto=P.sumber[o.sumber].jenis==='foto',lw=h*16/9,z=lebar/w;for(let x=0;x<w;x+=lw){const n=o.beku?o.a:o.a+x/pps*FPS*(o.laju||1),i=foto?0:floor(n/30);g.drawImage(im,(i%20)*160,floor(i/20)*90,160,90,x*z,0,lw*z,h)}}}
 else{const q=BUNYI.get(o.berkas)?.puncak;if(q){g.fillStyle=nadaWarna(j);g.globalAlpha=.8;const v=(o.dasar??1)*(o.keras??1),L=o.lama*100,mn=(o.a||0)*100;let top=.02;for(let i=0;i<q.length;i++)top=max(top,q[i]);const sk=min(1,.25+top*2.2)/top*min(1.35,v>0?o.keras??1:0);for(let x=0;x<lebar;x++){const a=floor(mn+x/lebar*L),b=max(a+1,floor(mn+(x+1)/lebar*L));let m=0;for(let i=a;i<b;i++)m=max(m,q[i]||0);const y=min(1,m*sk)*(h-4);g.fillRect(x,h-1-y,1,y)}}}
 e.prepend(k)
}
function gambarTrek(){
 const kiri=gulung.scrollLeft;trek.replaceChildren();const kepala=[el('div',{kelas:'sudut'})]
 for(const [j,nama,h] of LAJUR){
  const L=isiLajur(j),n=j==='gambar'?1:barisan(L),tinggi=n*h+4,jalur=P.jalur[j],d=el('div',{kelas:'jalur','data-j':j,gaya:`height:${tinggi}px;--j:var(${WARNA[j]})`})
  for(const x of L){
   const w=max(8,(x.b-x.a)*pps-1),e=el('div',{kelas:'klip'+(j==='gambar'?' gbr':'')+(pilih&&pilih.jenis===x.jenis&&pilih.id===x.o.id?' pilih':'')+(jalur?.bisu||x.o.keras===0?' bisu':''),'data-id':x.o.id,'data-jenis':x.jenis,title:x.nama,gaya:`left:${X(x.a)}px;width:${w}px;top:${2+(x.r||0)*h}px;height:${h-1}px`})
   e.append(el('span',{},x.nama+(x.o.laju&&x.o.laju!==1?'  '+x.o.laju+'x':'')+(x.o.beku?'  diam':'')));if(j!=='teks'&&j!=='catatan')lukisKlip(e,x.o,j,w,h-1);if(j!=='catatan')e.append(el('b',{kelas:'l'}),el('b',{kelas:'r'}));d.append(e)
  }
  if(j==='gambar')J.forEach((s,i)=>{if(!i)return;const m=s.k.masuk&&s.k.masuk.jenis!=='potong';d.append(el('button',{kelas:'alih'+(m?'':' kosong'),ikon:'alih','data-id':s.k.id,title:m?'Transisi: '+TRANSISI[s.k.masuk.jenis].nama:'Tambah transisi','aria-label':'Transisi',gaya:`left:${X(s.a)}px;top:17px`+(pilih?.jenis==='alih'&&pilih.id===s.k.id?';background:var(--kuning)':''),onclick:()=>{pilih={jenis:'alih',id:s.k.id};mintaTrek();panelKanan();pergi(s.a)}}))})
  trek.append(d)
  const q=el('div',{kelas:'kep'+(jalur?.bisu?' bisu':''),gaya:`height:${tinggi}px;--j:var(${WARNA[j]})`},el('span',{},nama))
  if(jalur)q.append(el('input',{type:'range',min:'0',max:'2',step:'.05',value:String(jalur.keras??1),title:'Keras jalur '+nama+': '+round((jalur.keras??1)*100)+'%','aria-label':'Keras jalur '+nama,oninput:e=>ubah(p=>{p.jalur[j].keras=Number(e.target.value)},'jalur'+j),ondblclick:()=>ubah(p=>{p.jalur[j].keras=1})}),el('button',{kelas:'ikon',ikon:jalur.bisu?'bisu':'bunyi',title:jalur.bisu?'Bunyikan lagi':'Matikan suara jalur ini','aria-label':'Bisukan '+nama,onclick:()=>ubah(p=>{p.jalur[j].bisu=!p.jalur[j].bisu})}))
  kepala.push(q)
 }
 const aktif=document.activeElement?.closest?.('#kepala')&&document.activeElement.type==='range';if(!aktif)$('#kepala').replaceChildren(...kepala)
 bidang.style.width=X(LAMA)+260+'px';gulung.scrollLeft=kiri;$('#kepala').scrollTop=gulung.scrollTop;gambarMistar();jarum()
}
function gambarMistar(){
 const w=gulung.clientWidth,z=devicePixelRatio||1;mistar.width=w*z;mistar.height=26*z;mistar.style.width=w+'px';mistar.style.height='26px';const g=mistar.getContext('2d');g.scale(z,z);g.font='11px "Segoe UI",sans-serif';g.fillStyle='#9aa1b0';g.strokeStyle='#3a3f4b'
 const jarak=[.1,.2,.5,1,2,5,10,20,30,60].find(d=>d*pps>=66)||60,kecil=jarak/5,a=max(0,floor((gulung.scrollLeft-MULAI)/pps/jarak)*jarak);g.beginPath()
 for(let i=0;;i++){const s=a+i*kecil,x=X(s)-gulung.scrollLeft;if(x>w)break;const b=i%5===0;g.moveTo(x+.5,b?14:20);g.lineTo(x+.5,26);if(b)g.fillText(jarak<1?s.toFixed(1):floor(s/60)+':'+String(round(s%60)).padStart(2,'0'),x+4,13)}g.stroke()
}
function jarum(ikut){
 const x=X(t);$('#jarum').style.left=x+'px';$('#jam').textContent=jam(t);if(ikut){const w=gulung.clientWidth;if(x-gulung.scrollLeft>w*.88||x<gulung.scrollLeft)gulung.scrollLeft=x-w*.15}
}
gulung.addEventListener('scroll',()=>{$('#kepala').scrollTop=gulung.scrollTop;gambarMistar()})
function besarkan(v,tengah=t){const s=X(tengah)-gulung.scrollLeft;pps=batas(v,paling(),420);$('#besar').value=String(100*Math.log(pps/paling())/Math.log(420/paling()));gambarTrek();gulung.scrollLeft=X(tengah)-batas(s,0,gulung.clientWidth)}
const paling=()=>max(1,min(60,(gulung.clientWidth-70)/max(1,LAMA)))
gulung.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();besarkan(pps*(e.deltaY<0?1.2:1/1.2),max(0,(e.clientX-gulung.getBoundingClientRect().left+gulung.scrollLeft-MULAI)/pps))},{passive:false})
const waktuDi=e=>(e.clientX-bidang.getBoundingClientRect().left-MULAI)/pps
// Menempel: tepi potongan lain dan garis merah.
function tempel(x,kecuali,geser=[0]){
 const garisT=$('#tempel');garisT.style.display='none';if(!magnet)return x
 const T=[0,t,LAMA,...J.map(s=>s.a)];for(const s of P.suara)if(s.id!==kecuali)T.push(s.mulai,s.mulai+s.lama);for(const u of P.teks)if(u.id!==kecuali)T.push(u.a,u.b)
 let d=8/pps,h=null,g=0;for(const y of T)for(const q of geser)if(abs(x+q-y)<d){d=abs(x+q-y);h=y;g=q}
 if(h==null)return x;garisT.style.display='block';garisT.style.left=X(h)-1+'px';return h-g
}
bidang.addEventListener('pointerdown',e=>{
 if(e.button||e.target.closest('.alih'))return
 const k=e.target.closest('.klip')
 if(!k||e.target===mistar){const g=m=>pergi(waktuDi(m));g(e);if(!e.target.closest('#mistar')&&pilih){pilih=null;gambarTrek();panelKanan()}const lepas=()=>{removeEventListener('pointermove',g);removeEventListener('pointerup',lepas)};addEventListener('pointermove',g);addEventListener('pointerup',lepas);return}
 e.preventDefault();document.activeElement?.blur?.()
 const jenis=k.dataset.jenis,id=k.dataset.id,sisi=e.target.classList.contains('l')?'l':e.target.classList.contains('r')?'r':'',o=P[jenis].find(x=>x.id===id),x0=waktuDi(e),asal=structuredClone(o),s=jenis==='gambar'?J.find(q=>q.k.id===id):null
 pilih={jenis,id};for(const q of trek.querySelectorAll('.pilih'))q.classList.remove('pilih');k.classList.add('pilih');panelKanan()
 let gerak=false,hasil=null
 const pindah=m=>{
  const d=waktuDi(m)-x0;if(!gerak&&abs(d*pps)<4)return;gerak=true;k.classList.add('tarik')
  if(jenis==='gambar'){
   if(!sisi){const y=waktuDi(m),T=[0,...J.map(q=>q.b)];let j=0;T.forEach((b,i)=>{if(abs(b-y)<abs(T[j]-y))j=i});hasil={urut:j};k.style.transform=`translateX(${d*pps}px)`;const g=$('#tempel');g.style.display='block';g.style.left=X(T[j])-1+'px';return}
   const laju=asal.laju||1,total=P.sumber[asal.sumber].total,foto=P.sumber[asal.sumber].jenis==='foto'
   if(asal.beku){const n=max(4,round(asal.beku+(sisi==='r'?d:-d)*FPS));hasil={beku:n};k.style.width=n/FPS*pps-1+'px';return}
   if(sisi==='r'){const y=tempel(s.b+d,id),n=batas(round(asal.a+(y-s.a)*FPS*laju),asal.a+4,foto?asal.a+36000:total);hasil={b:n};k.style.width=(n-asal.a)/laju/FPS*pps-1+'px'}
   else{const y=tempel(s.a+d,id),n=batas(round(asal.a+(y-s.a)*FPS*laju),0,asal.b-4);hasil={a:n};k.style.left=X(s.a+(n-asal.a)/laju/FPS)+'px';k.style.width=(asal.b-n)/laju/FPS*pps-1+'px'}
   return
  }
  if(jenis==='suara'){
   if(!sisi)hasil={mulai:max(-asal.lama+.1,tempel(asal.mulai+d,id,[0,asal.lama]))}
   else if(sisi==='r')hasil={lama:batas(tempel(asal.mulai+asal.lama+d,id)-asal.mulai,.05,asal.total-(asal.a||0))}
   else{const y=batas(tempel(asal.mulai+d,id),asal.mulai-(asal.a||0),asal.mulai+asal.lama-.05),g=y-asal.mulai;hasil={mulai:y,a:max(0,(asal.a||0)+g),lama:asal.lama-g}}
   const a=hasil.mulai??asal.mulai,l=hasil.lama??asal.lama;k.style.left=X(a)+'px';k.style.width=l*pps-1+'px';return
  }
  const l=asal.b-asal.a;if(!sisi){const a=max(0,tempel(asal.a+d,id,[0,l]));hasil={a,b:a+l}}else if(sisi==='r')hasil={b:max(asal.a+.1,tempel(asal.b+d,id))};else hasil={a:batas(tempel(asal.a+d,id),0,asal.b-.1)}
  k.style.left=X(hasil.a??asal.a)+'px';if(asal.jenis!=='catatan')k.style.width=((hasil.b??asal.b)-(hasil.a??asal.a))*pps-1+'px'
 }
 const lepas=()=>{
  removeEventListener('pointermove',pindah);removeEventListener('pointerup',lepas);removeEventListener('pointercancel',lepas);$('#tempel').style.display='none'
  if(!gerak||!hasil){if(jenis==='gambar'||jenis==='teks'||jenis==='suara'){const a=jenis==='gambar'?s.a:o.mulai??o.a,b=jenis==='gambar'?s.b:jenis==='suara'?o.mulai+o.lama:o.b;if(!main&&(t<a||t>b))pergi(waktuDi(e))}gambarTrek();tampilBila();return}
  if(jenis!=='gambar')return ubah(p=>{const q=p[jenis].find(y=>y.id===id);for(const [n,v] of Object.entries(hasil))q[n]=bulat(v);if('b' in hasil||'a' in hasil&&jenis==='teks')if(sisi!=='l')delete q.sampaiAkhir})||gambarTrek()
  if('urut' in hasil){const i=s.i,j=hasil.urut;if(j!==i&&j!==i+1)ubah(p=>{ubahGambar(p,q=>{const [x]=q.gambar.splice(i,1);q.gambar.splice(j>i?j-1:j,0,x)},true);delete p.gambar[0].masuk});gambarTrek();return}
  ubah(p=>ubahGambar(p,q=>Object.assign(q.gambar.find(y=>y.id===id),hasil)));gambarTrek()
 }
 addEventListener('pointermove',pindah);addEventListener('pointerup',lepas);addEventListener('pointercancel',lepas)
})
const tampilBila=()=>{if(!main)tampil()}
// Menggeser teks atau gambar yang di-zoom langsung di layar.
kanvas.addEventListener('pointerdown',e=>{
 const o=cariPilih(),teks=pilih?.jenis==='teks'&&o&&o.jenis!=='catatan'&&t>=o.a-.02&&t<=o.b,gbr=pilih?.jenis==='gambar'&&(o?.zoom||1)>1;if(main||(!teks&&!gbr)){putar();return}
 const r=kanvas.getBoundingClientRect(),z=W/r.width,x0=e.clientX,y0=e.clientY,[a,b]=teks?letak(o):[o.x||0,o.y||0];let gerak=false
 const pindah=m=>{const dx=(m.clientX-x0)*z,dy=(m.clientY-y0)*z;if(!gerak&&abs(dx)+abs(dy)<6)return;gerak=true;ubah(p=>{const q=p[pilih.jenis].find(k=>k.id===o.id);if(teks){q.x=round(batas(a+dx,-200,W+200));q.y=round(batas(b+dy,-100,H+100));if(abs(q.x-W/2)<14&&o.jenis!=='kartu'&&o.jenis!=='logo')q.x=W/2}else{const s=(o.zoom-1)/2;q.x=batas(a-dx/(W*s),-1,1);q.y=batas(b-dy/(H*s),-1,1)}},'letak')}
 const lepas=()=>{removeEventListener('pointermove',pindah);removeEventListener('pointerup',lepas);if(!gerak)putar();else panelKanan()}
 addEventListener('pointermove',pindah);addEventListener('pointerup',lepas)
})

// ---------- Panel kanan ----------
const persen=v=>round(v*100)+'%',detik=v=>Number(v).toFixed(2).replace(/0$/,'')+' dtk'
function geserIsi(label,a,b,l,nilai,tulis,fn,awal){
 const o=el('output',{},tulis(nilai)),r=el('input',{type:'range',min:String(a),max:String(b),step:String(l),value:String(nilai),'aria-label':label,oninput:()=>{o.textContent=tulis(Number(r.value));fn(Number(r.value))}});if(awal!=null){r.title='Klik dua kali untuk kembali ke biasa';r.ondblclick=()=>{r.value=awal;o.textContent=tulis(awal);fn(awal)}}
 return el('div',{kelas:'isian'},el('span',{},label),o,r)
}
const pilihan=(L,kini,fn)=>el('div',{kelas:'baris'},L.map(([n,v])=>el('button',{kelas:v===kini?'aktif':'',onclick:()=>fn(v)},n)))
const kisiTransisi=(k,fn)=>el('div',{kelas:'pilihan'},Object.entries(TRANSISI).map(([j,v])=>el('button',{kelas:(k?.masuk?.jenis||'potong')===j?'aktif':'',onclick:()=>fn(j)},el('div',{kelas:'contoh c-'+j}),v.nama)))
const pasangTransisi=(id,j)=>{ubah(p=>{const k=p.gambar.find(x=>x.id===id);if(j==='potong')delete k.masuk;else k.masuk={jenis:j,lama:TRANSISI[j].lama}});const s=J.find(q=>q.k.id===id);if(j!=='potong'){if(main)berhenti();t=max(0,s.a-.9);putar();clearTimeout(pasangTransisi.h);pasangTransisi.h=setTimeout(()=>{if(main&&t<s.a+2){berhenti();pergi(s.a)}},2100)}}
function panelKanan(){
 const K=$('#kanan'),o=cariPilih();K.replaceChildren()
 if(!o){K.append(el('h2',{},'Cara pakai'),el('ol',{kelas:'langkah'},['Tekan tombol putar di bawah gambar, atau tombol Spasi, untuk melihat film.','Klik potongan di garis waktu. Pengaturannya muncul di sini.','Geser potongan untuk memindahkan. Tarik tepi putihnya untuk memendekkan.','Taruh garis merah di tempat yang diinginkan, lalu tekan Potong untuk membelah.','Klik kotak putih kecil di antara dua gambar untuk mengganti transisi.','Kalau ada yang harus diperbaiki Claude, taruh garis merah di situ dan tekan Catatan.','Kalau sudah pas, tekan Ekspor video.'].map(x=>el('li',{},x))),el('p',{kelas:'petunjuk'},'Semua tersimpan sendiri, dan salah langkah bisa dibatalkan dengan Ctrl+Z. Film asli tidak berubah.'));return}
 const j=pilih.jenis,atur=(n,v,kunci)=>ubah(p=>{p[j==='alih'?'gambar':j].find(x=>x.id===o.id)[n]=v},kunci===undefined?n+o.id:kunci)
 if(j==='alih'){
  const s=J.find(q=>q.k.id===o.id);K.append(el('h2',{},'Transisi'),el('p',{kelas:'petunjuk'},'Dari "'+(J[s.i-1]?.k.nama||'')+'" ke "'+o.nama+'"'),kisiTransisi(o,v=>pasangTransisi(o.id,v)))
  if(o.masuk&&o.masuk.jenis!=='potong')K.append(geserIsi('Lama transisi',.1,2,.02,o.masuk.lama,detik,v=>ubah(p=>{p.gambar.find(x=>x.id===o.id).masuk.lama=v},'lamaalih'),TRANSISI[o.masuk.jenis].lama),el('div',{kelas:'baris'},el('button',{onclick:()=>pasangTransisi(o.id,o.masuk.jenis)},'Lihat lagi')));return
 }
 if(j==='gambar'){
  const s=J.find(q=>q.k.id===o.id),foto=P.sumber[o.sumber].jenis==='foto';K.append(el('h2',{},o.nama),el('p',{kelas:'petunjuk'},jam(s.a)+' sampai '+jam(s.b)+', '+detik(s.b-s.a)))
  if(o.beku||foto)K.append(geserIsi('Lama',.2,12,.1,(s.b-s.a),detik,v=>ubah(p=>ubahGambar(p,q=>{const k=q.gambar.find(x=>x.id===o.id);if(k.beku)k.beku=round(v*FPS);else k.b=k.a+round(v*FPS*(k.laju||1))}),'lama'+o.id)))
  else K.append(geserIsi('Kecepatan',.25,3,.05,o.laju||1,v=>v.toFixed(2)+'x',v=>ubah(p=>ubahGambar(p,q=>{q.gambar.find(x=>x.id===o.id).laju=v}),'laju'+o.id),1),el('p',{kelas:'petunjuk'},'Suara dialog tidak ikut dipercepat. Kalau orangnya sedang bicara, mulutnya bisa tidak pas lagi.'))
  K.append(el('h3',{},'Kamera'),geserIsi('Zoom',1,3,.01,o.zoom||1,persen,v=>atur('zoom',v),1));if((o.zoom||1)>1)K.append(el('p',{kelas:'petunjuk'},'Geser gambarnya langsung di layar untuk memilih bagian yang terlihat.'))
  K.append(pilihan([['Diam',''],['Maju pelan','maju'],['Mundur pelan','mundur']],o.gerak||'',v=>atur('gerak',v,'')),el('h3',{},'Warna'),geserIsi('Terang',.5,1.5,.01,o.cerah??1,persen,v=>atur('cerah',v),1),geserIsi('Kontras',.5,1.5,.01,o.kontras??1,persen,v=>atur('kontras',v),1),geserIsi('Kepekatan warna',0,2,.01,o.warna??1,persen,v=>atur('warna',v),1))
  K.append(el('h3',{},'Lainnya'),el('div',{kelas:'baris'},el('button',{onclick:bekukan},'Bekukan di garis merah'),el('button',{onclick:()=>ubah(p=>{const k=p.gambar.find(x=>x.id===o.id);Object.assign(k,{zoom:1,x:0,y:0});for(const n of ['gerak','cerah','kontras','warna'])delete k[n]})},'Kembalikan tampilan')));return
 }
 if(j==='suara'){
  K.append(el('h2',{},o.nama),el('p',{kelas:'petunjuk'},JALUR[o.jalur].nama+', '+jam(o.mulai)+', '+detik(o.lama)),geserIsi('Keras suara',0,3,.01,o.keras??1,persen,v=>atur('keras',v),1),geserIsi('Muncul pelan',0,3,.05,o.muncul||0,detik,v=>atur('muncul',v),0),geserIsi('Hilang pelan',0,3,.05,o.hilang||0,detik,v=>atur('hilang',v),0),geserIsi('Geser halus',-1,1,.01,0,v=>(v>0?'+':'')+v.toFixed(2)+' dtk',v=>ubah(p=>{p.suara.find(x=>x.id===o.id).mulai=bulat(o.mulai+v)},'geser'+o.id)),el('h3',{},'Jalur'),pilihan(Object.entries(JALUR).map(([k,v])=>[v.nama,k]),o.jalur,v=>atur('jalur',v,'')))
  if(o.jalur==='musik'||o.jalur==='suasana')K.append(el('p',{kelas:'petunjuk'},'Suara di jalur ini mengecil sendiri saat ada yang bicara.'));return
 }
 const nama={subtitle:'Subtitle',judul:'Teks bebas',kartu:'Kartu nama',logo:'Logo',foto:'Foto tempelan',catatan:'Catatan untuk Claude'}[o.jenis];K.append(el('h2',{},nama),el('p',{kelas:'petunjuk'},jam(o.a)+(o.jenis==='catatan'?'':' sampai '+jam(o.b))))
 if(['subtitle','judul','catatan'].includes(o.jenis))K.append(el('textarea',{rows:o.jenis==='catatan'?5:3,placeholder:o.jenis==='catatan'?'Contoh: tangan Bu Yati masih kaku di sini':'Tulis teksnya','aria-label':nama,value:o.teks||'',oninput:e=>atur('teks',e.target.value)}))
 if(o.jenis==='catatan'){K.append(el('p',{kelas:'petunjuk'},'Catatan tidak muncul di video. Setelah selesai, bilang ke Claude "baca catatanku".'));return}
 if(o.jenis==='subtitle'&&o.siapa)K.append(el('p',{kelas:'petunjuk'},'Mengganti tulisan tidak mengganti suaranya.'))
 if(o.jenis==='kartu')K.append(el('input',{type:'text',value:o.nama,'aria-label':'Nama',oninput:e=>atur('nama',e.target.value)}),el('input',{type:'text',value:o.peran,'aria-label':'Keterangan',oninput:e=>atur('peran',e.target.value)}))
 K.append(geserIsi('Besar',.3,3,.01,o.besar??1,persen,v=>atur('besar',v),1))
 if(o.jenis==='logo')K.append(el('h3',{},'Gerakan'),pilihan([['Goyang pelan',''],['Diam','diam']],o.gerak||'',v=>atur('gerak',v,'')))
 if(o.jenis==='subtitle'||o.jenis==='judul')K.append(el('h3',{},'Warna'),el('div',{kelas:'baris'},['#ffffff','#ffe27a','#ffc52e','#ff7b72','#7fd4ff','#8be0a4','#f49ac1'].map(w=>el('button',{kelas:'warna'+((o.warna||(o.siapa==='Sutradara'?'#ffe27a':'#ffffff'))===w?' aktif':''),gaya:'--w:'+w+';background:'+w,'aria-label':'Warna '+w,onclick:()=>atur('warna',w,'')}))))
 K.append(el('p',{kelas:'petunjuk',gaya:'margin-top:14px'},'Geser langsung di layar untuk memindahkan letaknya.'),el('div',{kelas:'baris'},el('button',{onclick:()=>ubah(p=>{const q=p.teks.find(x=>x.id===o.id);if(q.jenis==='kartu'){q.x=120;q.y=760}else{delete q.x;delete q.y}delete q.besar})},'Letak biasa')))
}

// ---------- Panel kiri ----------
const TAB={suara:'Suara',teks:'Teks',transisi:'Transisi',pc:'Dari PC',catatan:'Catatan'}
let kataCari=''
async function pakaiBunyi(map,berkas,b){try{b.disabled=true;const s=await minta('/api/pustaka',{map,berkas});sisipBunyi(s,/musik/i.test(map)?'musik':/suasana/i.test(map)?'suasana':'efek')}catch(e){pesan(e.message,true)}b.disabled=false}
async function sisipBunyi(s,jalur){await muatBunyi(s.berkas);ubah(p=>{const b={id:idBaru('s'),jalur,nama:s.nama,berkas:s.berkas,mulai:bulat(t),a:0,lama:bulat(min(s.total,max(1,LAMA-t))),total:s.total,dasar:1,keras:jalur==='efek'?.6:jalur==='musik'?.12:.10,...(jalur==='efek'?{}:{muncul:.4,hilang:.8})};p.suara.push(b);pilih={jenis:'suara',id:b.id}});pesan('Suara ditaruh di garis merah.')}
function panelKiri(){
 $('#tab').replaceChildren(...Object.entries(TAB).map(([k,n])=>el('button',{role:'tab','aria-selected':String(k===tabKini),onclick:()=>{tabKini=k;panelKiri()}},n)))
 const K=$('#isikiri'),atas=K.scrollTop;K.replaceChildren()
 if(tabKini==='suara'){
  const daftar=el('div'),isi=()=>daftar.replaceChildren(...PUSTAKA.map(({map,berkas})=>{const L=berkas.filter(b=>(b+map).toLowerCase().includes(kataCari));if(!L.length)return null;const d=el('details',{open:!!kataCari},el('summary',{},map.replace(/^\d+-/,'').replace(/-/g,' '),el('span',{},String(L.length))));const isiMap=()=>{if(d.children.length<2)d.append(...L.slice(0,300).map(b=>{const m=el('button',{kelas:'ikon',ikon:'putar',title:'Dengarkan','aria-label':'Dengarkan'}),p=el('button',{kelas:'ikon',ikon:'plus',title:'Taruh di garis merah','aria-label':'Tambah'});m.onclick=()=>ujiBunyi('/pustaka/'+encodeURIComponent(map)+'/'+encodeURIComponent(b),m);p.onclick=()=>pakaiBunyi(map,b,p);return el('div',{kelas:'bunyi',title:b},m,el('span',{},b.replace(/\.\w+$/,'').replace(/[-_]+/g,' ')),p)}))};d.ontoggle=isiMap;if(kataCari)isiMap();return d}).filter(Boolean));const kosong=()=>{if(!daftar.children.length)daftar.append(el('p',{},'Tidak ada yang cocok. Coba kata lain, atau minta Claude membuatkan suaranya.'))};const isiLagi=()=>{isi();kosong()}
  K.append(el('input',{kelas:'cari',type:'search',placeholder:'Cari suara, misalnya: motor',value:kataCari,oninput:e=>{kataCari=e.target.value.toLowerCase();isiLagi()}}),el('p',{},'Tekan tanda tambah untuk menaruh suara di garis merah.'),daftar);isi()
 }else if(tabKini==='teks'){
  K.append(el('div',{kelas:'pilihan'},el('button',{ikon:'teks',onclick:()=>tambahTeks({jenis:'subtitle',teks:'Tulis di sini'})}),el('button',{ikon:'teks',onclick:()=>tambahTeks({jenis:'judul',teks:'Judul',besar:2.2,y:560,warna:'#ffc52e'})}),el('button',{ikon:'teks',onclick:()=>tambahTeks({jenis:'kartu',nama:'Nama',peran:'Keterangan',x:120,y:760})}),P.teks.some(u=>u.jenis==='logo')?null:el('button',{ikon:'teks',onclick:()=>tambahTeks({jenis:'logo',a:0,b:LAMA,sampaiAkhir:true})})))
  K.querySelectorAll('.pilihan button').forEach((b,i)=>b.append(['Subtitle','Teks besar','Kartu nama','Logo'][i]))
  K.append(el('h3',{gaya:'font-size:13px;margin:16px 0 6px'},'Semua subtitle'),...P.teks.filter(u=>u.jenis==='subtitle').sort((a,b)=>a.a-b.a).map(u=>el('div',{kelas:'bunyi'+(pilih?.id===u.id?' main':''),gaya:'padding:5px;cursor:pointer',onclick:()=>{pilih={jenis:'teks',id:u.id};pergi(u.a+.12);mintaTrek();panelKanan();panelKiri()}},el('small',{gaya:'color:var(--redup);width:44px'},jam(u.a)),el('span',{title:u.teks},u.teks))))
 }else if(tabKini==='transisi'){
  const f=()=>{const o=cariPilih();if(o&&(pilih.jenis==='alih'||pilih.jenis==='gambar')&&P.gambar[0]!==o)return o;return J.slice(1).sort((a,b)=>abs(a.a-t)-abs(b.a-t))[0]?.k};K.append(el('p',{},'Dipasang di sambungan gambar yang paling dekat dengan garis merah.'),kisiTransisi(null,v=>{const k=f();if(!k)return pesan('Belum ada sambungan gambar.');pilih={jenis:'alih',id:k.id};pasangTransisi(k.id,v)}))
 }else if(tabKini==='pc'){
  const pilihBerkas=el('input',{type:'file',multiple:true,accept:'video/*,image/*,audio/*',hidden:true,onchange:e=>unggah([...e.target.files])}),kotak=el('div',{kelas:'jatuh',onclick:()=>pilihBerkas.click()},el('b',{},'Pilih berkas dari PC'),'atau seret ke sini: video, foto, atau suara')
  K.append(kotak,pilihBerkas,el('p',{},'Berkas aslinya tidak diubah. Salinannya masuk ke folder proyek.'));const L=Object.entries(P.sumber).filter(([k,s])=>!/^(film|scene\d+|sambungan-.*)$/.test(k)&&!k.endsWith('-tempel'))
  if(L.length)K.append(el('h3',{gaya:'font-size:13px;margin:16px 0 6px'},'Sudah dimasukkan'),...L.map(([k,s])=>el('div',{kelas:'bunyi'},el('span',{},s.nama||k),el('button',{kelas:'ikon',ikon:'plus',title:'Taruh di jalur gambar','aria-label':'Tambah ke film',onclick:()=>sisipGambar(k)}),P.sumber[k+'-tempel']?el('button',{gaya:'font-size:12px',title:'Taruh di atas gambar film',onclick:()=>tambahTeks({jenis:'foto',kode:k+'-tempel',nama:s.nama})},'Tempel'):null)))
 }else{
  const L=P.teks.filter(u=>u.jenis==='catatan').sort((a,b)=>a.a-b.a);K.append(el('p',{},'Tulis revisi untuk Claude tepat di menitnya. Catatan tidak muncul di video.'),el('button',{ikon:'plus',onclick:catatan,gaya:'margin-bottom:12px'}));K.querySelector('button').append('Catatan di garis merah');K.append(...L.map(u=>el('div',{kelas:'nota',onclick:()=>{pilih={jenis:'teks',id:u.id};pergi(u.a);mintaTrek();panelKanan()}},el('small',{},jam(u.a)),u.teks||'Belum ditulis')))
 }
 K.scrollTop=atas
}
function sisipGambar(k){
 const s=P.sumber[k],T=[0,...J.map(q=>q.b)];let j=0;T.forEach((b,i)=>{if(abs(b-t)<abs(T[j]-t))j=i})
 ubah(p=>ubahGambar(p,q=>{const b={id:idBaru('g'),nama:s.nama||'Tambahan',sumber:k,a:0,b:s.jenis==='foto'?180:s.total,laju:1,zoom:1,x:0,y:0};q.gambar.splice(j,0,b);pilih={jenis:'gambar',id:b.id}}));pergi(J.find(q=>q.k.id===pilih.id).a);pesan('Gambar ditaruh di sambungan terdekat.')
}
async function unggah(L){
 for(const f of L){pesan('Memasukkan '+f.name+'…');try{const r=await minta('/api/unggah?nama='+encodeURIComponent(f.name),f),g=r.gambar
  if(g){ubah(p=>{p.sumber[g.kode]={...g.sumber,nama:g.nama};if(g.tempel)p.sumber[g.kode+'-tempel']=g.tempel});sisipGambar(g.kode)}
  if(r.suara){if(g){await muatBunyi(r.suara.berkas);const a=J.find(q=>q.k.id===pilih.id).a;ubah(p=>{p.suara.push({id:idBaru('s'),jalur:'efek',nama:r.suara.nama,berkas:r.suara.berkas,mulai:bulat(a),a:0,lama:r.suara.total,total:r.suara.total,dasar:1,keras:.6})})}else await sisipBunyi(r.suara,r.suara.total>20?'musik':'efek')}
 }catch(e){pesan(f.name+': '+e.message,true)}}
 if(tabKini==='pc')panelKiri()
}
addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();$('.jatuh')?.classList.add('siap')}});addEventListener('dragleave',()=>$('.jatuh')?.classList.remove('siap'))
addEventListener('drop',e=>{if(e.dataTransfer.files.length){e.preventDefault();$('.jatuh')?.classList.remove('siap');unggah([...e.dataTransfer.files])}})

// ---------- Kotak dialog ----------
const kotak=$('#kotak'),bukaKotak=(...isi)=>{kotak.replaceChildren(...isi);if(!kotak.open)kotak.showModal()}
function tanyaAwal(){bukaKotak(el('h2',{},'Kembali ke film awal?'),el('p',{},'Semua editan di sini dilepas dan film kembali seperti buatan Claude. Editan terakhir tetap disimpan sebagai cadangan.'),el('div',{kelas:'aksi'},el('button',{onclick:()=>kotak.close()},'Tidak jadi'),el('button',{kelas:'bahaya',onclick:async()=>{try{clearTimeout(hSimpan);URUNG.push(JSON.stringify(P));const r=await minta('/api/awal');AWAL=r.awal;P=structuredClone(AWAL);pilih=null;kotak.close();segarkan();pesan('Kembali ke film awal.')}catch(e){pesan(e.message,true)}}},'Kembali ke awal')))}
let hEkspor
function tanyaEkspor(){
 if(main)berhenti();const isi=el('div',{kelas:'mutu'},Object.entries(MUTU).map(([k,m],i)=>el('label',{},el('input',{type:'radio',name:'mutu',value:k,checked:!i}),el('div',{},el('b',{},m.nama),el('small',{},m.untuk)))))
 bukaKotak(el('h2',{},'Ekspor video'),el('p',{},'Panjang '+jam(LAMA)+', 60 gambar per detik.'),isi,el('div',{kelas:'aksi'},el('button',{onclick:()=>kotak.close()},'Tutup'),el('button',{kelas:'utama',onclick:async()=>{try{clearTimeout(hSimpan);await minta('/api/proyek',P,'PUT');$('#simpan').textContent='Tersimpan otomatis';await minta('/api/ekspor',{mutu:isi.querySelector(':checked').value});pantau()}catch(e){pesan(e.message,true)}}},'Mulai')))
}
async function pantau(){
 clearTimeout(hEkspor);const k=await (await fetch('/api/ekspor')).json()
 if(k.jalan){if(!kotak.querySelector('progress'))bukaKotak(el('h2',{},'Membuat video…'),el('p',{id:'sisa'},'Sedang mulai'),el('progress',{max:1,value:0}),el('p',{gaya:'margin-top:12px'},'Jangan tutup jendela ini sampai selesai.'),el('div',{kelas:'aksi'},el('button',{onclick:()=>minta('/api/batal')},'Batalkan')));kotak.querySelector('progress').value=k.maju;$('#sisa').textContent=round(k.maju*100)+'% selesai';hEkspor=setTimeout(pantau,900);return}
 if(k.hasil)bukaKotak(el('h2',{},'Videonya sudah jadi'),el('p',{},k.nama+', '+(k.besar/1e6).toFixed(0)+' MB'),el('div',{kelas:'aksi'},el('button',{onclick:()=>kotak.close()},'Tutup'),el('button',{onclick:()=>minta('/api/folder').catch(e=>pesan(e.message,true))},'Buka folder'),el('button',{kelas:'utama',onclick:()=>minta('/api/putar').catch(e=>pesan(e.message,true))},'Putar video')))
 else if(k.pesan)bukaKotak(el('h2',{},k.pesan==='Dibatalkan'?'Ekspor dibatalkan':'Ekspor gagal'),el('p',{},k.pesan==='Dibatalkan'?'Tidak ada video yang dibuat.':k.pesan),el('div',{kelas:'aksi'},el('button',{onclick:()=>kotak.close()},'Tutup')))
}
kotak.addEventListener('cancel',e=>{if(kotak.querySelector('progress'))e.preventDefault()})

// ---------- Tombol ----------
const saklar=()=>{$('#ikat').setAttribute('aria-pressed',ikat);$('#magnet').setAttribute('aria-pressed',magnet)}
const penuh=()=>document.fullscreenElement?document.exitFullscreen():$('#layar').requestFullscreen()
Object.entries({putar,urung:()=>kembali(URUNG,ULANG),ulang:()=>kembali(ULANG,URUNG),potong,hapus,ganda:gandakan,catat:catatan,keawalfilm:()=>pergi(0),mundur:()=>pergi((floor(t*FPS+1e-3)-1)/FPS+1e-4),maju:()=>pergi((floor(t*FPS+1e-3)+1)/FPS+1e-4),penuh,ikat:()=>{ikat=!ikat;saklar();pesan(ikat?'Suara dan teks ikut gambar.':'Suara dan teks diam di tempat.')},magnet:()=>{magnet=!magnet;saklar()},muat:()=>besarkan(paling(),0),kecil:()=>besarkan(pps/1.4),lebar:()=>besarkan(pps*1.4),keawal:tanyaAwal,ekspor:tanyaEkspor}).forEach(([i,f])=>{$('#'+i).onclick=e=>{f();e.currentTarget.blur()}})
$('#besar').oninput=e=>besarkan(paling()*(420/paling())**(e.target.value/100))
document.addEventListener('fullscreenchange',()=>{const p=!!document.fullscreenElement;kanvas.width=p?1920:1280;kanvas.height=p?1080:720;tampilBila()})
addEventListener('keydown',e=>{
 if(kotak.open||/^(TEXTAREA|SELECT)$/.test(e.target.tagName)||(e.target.tagName==='INPUT'&&e.target.type!=='range'))return
 const k=e.key.toLowerCase(),f=e.ctrlKey||e.metaKey?{z:()=>kembali(e.shiftKey?ULANG:URUNG,e.shiftKey?URUNG:ULANG),y:()=>kembali(ULANG,URUNG),d:gandakan,s:()=>{}}[k]:{' ':putar,s:potong,delete:hapus,backspace:hapus,n:catatan,f:penuh,home:()=>pergi(0),end:()=>pergi(LAMA-.05),arrowleft:()=>pergi((floor(t*FPS+1e-3)-(e.shiftKey?60:1))/FPS+1e-4),arrowright:()=>pergi((floor(t*FPS+1e-3)+(e.shiftKey?60:1))/FPS+1e-4),'+':()=>besarkan(pps*1.4),'=':()=>besarkan(pps*1.4),'-':()=>besarkan(pps/1.4),escape:()=>{pilih=null;gambarTrek();panelKanan();tampilBila()}}[k]
 if(f){e.preventDefault();f()}
})
addEventListener('resize',()=>{if(P){gambarMistar()}})
addEventListener('beforeunload',e=>{if($('#simpan').textContent==='Menyimpan…')e.preventDefault()})

// ---------- Mulai ----------
new EventSource('/hidup')
try{
 const [d]=await Promise.all([fetch('/api/proyek').then(r=>r.json()),(async()=>{const im=new Image;im.src='/bahan/logo-2d.png';await im.decode();pasangLogo(im)})()])
 AWAL=d.awal;P=d.saya||structuredClone(d.awal);PUSTAKA=d.pustaka;MUTU=d.mutu;EPISODE=d.episode;$('#judul').textContent=P.judul;document.title=P.judul+' - Editor Film Baget'
 for(const j of Object.keys(JALUR))P.jalur[j]??={keras:1}
 J=jadwal(P);LAMA=lamaFilm(P);pps=max(paling(),26);$('#besar').value=String(100*Math.log(pps/paling())/Math.log(420/paling()));saklar();panelKiri();panelKanan();gambarTrek();$('#panjang').textContent=jam(LAMA);$('#urung').disabled=$('#ulang').disabled=true;$('#simpan').textContent=d.saya?'Lanjut dari editan terakhir':'Film awal, belum diedit'
 tampil(0);await Promise.all([...new Set(P.suara.map(s=>s.berkas))].map(muatBunyi));mintaTrek();siapkanDiam()
 if((await (await fetch('/api/ekspor')).json()).jalan)pantau()
}catch(e){console.error(e);$('#tunggu').textContent='Film gagal dimuat: '+e.message}
// Untuk pemeriksaan otomatis.
window.EDITOR={get P(){return P},get t(){return t},get J(){return J},get main(){return main},get diam(){return [DIAM.size,antreDiam.length]},pergi,putar,lukis,waktuKini,AC,VID}
