// Thumbnail gaya adegan penuh + balon percakapan (disetujui pemilik film, 29 Desember 2026).
// Gambarnya satu adegan utuh dari Flow (2K, 16:9) di K/baru/. R=1 pratinjau, R=2 hasil 3840 x 2160.
// K=.runtime/kerja/thumbnail-<film>/ R=2 node .runtime/kerja/thumbnail-<film>/adegan-balon.mjs 1 2 3
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import '../../../scripts/local-env.mjs'
const {createCanvas,loadImage}=await import(pathToFileURL(path.resolve('Film/mesin/adegan.mjs')).href)
const R=Number(process.env.R||1),K=process.env.K||'.runtime/kerja/thumbnail/',W=Number(process.env.W||1920),H=1080,PI=Math.PI,{sin,cos,min,max,round,ceil}=Math
const kanvas=(w=W,h=H,r=R)=>{const k=createCanvas(ceil(w*r),ceil(h*r)),c=k.getContext('2d');c.imageSmoothingQuality='high';c.scale(r,r);return [k,c]}
const kabur=(c,px,tambah='')=>{c.filter=(px?`blur(${px*R}px) `:'')+tambah||'none'}
const bayang=(c,warna,b,x=0,y=0)=>{c.shadowColor=warna;c.shadowBlur=b*R;c.shadowOffsetX=x*R;c.shadowOffsetY=y*R}
// Tokoh dengan garis tepi putih seperti stiker. x = tengah, y = puncak, t = tinggi seluruh gambar
function tempel(c,im,x,y,t,{tepi=9,sinar=null}={}){
 const w=im.width*t/im.height,X=x-w/2,m=60,h=min(t,H-y+40),L=(warna,r)=>{const [k,g]=kanvas(w+2*m,h+2*m,r);g.drawImage(im,m,m,w,t);g.globalCompositeOperation='source-in';g.fillStyle=warna;g.fillRect(0,0,w+2*m,h+2*m);return k},taruh=(k,dx=0,dy=0)=>c.drawImage(k,X-m+dx,y-m+dy,w+2*m,h+2*m)
 const halus=(warna,b,kuat,n,dx=0,dy=0)=>{const [q,g]=kanvas(w+2*m+300,h+2*m+300,.25);g.filter=`blur(${b*.25}px)`;for(let i=0;i<n;i++)g.drawImage(L(warna,.25),150,150,w+2*m,h+2*m);c.save();c.globalAlpha=kuat;c.drawImage(q,X-m-150+dx,y-m-150+dy,w+2*m+300,h+2*m+300);c.restore()}
 if(sinar)halus(sinar,34,1,3);halus('#08030f',14,.62,1,12,18)
 const q=L('#fff',R);for(let i=0;i<36;i++)taruh(q,tepi*cos(i*PI/18),tepi*sin(i*PI/18));c.drawImage(im,X,y,w,t)
}
const sinar=(c,x,y,n,a,b,putar=0)=>{c.fillStyle=a;c.fillRect(0,0,W,H);c.fillStyle=b;for(let i=0;i<n;i++){const u=putar+i*2*PI/n;c.beginPath();c.moveTo(x,y);c.lineTo(x+2600*cos(u),y+2600*sin(u));c.lineTo(x+2600*cos(u+PI/n),y+2600*sin(u+PI/n));c.fill()}}
const cahaya=(c,x,y,r,rgb,k)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${k})`);g.addColorStop(.5,`rgba(${rgb},${k*.4})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
const gelapkan=(c,y0,y1,k,rgb='8,4,20')=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,`rgba(${rgb},0)`);g.addColorStop(1,`rgba(${rgb},${k})`);c.fillStyle=g;c.fillRect(0,min(y0,y1),W,Math.abs(y1-y0))}
const PUTIH=['#ffffff','#ffffff','#cfd8f2'],KUNING=['#fffbb0','#ffe312','#ff9d00'],MERAH=['#ff8a6a','#ff2f22','#c00810']
const LUCU='Gill Sans Ultra Bold Condensed',SEDIH='Tw Cen MT Condensed Extra Bold'
// Tulisan: tiap huruf boleh sedikit miring dan naik turun (goyang), punya tebal di bawah, garis gelap, dan isi gradasi. Mengembalikan lebar.
function tulis(c,teks,x,y,u,{warna=PUTIH,huruf=LUCU,lebar=0,goyang=1,putar=0,tebal=.075,garis=.17,rapat=0,rata='kiri',tepi='#150a24',luar=null}={}){
 const F=v=>`${v}px "${huruf}"`;c.save();c.font=F(u);const ukur=()=>[...teks].map((h,i)=>c.measureText(teks.slice(0,i+1)).width-c.measureText(h).width+i*rapat*u);let X=ukur(),T=c.measureText(teks).width+(teks.length-1)*rapat*u
 if(lebar){u*=lebar/T;c.font=F(u);X=ukur();T=c.measureText(teks).width+(teks.length-1)*rapat*u}
 c.translate(x-(rata==='tengah'?T/2:rata==='kanan'?T:0),y);c.rotate(putar);c.lineJoin='round';c.miterLimit=2
 const A=[-.035,.028,-.018,.034,-.028,.02,-.03],Y=[0,-.022,.012,-.016,.02,-.012,.008],tiap=f=>[...teks].forEach((h,i)=>{if(h===' ')return;const l=c.measureText(h).width;c.save();c.translate(X[i]+l/2,Y[i%7]*u*goyang);c.rotate(A[i%7]*goyang);c.translate(-l/2,0);f(h);c.restore()})
 const d=tebal*u;c.save();bayang(c,'rgba(0,0,0,.55)',u*.10,0,u*.05);c.strokeStyle=luar||tepi;c.lineWidth=u*(garis+(luar?.10:0));c.translate(0,d);tiap(h=>c.strokeText(h,0,0));c.restore()
 if(luar){c.strokeStyle=luar;c.lineWidth=u*(garis+.10);for(let i=0;i<=8;i++){c.save();c.translate(0,d*i/8);tiap(h=>c.strokeText(h,0,0));c.restore()}}
 c.strokeStyle=c.fillStyle=tepi;c.lineWidth=u*garis;for(let i=0;i<=10;i++){c.save();c.translate(0,d*i/10);tiap(h=>c.strokeText(h,0,0));c.restore()}
 const t=c.measureText('H').actualBoundingBoxAscent,g=c.createLinearGradient(0,-t,0,0);g.addColorStop(0,warna[0]);g.addColorStop(.42,warna[1]);g.addColorStop(1,warna[2]);tiap(h=>{c.fillStyle=g;c.fillText(h,0,0)})
 c.restore();return T
}
function lencana(c,t,x,y,w,h,isi,putar=0){c.save();c.translate(x,y);c.rotate(putar);c.save();bayang(c,'rgba(0,0,0,.5)',18,0,8);c.beginPath();c.roundRect(-w/2,-h/2,w,h,28);c.fillStyle='#fff';c.fill();c.restore();c.beginPath();c.roundRect(-w/2+9,-h/2+9,w-18,h-18,20);c.fillStyle=isi;c.fill();c.font=`${h*.80}px "${LUCU}"`;const m=c.measureText(t);c.fillStyle='#fff';c.fillText(t,-m.width/2,m.actualBoundingBoxAscent/2);c.restore()}
const lingkar=(c,x,y,rx,ry,w=17)=>{c.save();c.translate(x,y);c.rotate(-.05);bayang(c,'rgba(0,0,0,.45)',16,0,6);for(const [warna,l] of [['#fff',w*1.8],['#f0140f',w]]){c.strokeStyle=warna;c.lineWidth=l;c.beginPath();c.ellipse(0,0,rx,ry,0,0,2*PI);c.stroke();c.shadowColor='transparent'}c.restore()}
function panah(c,x0,y0,x1,y1,l=34,lengkung=.18){
 const dx=x1-x0,dy=y1-y0,mx=(x0+x1)/2-dy*lengkung,my=(y0+y1)/2+dx*lengkung,a=Math.atan2(y1-my,x1-mx),k=l*2.1,bx=x1-k*.9*cos(a),by=y1-k*.9*sin(a);c.save();c.lineJoin=c.lineCap='round';bayang(c,'rgba(0,0,0,.5)',16,0,6)
 for(const [w,t] of [['#fff',13],['#f0140f',0]]){c.strokeStyle=c.fillStyle=w;c.lineWidth=l+t*2;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx,my,bx,by);c.stroke();c.beginPath();c.moveTo(x1,y1);c.lineTo(x1-k*1.25*cos(a-.55),y1-k*1.25*sin(a-.55));c.lineTo(x1-k*1.25*cos(a+.55),y1-k*1.25*sin(a+.55));c.closePath();c.lineWidth=t*2+4;c.stroke();c.fill();c.shadowColor='transparent'}c.restore()}
function bintang(c,x,y,r,n,isi,putar=0){const B=(k,w)=>{c.beginPath();for(let i=0;i<n*2;i++){const q=(i%2?.80:1)*r*k,u=putar+i*PI/n;c[i?'lineTo':'moveTo'](x+q*cos(u),y+q*sin(u))}c.closePath();c.fillStyle=w;c.fill()};c.save();c.lineJoin='round';bayang(c,'rgba(0,0,0,.5)',20,0,8);B(1.09,'#fff');c.shadowColor='transparent';const g=c.createRadialGradient(x,y-r*.2,0,x,y,r);g.addColorStop(0,isi[0]);g.addColorStop(1,isi[1]);B(1,g);c.restore()}
const HUR='Berlin Sans FB Demi',IM=async f=>loadImage(K+'baru/'+f)
// gambar penuh: sx,sy,sw = bagian gambar 2752x1536 yang dipakai (tinggi mengikuti 16:9)
const penuh=(c,im,sx,sy,sw)=>c.drawImage(im,sx,sy,sw,sw*9/16,0,0,W,H)
// balon percakapan komik: kotak bulat, ekor ke mulut, teks beberapa baris, kata merah diapit *...*
function balon(c,x,y,w,h,ekor,baris,u,{isi='#fff',teks='#111',putar=0,lebarEkor=54,mulai=.5}={}){
 const bentuk=()=>{c.beginPath();for(let i=0;i<=72;i++){const a=i*PI/36,q=t=>Math.sign(t)*Math.abs(t)**.62;c[i?'lineTo':'moveTo'](x+q(cos(a))*w/2,y+q(sin(a))*h/2)}c.closePath()}
 const ek=()=>{const [ex,ey]=ekor,a=Math.atan2(ey-y,ex-x),px=x+cos(a)*w*.30,py=y+sin(a)*h*.30,nx=-sin(a),ny=cos(a);c.beginPath();c.moveTo(px+nx*lebarEkor,py+ny*lebarEkor);c.quadraticCurveTo((px+ex)/2+nx*lebarEkor*.35,(py+ey)/2+ny*lebarEkor*.35,ex,ey);c.quadraticCurveTo((px+ex)/2-nx*lebarEkor*.5,(py+ey)/2-ny*lebarEkor*.5,px-nx*lebarEkor,py-ny*lebarEkor);c.closePath()}
 c.save();c.lineJoin='round';c.save();bayang(c,'rgba(0,0,0,.45)',22,0,10);c.fillStyle='#111';c.strokeStyle='#111';c.lineWidth=18;for(const f of [bentuk,ek]){f();c.fill();c.stroke()}c.restore()
 c.fillStyle=isi;for(const f of [bentuk,ek]){f();c.fill()}
 c.textAlign='left';c.textBaseline='middle';const t=u*1.02,y0=y-(baris.length-1)*t/2
 baris.forEach((b,i)=>{c.font=`${u}px "${HUR}"`;const pot=b.split('*'),L=pot.map(p=>c.measureText(p).width),n=L.reduce((a,b)=>a+b,0);let q=x-n/2;pot.forEach((p,j)=>{c.fillStyle=j%2?'#e3120b':teks;c.fillText(p,q,y0+i*t);q+=L[j]})});c.restore()}
// layar HP di atas gambar: empat sudut lurus
function layar(c,x,y,w,h,putar,isi){c.save();c.translate(x+w/2,y+h/2);c.rotate(putar);c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip();c.textAlign='center';c.textBaseline='middle';isi(c,w,h);c.restore()}
const cek=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle='#17b65b';c.fill();c.strokeStyle='#fff';c.lineWidth=r*.28;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-r*.45,y);c.lineTo(x-r*.1,y+r*.38);c.lineTo(x+r*.5,y-r*.35);c.stroke()}
// CONTOH susunan. Salin berkas ini ke folder kerja film (.runtime/kerja/thumbnail-<film>/), lalu ganti isi buat.
// Angka: titik di gambar 1920 x 1080. Ekor balon menunjuk mulut yang bicara dan tidak menutupi muka siapa pun.
const buat={
 1:async c=>{penuh(c,await IM('1.png'),10,0,2731);gelapkan(c,800,H,.75,'24,8,4')
  balon(c,300,112,540,186,[455,262],['KALIMAT','*PENASARAN?!*'],66)
  tulis(c,'KATA',46,1000,100,{lebar:560,putar:-.012});tulis(c,'BESAR!',640,994,100,{lebar:560,warna:KUNING,putar:-.012})
  layar(c,1356,604,146,282,0,(c,w,h)=>{cek(c,0,-h*.22,34);c.fillStyle='#0b1a3c';c.font='700 26px Bahnschrift';c.fillText('BUKTI',0,h*.05)})}
}
for(const n of process.argv.slice(2).map(Number)){const [k,c]=kanvas();await buat[n](c);fs.writeFileSync(K+'baru/'+(R>1?'besar-':'kecil-')+n+'.png',k.toBuffer('image/png'));console.log(n,k.width)}
process.exit(0)
