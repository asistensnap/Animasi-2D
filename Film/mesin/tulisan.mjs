// Tulisan di atas gambar: subtitle, kartu nama, dan logo. Berkas ini hanya memakai kanvas,
// jadi mesin film, penyusun video, dan editor di browser menggambar tulisan yang persis sama.
const {min,max,sin,cos,exp}=Math
export const W=1920,H=1080
const sat=x=>min(1,max(0,x)),mulus=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)}

// Tulisan di layar
// Tambahan dari editor (boleh kosong): warna, besar (1 = biasa), x dan y = letak garis bawah teks.
export function subtitle(c,ucapan,t){
 const u=ucapan.findLast(u=>t>=u.a-.02&&t<(u.sampai??u.b+.25));if(!u)return
 const s=u.besar??1,X=u.x??W/2,Y=u.y??H-70
 c.save();c.font=`600 ${50*s}px Bahnschrift, Arial`;c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round'
 const baris=[];for(const p of String(u.teks).split('\n')){baris.push('');for(const k of p.split(' ')){const g=baris.at(-1)?baris.at(-1)+' '+k:k;if(baris.at(-1)&&c.measureText(g).width>1180*Math.max(1,s*.8))baris.push(k);else baris[baris.length-1]=g}}
 const a=sat((t-u.a+.02)/.08);c.globalAlpha=a
 baris.forEach((b,i)=>{const y=Y-(baris.length-1-i)*62*s;c.lineWidth=13*s;c.strokeStyle='rgba(14,12,20,.92)';c.strokeText(b,X,y);c.fillStyle=u.warna||(u.siapa==='Sutradara'?'#ffe27a':'#ffffff');c.fillText(b,X,y)})
 c.restore()
}
const memantul=t=>t<=0?0:1-exp(-9*t)*cos(15*t)
export function kartuNama(c,{nama,peran,a,b,x,y,ikon,besar=1},t){
 if(t<a||t>b+.25)return
 const m=memantul(t-a),k=t>b?1-mulus(b,b+.22,t):1,s=max(.001,m*k)
 c.save();c.translate(x,y);c.rotate(-.035+.05*(1-min(1,m)));c.scale(s*besar,s*besar)
 c.font='700 78px "Arial Rounded MT Bold", Bahnschrift';const l1=c.measureText(nama).width;c.font='600 38px Bahnschrift, Arial';const l2=c.measureText(peran).width,l=max(l1,l2)+96+(ikon?96:0)
 const kotak=(X,Y,w,h,r)=>{c.beginPath();c.roundRect(X,Y,w,h,r)}
 kotak(8,12,l,170,30);c.fillStyle='rgba(12,14,34,.55)';c.fill()
 kotak(0,0,l,170,30);c.fillStyle='#16244f';c.fill();c.lineWidth=7;c.strokeStyle='#ffc52e';c.stroke()
 kotak(0,112,l,58,[0,0,30,30]);c.fillStyle='#ffc52e';c.fill()
 const tx=48+(ikon?96:0);c.textBaseline='alphabetic';c.font='700 78px "Arial Rounded MT Bold", Bahnschrift';c.fillStyle='#fff';c.fillText(nama,tx,86);c.font='600 38px Bahnschrift, Arial';c.fillStyle='#16244f';c.fillText(peran,tx,154)
 if(ikon){c.save();c.translate(78,58);ikon(c,t-a);c.restore()}
 c.restore()
}
export const ikon={
 cctv(c,t){c.rotate(.16*sin(t*2.6));c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#0b1430';c.fillStyle='#eef3fb';c.beginPath();c.roundRect(-40,-20,66,36,9);c.fill();c.stroke();c.fillStyle='#8fa7cf';c.beginPath();c.roundRect(20,-16,18,28,5);c.fill();c.stroke();c.fillStyle='#0b1430';c.beginPath();c.arc(30,-2,6,0,7);c.fill();c.fillStyle=t%1<.5?'#ff3b3b':'#7a1f1f';c.beginPath();c.arc(-26,-2,6,0,7);c.fill();c.beginPath();c.moveTo(-8,18);c.lineTo(-8,34);c.stroke()},
 paket(c,t){c.rotate(-.06+.05*sin(t*3));c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#0b1430';c.fillStyle='#c98d4f';c.beginPath();c.roundRect(-36,-26,72,54,6);c.fill();c.stroke();c.fillStyle='#f3dfb4';c.fillRect(-8,-26,16,54);c.strokeRect(-8,-26,16,54)},
 // HP yang sedang live, hati kecil naik dari layarnya
 hp(c,t){c.rotate(.12*sin(t*3));c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#0b1430';c.fillStyle='#ff8fb0';c.beginPath();c.roundRect(-22,-36,44,72,10);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.roundRect(-14,-27,28,48,4);c.fill();c.fillStyle='#ff2d55';const k=1+.14*sin(t*9);c.translate(0,-2);c.scale(k,k);c.beginPath();c.moveTo(0,11);c.bezierCurveTo(-18,-2,-11,-14,0,-6);c.bezierCurveTo(11,-14,18,-2,0,11);c.fill()},
 kopi(c,t){c.lineJoin='round';c.lineCap='round';c.lineWidth=5;c.strokeStyle='#cfd8ee';for(const i of [-1,1]){c.beginPath();for(let v=0;v<=8;v++)c[v?'lineTo':'moveTo'](i*9+4*sin(v*.9+t*4+i),-14-v*2.8);c.stroke()}c.strokeStyle='#0b1430';c.beginPath();c.ellipse(24,10,11,11,0,0,7);c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(-28,-6);c.lineTo(24,-6);c.lineTo(17,30);c.lineTo(-21,30);c.closePath();c.fill();c.stroke();c.fillStyle='#5a3218';c.beginPath();c.moveTo(-24,2);c.lineTo(20,2);c.lineTo(15,26);c.lineTo(-19,26);c.closePath();c.fill()},
 cincin(c,t){c.rotate(.10*sin(t*2.4));c.lineJoin='round';c.lineWidth=13;c.strokeStyle='#0b1430';c.beginPath();c.arc(0,12,21,0,7);c.stroke();c.lineWidth=6;c.strokeStyle='#ffc52e';c.beginPath();c.arc(0,12,21,0,7);c.stroke();c.lineWidth=5;c.strokeStyle='#0b1430';c.fillStyle='#bfeaff';c.beginPath();c.moveTo(-17,-27);c.lineTo(-9,-37);c.lineTo(9,-37);c.lineTo(17,-27);c.lineTo(0,-9);c.closePath();c.fill();c.stroke();const k=Math.max(0,sin(t*4));c.fillStyle='#fff';c.beginPath();c.arc(20,-34,5*k,0,7);c.fill()},
 nasi(c,t){c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#0b1430';c.translate(0,2*sin(t*5));c.fillStyle='#fff';c.beginPath();c.arc(0,0,27,Math.PI,0);c.closePath();c.fill();c.stroke();c.fillStyle='#e5484d';c.beginPath();c.moveTo(-34,0);c.lineTo(34,0);c.quadraticCurveTo(28,32,0,32);c.quadraticCurveTo(-28,32,-34,0);c.closePath();c.fill();c.stroke();c.fillStyle='#c9d2e6';for(const [x,y] of [[-10,-12],[4,-17],[12,-8]]){c.beginPath();c.ellipse(x,y,4,2.4,.5,0,7);c.fill()}},
 bintang(c,t){c.rotate(.18*sin(t*2.2));c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#0b1430';c.fillStyle='#ffc52e';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?16:36;c[i?'lineTo':'moveTo'](r*sin(a),2-r*cos(a))}c.closePath();c.fill();c.stroke()},
 // Tetes keringat yang jatuh, dan jempol yang tenang
 gugup(c,t){const u=(t*.9)%1;c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#0b1430';c.translate(1.6*Math.sin(t*31),4*u);c.fillStyle='#63c8ff';c.beginPath();c.moveTo(0,-34);c.bezierCurveTo(8,-12,24,2,24,16);c.arc(0,16,24,0,Math.PI);c.bezierCurveTo(-24,2,-8,-12,0,-34);c.closePath();c.fill();c.stroke();c.strokeStyle='#fff';c.lineCap='round';c.beginPath();c.arc(0,16,13,Math.PI*.62,Math.PI*.95);c.stroke()},
 santai(c,t){c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#0b1430';c.rotate(.05*Math.sin(t*1.8));c.fillStyle='#ffd34d';c.beginPath();c.arc(0,0,32,0,7);c.fill();c.stroke();c.fillStyle='#0b1430';c.beginPath();c.roundRect(-27,-12,23,15,5);c.roundRect(4,-12,23,15,5);c.fill();c.lineWidth=4;c.beginPath();c.moveTo(-6,-8);c.lineTo(6,-8);c.stroke();c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(0,4,15,.25,Math.PI-.25);c.stroke()}
}
// Logo di pojok. Muncul halus sekali di awal, lalu hanya bergoyang sangat pelan supaya penonton tetap melihat filmnya.
// a = detik logo mulai tampil, x dan y = pojok kanan atasnya, diam = tanpa goyangan.
let LOGO=null
export const LOGO_BESAR=142
export const pasangLogo=im=>{LOGO=im}
const pelan=u=>{u=sat(u);return u*u*u*(u*(u*6-15)+10)}
export function logo(c,t,{besar=LOGO_BESAR,x=W-34,y=24,a=0,diam=false}={}){
 if(!LOGO)return
 const d=t-a,u=pelan(d/.8),g=diam?0:u,s=(.82+.18*u)*(1+.010*g*sin(d*1.1))
 c.save();c.globalAlpha=.97*pelan(d/.5);c.translate(x-besar/2,y+besar*.46-(1-u)*besar*.30);c.rotate(.022*g*sin(d*.9));c.scale(s,s);c.imageSmoothingQuality='high';c.drawImage(LOGO,-besar/2,-besar*.46,besar,besar);c.restore()
}
