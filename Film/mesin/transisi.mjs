// Transisi antar potongan gambar. Berkas ini hanya memakai kanvas, jadi editor di browser dan penyusun video memakai kode yang sama.
// Semua transisi berpusat tepat di potongan: u=0 awal, u=.5 titik potong, u=1 selesai. Mulai dan berhentinya selalu pelan.
// A = gambar sebelum potongan, B = gambar sesudahnya. Keduanya 1920 x 1080.
const {sin,PI,min,max,abs,floor}=Math
const W=1920,H=1080
let buat=(w,h)=>new OffscreenCanvas(w,h)
export const pasangKanvas=f=>{buat=f}
const sat=x=>min(1,max(0,x)),lerp=(a,b,t)=>a+(b-a)*t
export const licin=u=>{u=sat(u);return u*u*u*(u*(u*6-15)+10)}
// lama = detik yang dipakai bila tidak diatur sendiri.
export const TRANSISI={
 potong:{nama:'Potong biasa',lama:0},
 halus:{nama:'Larut halus',lama:.24},
 geser:{nama:'Geser ke kiri',lama:.70},
 geserkanan:{nama:'Geser ke kanan',lama:.70},
 tembus:{nama:'Zoom menembus',lama:.64},
 panel:{nama:'Panel warna Baget',lama:.90},
 gelap:{nama:'Lewat gelap',lama:.80},
 putih:{nama:'Lewat putih',lama:.60}
}
const simpan={},kanvas=(n,w,h)=>{const k=simpan[n];if(k&&k.width===w&&k.height===h)return k;return simpan[n]=buat(w,h)}
const rata=(c,n,gambar)=>{for(let i=0;i<n;i++){c.globalAlpha=1/(i+1);gambar(n>1?i/(n-1)-.5:0)}c.globalAlpha=1}
// Dua gambar disambung menjadi satu gambar panjang dengan sambungan yang membaur, lalu kamera bergeser di atasnya.
function geser(c,u,A,B,arah){
 const F=300,L=2*W-F,d=u=>licin(u)*(W-F),v=abs(d(u+.012)-d(u-.012)),n=min(18,1+floor(v/9)),kecil=max(1,min(14,v/n*1.4))
 const b=kanvas('b',W/2,H/2),g=b.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(B,0,0,W/2,H/2);g.globalCompositeOperation='destination-in'
 const p=g.createLinearGradient(arah>0?0:W/2,0,arah>0?F/2:W/2-F/2,0);p.addColorStop(0,'rgba(0,0,0,0)');p.addColorStop(.5,'rgba(0,0,0,.5)');p.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=p;g.fillRect(0,0,W/2,H/2)
 // Saat hampir diam gambar diambil utuh supaya tetap tajam.
 const s=kanvas('s',L,H),q=s.getContext('2d'),xa=arah>0?0:W-F,xb=arah>0?W-F:0
 q.drawImage(A,xa,0,W,H)
 if(u>.5){const t=kanvas('t',W,H),r=t.getContext('2d');r.globalCompositeOperation='copy';r.drawImage(B,0,0,W,H);r.globalCompositeOperation='destination-in';const z=r.createLinearGradient(arah>0?0:W,0,arah>0?F:W-F,0);z.addColorStop(0,'rgba(0,0,0,0)');z.addColorStop(.5,'rgba(0,0,0,.5)');z.addColorStop(1,'rgba(0,0,0,1)');r.fillStyle=z;r.fillRect(0,0,W,H);q.drawImage(t,xb,0)}
 else q.drawImage(b,xb,0,W,H)
 let im=s
 if(kecil>2){const w=max(64,(L/kecil)|0),k=kanvas('k'+w,w,H/2),r=k.getContext('2d');r.imageSmoothingQuality='high';r.drawImage(s,0,0,w,H/2);im=k}
 c.imageSmoothingQuality=n>4?'low':'high'
 rata(c,n,f=>{const x=d(u+f*.024);c.drawImage(im,arah>0?-x:x-(W-F),0,L,H)})
}
// Kamera maju terus: gambar lama membesar sampai lewat, gambar baru muncul dari dalamnya.
function tembus(c,u,A,B){
 const e=q=>licin(q),n=min(14,2+floor(abs(e(u+.012)-e(u-.012))*160)),a=licin((u-.22)/.56),X=W/2,Y=H*.47
 const taruh=(im,s)=>c.drawImage(im,X-X*s,Y-Y*s,W*s,H*s)
 // Tepi gambar baru dicerminkan, jadi tidak pernah ada tepi kosong.
 const cermin=(im,s)=>{if(s<.999)for(const [i,j] of [[-1,0],[1,0],[0,-1],[0,1]]){c.save();c.translate(X-X*s+(i>0?2*W*s:0),Y-Y*s+(j>0?2*H*s:0));c.scale(i?-s:s,j?-s:s);c.drawImage(im,0,0,W,H);c.restore()}taruh(im,s)}
 c.imageSmoothingQuality=n>4?'low':'high'
 rata(c,n,f=>taruh(A,lerp(1,1.42,e(u+f*.024))))
 if(a>0){const k=kanvas('z',W,H),r=k.getContext('2d'),asli=c;c=r;r.setTransform(1,0,0,1,0,0);r.imageSmoothingQuality=n>4?'low':'high';rata(r,n,f=>cermin(B,lerp(.86,1,e(u+f*.024))));c=asli;c.globalAlpha=a;c.drawImage(k,0,0,W,H);c.globalAlpha=1}
}
function panel(c,u,A,B){
 c.drawImage(u<.5?A:B,0,0,W,H);const warna=['#ffffff','#ffc52e','#18244f'],miring=260,n=warna.length
 warna.forEach((w,i)=>{const d=i*.055,x=q=>lerp(-miring-40,W+miring+40,licin(q)),x1=x((u-d)/.44),x0=x((u-.50-(n-1-i)*.03)/.44);if(x1<=x0)return;c.fillStyle=w;c.beginPath();c.moveTo(x0+miring,-10);c.lineTo(x1+miring,-10);c.lineTo(x1-miring,H+10);c.lineTo(x0-miring,H+10);c.closePath();c.fill()})
}
// Dipanggil dengan kanvas berukuran nalar 1920 x 1080 (boleh sudah diperkecil dengan scale).
export function gambarTransisi(c,jenis,u,A,B){
 c.save()
 if(jenis==='geser')geser(c,u,A,B,1)
 else if(jenis==='geserkanan')geser(c,u,A,B,-1)
 else if(jenis==='tembus')tembus(c,u,A,B)
 else if(jenis==='panel')panel(c,u,A,B)
 else if(jenis==='gelap'||jenis==='putih'){c.drawImage(u<.5?A:B,0,0,W,H);c.globalAlpha=1-abs(licin(u)-.5)*2;c.fillStyle=jenis==='gelap'?'#000':'#fffdf4';c.fillRect(0,0,W,H)}
 else if(jenis==='halus'){c.drawImage(A,0,0,W,H);c.globalAlpha=licin(u);c.drawImage(B,0,0,W,H)}
 else c.drawImage(u<.5?A:B,0,0,W,H)
 c.restore()
}
