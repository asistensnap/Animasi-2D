// 4 thumbnail. R=2 -> 3840 x 2160 (ukuran resmi YouTube), R=1 -> pratinjau. R=2 node Film/mesin/thumbnail/susun4k.mjs [1 2 3 4]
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
const P=f=>loadImage(K+'tajam/'+f+'.png'),L=f=>loadImage('Film/latar-anime/'+f+'.jpg')
const buat={
 1:async c=>{
  sinar(c,1420,430,22,'#ff9a08','#ffd324',.08);cahaya(c,1420,420,640,'255,255,225',.95)
  c.save();c.beginPath();c.moveTo(0,0);c.lineTo(1000,0);c.lineTo(900,H);c.lineTo(0,H);c.clip();kabur(c,0,'saturate(1.16) contrast(1.06) brightness(1.07)');const z=1.13;c.translate(960,0);c.scale(-1,1);c.drawImage(await P('yati-3d'),-(W*z-1010)+560,-40,W*z,H*z);c.restore()
  c.save();bayang(c,'rgba(0,0,0,.55)',26);c.strokeStyle='#fff';c.lineWidth=20;c.beginPath();c.moveTo(1002,-20);c.lineTo(898,H+20);c.stroke();c.restore()
  tempel(c,await P('yati-kaget-bersih'),1420,40,1960,{tepi:11});gelapkan(c,700,H,.78)
  lencana(c,'3D',140,112,214,150,'#2468dc',-.06);lencana(c,'2D',1782,112,214,150,'#e4201b',.06)
  const y=986,a=tulis(c,'KOK GUA',50,y,100,{lebar:735,putar:-.012});tulis(c,'BEGINI?!',832,y-6,100,{lebar:845,warna:KUNING,putar:-.012})
 },
 2:async c=>{
  sinar(c,960,520,26,'#8e0f2c','#b3173a',.05);cahaya(c,960,560,900,'255,196,80',.95);cahaya(c,960,560,460,'255,244,190',.8)
  const o={tepi:8};tempel(c,await P('joko-antre-2'),1262,300,1560,o);tempel(c,await P('alin-antre'),668,330,1420,o)
  tempel(c,await P('darmo-antre'),1772,262,1600,o);tempel(c,await P('joni-antre'),118,268,1640,o)
  tempel(c,await P('samsul-antre'),402,372,1470,o);tempel(c,await P('oneng-antre'),1498,420,1480,o);tempel(c,await P('yati-marah'),950,334,1760,{tepi:11,sinar:'#ffe37a'})
  gelapkan(c,300,0,.80,'46,0,18');gelapkan(c,880,H,.55,'30,0,14')
  const y=222;tulis(c,'CUMA',60,y,100,{lebar:430});bintang(c,648,146,128,14,['#ff5a3c','#d40f16'],.1);tulis(c,'1',646,y+14,235,{warna:KUNING,huruf:'Rockwell Extra Bold',rata:'tengah',goyang:0,garis:.13,tebal:.05});tulis(c,'YANG KEPILIH!',806,y,100,{lebar:1052})
 },
 3:async c=>{
  kabur(c,8,'saturate(1.35) brightness(1.08)');c.drawImage(await L('set-gerbang-kosong'),-430,-330,W*1.5,H*1.5);c.filter='none';cahaya(c,690,430,760,'255,170,195',.62)
  tempel(c,await P('nara-hati-bersih'),955,200,1700,{tepi:9});tempel(c,await P('adit-bunga'),405,112,1800,{tepi:9});tempel(c,await P('tanaman-bersih'),1560,58,1560,{tepi:9})
  gelapkan(c,720,H,.72)
  lingkar(c,1487,528,232,112,20);panah(c,1165,92,1312,372,38,-.24)
  const y=986;tulis(c,'ADA YANG',46,y,100,{lebar:690,putar:-.012});tulis(c,'NGINTIP!',790,y-6,100,{lebar:905,warna:KUNING,putar:-.012})
 },
 4:async c=>{
  kabur(c,4,'saturate(1.2) brightness(.92)');c.drawImage(await L('set-malam-bangku-asli'),-150,-140,W*1.25,H*1.25);c.filter='none';c.fillStyle='rgba(12,22,70,.42)';c.fillRect(0,0,W,H);cahaya(c,1420,380,820,'255,190,90',.75)
  const kal=await L('kalender-dicoret'),w=960,h=640;c.save();c.translate(520,372);c.rotate(-.06);c.save();bayang(c,'rgba(0,0,0,.7)',50,0,20);c.fillStyle='#fff';c.fillRect(-w/2,-h/2,w,h);c.restore();c.drawImage(kal,640,280,1480,980,-w/2+12,-h/2+12,w-24,h-24);c.restore()
  gelapkan(c,430,H,.94,'5,7,30');tempel(c,await P('yati-sedih-bersih'),1405,62,1960,{tepi:10,sinar:'#ffc35c'});gelapkan(c,860,H,.55,'5,7,30')
  tulis(c,'6 BULAN',62,838,100,{huruf:SEDIH,lebar:880,warna:KUNING,goyang:0,putar:-.02,garis:.15});tulis(c,'DIA NUNGGU',66,1012,100,{huruf:SEDIH,lebar:880,goyang:0,putar:-.02,garis:.17})
 },
 5:async c=>{ // post YouTube, persegi: W=1080 R=2 node Film/mesin/thumbnail/susun4k.mjs 5
  const s=.705,u=1920*1.13*s;sinar(c,815,330,22,'#ff9a08','#ffd324',.08);cahaya(c,815,330,430,'255,255,225',.95)
  c.save();c.beginPath();c.moveTo(0,0);c.lineTo(632,0);c.lineTo(520,H);c.lineTo(0,H);c.clip();kabur(c,0,'saturate(1.16) contrast(1.06) brightness(1.07)');c.translate(196+(1559.6-409)*s,0);c.scale(-1,1);c.drawImage(await P('yati-3d'),0,-6,u,u*9/16);c.restore()
  c.save();bayang(c,'rgba(0,0,0,.55)',22);c.strokeStyle='#fff';c.lineWidth=16;c.beginPath();c.moveTo(634,-20);c.lineTo(518,H+20);c.stroke();c.restore()
  tempel(c,await P('yati-kaget-bersih'),816,72,1290,{tepi:9})
  c.save();bayang(c,'rgba(0,0,0,.6)',30,0,-6);c.beginPath();c.moveTo(-20,806);c.lineTo(W+20,770);c.lineTo(W+20,H+20);c.lineTo(-20,H+20);c.closePath();const g=c.createLinearGradient(0,780,0,H);g.addColorStop(0,'#c5122a');g.addColorStop(1,'#6d0a22');c.fillStyle=g;c.fill();c.shadowColor='transparent';c.strokeStyle='#fff';c.lineWidth=12;c.stroke();c.restore()
  lencana(c,'3D',492,96,176,124,'#2468dc',-.06);lencana(c,'2D',742,96,176,124,'#e4201b',.06)
  tulis(c,'GANG HOLIWUD',W/2,886,100,{lebar:500,rata:'tengah',putar:-.02,goyang:.6});tulis(c,'UDAH TAYANG!',W/2,1036,100,{lebar:960,warna:KUNING,rata:'tengah',putar:-.02})
 }
}
const mau=process.argv.slice(2).map(Number);for(const n of mau.length?mau:[1,2,3,4]){const [k,c]=kanvas();await buat[n](c);fs.writeFileSync(K+(R>1?'besar-':'kecil-')+n+'.png',k.toBuffer('image/png'));console.log(n,k.width+'x'+k.height)}
