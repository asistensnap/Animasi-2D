// Logo Baget Animation versi 2D, digambar ulang dari bahan/logo-asli.jpg. Latar tembus pandang.
//   node Film/mesin/logo.mjs   menulis bahan/logo-2d.png
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createCanvas} from './rig/mesh.mjs'
export const NAVY='#16244f',GARIS='#101a3a'
// Huruf tebal berujung bulat. Kotak huruf 1 x 1, lalu ditebalkan dengan garis.
export const HURUF={
 B:[.62,p=>{p.moveTo(0,0);p.lineTo(0,1);p.lineTo(.36,1);p.bezierCurveTo(.70,1,.70,.5,.36,.5);p.lineTo(0,.5);p.moveTo(0,0);p.lineTo(.32,0);p.bezierCurveTo(.62,0,.62,.5,.32,.5)}],
 A:[.76,p=>{p.moveTo(0,1);p.lineTo(.38,0);p.lineTo(.76,1);p.moveTo(.16,.70);p.lineTo(.60,.70)}],
 G:[.74,p=>{p.moveTo(.70,.17);p.bezierCurveTo(.46,-.10,0,-.02,0,.5);p.bezierCurveTo(0,1.04,.52,1.1,.72,.84);p.lineTo(.72,.56);p.lineTo(.44,.56)}],
 E:[.52,p=>{p.moveTo(.52,0);p.lineTo(0,0);p.lineTo(0,1);p.lineTo(.52,1);p.moveTo(0,.5);p.lineTo(.44,.5)}],
 T:[.66,p=>{p.moveTo(0,0);p.lineTo(.66,0);p.moveTo(.33,0);p.lineTo(.33,1)}],
 N:[.66,p=>{p.moveTo(0,1);p.lineTo(0,0);p.lineTo(.66,1);p.lineTo(.66,0)}],
 I:[0,p=>{p.moveTo(0,0);p.lineTo(0,1)}],
 M:[.84,p=>{p.moveTo(0,1);p.lineTo(0,0);p.lineTo(.42,.66);p.lineTo(.84,0);p.lineTo(.84,1)}],
 O:[.80,p=>{p.moveTo(.40,0);p.bezierCurveTo(-.13,0,-.13,1,.40,1);p.bezierCurveTo(.93,1,.93,0,.40,0)}]
}
// Garis luar tiap bagian, dipakai juga oleh pembuka-penutup.mjs. kiri dan kanan = putaran tangan (radian, minus = tangan kanan naik), bawah = ujung bawah badan.
const putar=(x,y,px,py,a)=>a?[px+(x-px)*Math.cos(a)-(y-py)*Math.sin(a),py+(x-px)*Math.sin(a)+(y-py)*Math.cos(a)]:[x,y]
export const tanganKiri=(x,y,a,w=1)=>putar(x,y,238,400,a*w),tanganKanan=(x,y,a,w=1)=>putar(x,y,548,378,a*w)
export const BENTUK={
 awan:c=>{c.moveTo(210,330);c.bezierCurveTo(260,230,400,240,470,250);c.bezierCurveTo(560,170,650,230,660,320);c.bezierCurveTo(780,310,870,400,860,500);c.bezierCurveTo(850,570,800,600,790,620);c.bezierCurveTo(760,790,560,830,470,770);c.bezierCurveTo(330,820,190,790,150,690);c.bezierCurveTo(70,620,90,500,165,480);c.bezierCurveTo(140,420,160,360,210,330)},
 ekor:c=>{c.moveTo(585,300);c.bezierCurveTo(560,240,640,215,720,232);c.bezierCurveTo(850,250,890,340,820,392);c.bezierCurveTo(780,420,720,424,680,418);c.bezierCurveTo(735,392,790,366,786,330);c.bezierCurveTo(780,290,700,276,650,284);c.bezierCurveTo(625,290,605,312,585,300)},
 badan:(c,{kiri=0,kanan=0,bawah=460}={})=>{
  const L=(x,y,w)=>tanganKiri(x,y,kiri,w),R=(x,y,w)=>tanganKanan(x,y,kanan,w),b=(...t)=>c.bezierCurveTo(...t.flat())
  c.moveTo(200,452);b(L(120,410,.7),L(108,310),L(165,310));b(L(212,308),L(206,346,.6),[238,348]);b([268,350],[276,330],[288,290]);b([316,190],[400,158],[462,176]);b([540,200],[556,270],[540,350])
  b(R(580,356,.4),R(606,352,.85),R(628,334));b(R(650,296),R(722,308),R(710,360));b(R(700,406),R(610,418,.6),[534,404]);if(bawah>460){c.lineTo(520,bawah);c.lineTo(290,bawah);c.lineTo(262,468)}else{c.lineTo(530,bawah);c.lineTo(230,bawah)}c.closePath()},
 mulut:c=>{c.moveTo(330,276);c.bezierCurveTo(372,300,424,322,468,328);c.bezierCurveTo(462,368,404,376,366,352);c.bezierCurveTo(338,334,326,304,330,276)},
 selendang:c=>{c.moveTo(548,312);c.bezierCurveTo(470,352,340,372,250,424);c.bezierCurveTo(170,470,140,520,166,556);c.bezierCurveTo(182,578,214,574,226,560);c.bezierCurveTo(206,520,230,474,300,440);c.bezierCurveTo(390,404,500,390,548,340);c.bezierCurveTo(556,328,556,314,548,312)},
 papan:c=>{c.moveTo(250,446);c.lineTo(716,446);c.quadraticCurveTo(758,448,756,490);c.quadraticCurveTo(752,520,728,540);c.quadraticCurveTo(722,578,762,582);c.quadraticCurveTo(824,588,822,644);c.quadraticCurveTo(820,704,764,706);c.lineTo(286,706);c.quadraticCurveTo(246,704,246,660);c.lineTo(246,640);c.quadraticCurveTo(210,620,210,580);c.lineTo(210,488);c.quadraticCurveTo(212,448,250,446)}
}
function tulis(c,teks,x,y,lebar,tinggi,tebal,lapis){
 const total=[...teks].reduce((s,h)=>s+HURUF[h][0],0),jarak=(lebar-tebal-total*(tinggi-tebal))/(teks.length-1)
 for(const [w,warna,dx,dy] of lapis){
  let q=x+tebal/2
  for(const h of teks){
   const [l,f]=HURUF[h];c.save();c.translate(q+dx,y+tebal/2+dy);c.scale(tinggi-tebal,tinggi-tebal);c.beginPath();f(c)
   c.lineWidth=w/(tinggi-tebal);c.lineCap='round';c.lineJoin='round';c.strokeStyle=warna;c.stroke();c.restore();q+=l*(tinggi-tebal)+jarak
  }
 }
}
export function gambarLogo(c){
 const isi=(warna,f,garis=9)=>{c.beginPath();f();if(garis){c.lineWidth=garis;c.strokeStyle=GARIS;c.lineJoin=c.lineCap='round';c.stroke()}c.fillStyle=warna;c.fill()}
 const bulat=(x,y,r,w,g=8)=>isi(w,()=>c.arc(x,y,r,0,7),g)
 // Gumpalan biru di belakang
 const awan=()=>BENTUK.awan(c)
 isi('#2b4fae',awan,18);c.save();c.beginPath();awan();c.clip()
 c.fillStyle='#4a92e6';c.beginPath();c.ellipse(560,320,130,120,.2,0,7);c.fill();c.fillStyle='#223f92';c.beginPath();c.ellipse(170,620,130,130,0,0,7);c.fill();c.beginPath();c.ellipse(560,790,170,90,0,0,7);c.fill();c.fillStyle='#3b78d2';c.beginPath();c.ellipse(760,480,110,120,0,0,7);c.fill();c.restore()
 // Ekor selendang di kanan
 isi('#3f9cf0',()=>BENTUK.ekor(c),10)
 const kuning='#ffc52e',bayang='#ef9d1c'
 // Jambul
 isi(kuning,()=>c.ellipse(468,136,56,25,-.60,0,7),12);isi(kuning,()=>c.ellipse(514,176,52,25,-.16,0,7),12)
 // Badan dan dua tangan
 const badan=()=>BENTUK.badan(c)
 isi(kuning,badan,14);c.save();c.beginPath();badan();c.clip();c.fillStyle=bayang
 c.beginPath();c.moveTo(560,180);c.bezierCurveTo(560,300,520,390,430,420);c.bezierCurveTo(360,440,260,430,190,400);c.lineTo(190,470);c.lineTo(560,470);c.closePath();c.globalAlpha=.55;c.fill()
 c.beginPath();c.ellipse(660,408,70,24,0,0,7);c.fill();c.beginPath();c.ellipse(170,430,60,46,.5,0,7);c.fill();c.globalAlpha=1
 c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(345,226,16,44,.62,0,7);c.fill();c.beginPath();c.ellipse(150,342,8,20,.4,0,7);c.fill();c.beginPath();c.ellipse(664,326,18,7,-.1,0,7);c.fill();c.restore()
 // Mata
 for(const [x,y,r] of [[390,246,38],[482,288,34]]){bulat(x,y,r,'#fff',9);c.fillStyle='#1f6fe8';c.beginPath();c.arc(x+7,y+11,r*.52,0,7);c.fill();c.fillStyle='#0b1638';c.beginPath();c.arc(x+7,y+11,r*.29,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+1,y+3,r*.15,0,7);c.fill()}
 // Mulut lebar dengan satu gigi
 const mulut=()=>BENTUK.mulut(c)
 isi('#4a0f1c',mulut,9);c.save();c.beginPath();mulut();c.clip();c.fillStyle='#f2545b';c.beginPath();c.ellipse(392,366,54,26,.32,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(354,284);c.lineTo(398,306);c.lineTo(388,326);c.quadraticCurveTo(366,320,352,302);c.fill();c.restore()
 // Selendang di depan badan
 isi('#3f9cf0',()=>BENTUK.selendang(c),10)
 // Papan nama
 const papan=()=>BENTUK.papan(c)
 c.save();c.translate(0,12);isi('#0c1433',papan,22);c.restore();isi(NAVY,papan,16);c.save();c.beginPath();papan();c.clip();c.strokeStyle='#3a62c4';c.lineWidth=12;c.beginPath();papan();c.stroke();c.restore()
 tulis(c,'BAGET',242,470,482,110,31,[[54,'#2f7fe6',0,0],[31,'#c77a12',0,7],[31,'#ffc52e',0,0]])
 tulis(c,'ANIMATION',270,608,520,70,18,[[36,'#2f7fe6',0,0],[18,'#c9b48c',0,4],[18,'#fff3d6',0,0]])
 bulat(118,440,17,'#ffb52e',8);bulat(860,560,21,'#4aa3f2',8);bulat(236,262,15,'#4aa3f2',8);bulat(742,196,16,'#ffb52e',8)
}
export function buatLogo(ukuran=1024){const c=createCanvas(ukuran,ukuran),g=c.getContext('2d');g.scale(ukuran/860,ukuran/860);g.translate(-55,-45);gambarLogo(g);return c}
if(process.argv[1]===fileURLToPath(import.meta.url)){const p=fileURLToPath(new URL('../bahan/logo-2d.png',import.meta.url));fs.writeFileSync(p,buatLogo(1376).toBuffer('image/png'));console.log(p)}
