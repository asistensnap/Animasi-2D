// Transisi antar potongan gambar. Berkas ini hanya memakai kanvas, jadi editor di browser dan penyusun video memakai kode yang sama.
// Semua transisi berpusat tepat di potongan: u=0 awal, u=.5 titik potong, u=1 selesai. Mulai dan berhentinya selalu pelan.
// A = gambar sebelum potongan, B = gambar sesudahnya. Keduanya 1920 x 1080.
const {min,max,abs,hypot}=Math
const W=1920,H=1080
const sat=x=>min(1,max(0,x)),lerp=(a,b,t)=>a+(b-a)*t
export const licin=u=>{u=sat(u);return u*u*u*(u*(u*6-15)+10)}
// lama = detik yang dipakai bila tidak diatur sendiri.
export const TRANSISI={
 potong:{nama:'Potong biasa',lama:0},
 halus:{nama:'Larut halus',lama:.24},
 geser:{nama:'Sapuan ke kiri',lama:.60},
 geserkanan:{nama:'Sapuan ke kanan',lama:.60},
 tembus:{nama:'Lingkaran membuka',lama:.60},
 panel:{nama:'Panel warna Baget',lama:.80},
 gelap:{nama:'Lewat gelap',lama:.80},
 putih:{nama:'Lewat putih',lama:.60}
}
// Dua gambar tidak pernah ditumpuk tembus pandang dan tidak dikaburkan, supaya setiap bingkai tetap tajam.
// Garis miring menyapu layar. Gambar lama dan baru ikut bergeser sedikit saja, jadi terasa licin tanpa buram.
function geser(c,u,A,B,arah){
 const e=licin(u),miring=150,jalan=150,x=arah>0?lerp(W+miring,-miring,e):lerp(-miring,W+miring,e)
 c.imageSmoothingQuality='high'
 // Geseran dibatasi oleh letak garisnya, jadi tepi kosong tidak pernah terlihat.
 const sisaA=arah>0?W-x-miring:x-miring,sisaB=arah>0?x-miring:W-x-miring
 c.drawImage(A,-arah*min(jalan*e,max(0,sisaA)),0,W,H)
 // Gambar baru datang dari sisi yang disapu dan berhenti tepat di tempatnya.
 c.save();c.beginPath();c.moveTo(x+miring,-2);c.lineTo(x-miring,H+2);c.lineTo(arah>0?W+2:-2,H+2);c.lineTo(arah>0?W+2:-2,-2);c.closePath();c.clip()
 const m=arah*min(jalan*(1-e),max(0,sisaB));c.drawImage(B,m,0,W,H);c.restore()
 // Bayangan tipis di tepi supaya gambar baru terasa berada di atas.
 const d=arah>0?-1:1,g=c.createLinearGradient(x,H/2,x+d*70,H/2+d*70*miring*2/H);g.addColorStop(0,'rgba(20,12,8,.34)');g.addColorStop(1,'rgba(20,12,8,0)');c.fillStyle=g
 c.beginPath();c.moveTo(x+miring,-2);c.lineTo(x-miring,H+2);c.lineTo(x-miring+d*90,H+2);c.lineTo(x+miring+d*90,-2);c.closePath();c.fill()
}
// Lingkaran membuka dari tengah gambar. Gambar lama maju sedikit, gambar baru mundur sedikit ke ukuran aslinya.
function tembus(c,u,A,B){
 const e=licin(u),X=W/2,Y=H*.46,r=e*hypot(W/2,H*.54)*1.04,taruh=(im,s)=>c.drawImage(im,X-X*s,Y-Y*s,W*s,H*s)
 c.imageSmoothingQuality='high';taruh(A,1+.07*e);if(r<=1)return
 c.save();c.beginPath();c.arc(X,Y,r,0,7);c.clip();taruh(B,1+.07*(1-e));c.restore()
 c.lineWidth=14*(1-e)+2;c.strokeStyle='#ffc52e';c.beginPath();c.arc(X,Y,r,0,7);c.stroke()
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
