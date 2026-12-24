// Tiang jemuran di tembok kanan: gambar tembus pandang ukuran penuh (flow3/tiang.png). Warna dan garisnya diambil dari pipa di sebelah kiri gambar.
import fs from 'node:fs'
import '../../../scripts/local-env.mjs'
import {createCanvas} from '../../../Film/mesin/rig/mesh.mjs'
const S=4,c=createCanvas(1920*S,1080*S),g=c.getContext('2d');g.scale(S,S);g.lineCap='round';g.lineJoin='round'
const X=1836,ATAS=66,BAWAH=1022,TALI=95,GARIS='#33241f'
// bayangan di atas tembok: cahaya datang dari kanan, sama seperti bayangan bapak
let b=g.createLinearGradient(1682,0,X,0);b.addColorStop(0,'rgba(92,66,62,.22)');b.addColorStop(1,'rgba(92,66,62,.52)');g.fillStyle=b;g.beginPath();g.moveTo(X,1018);g.lineTo(1676,1014);g.lineTo(1690,1025);g.lineTo(X,1031);g.fill()
const logam=(x,l)=>{const q=g.createLinearGradient(x-l,0,x+l,0);for(const [p,w] of [[0,'#5b4d47'],[.22,'#857870'],[.42,'#a5988d'],[.66,'#cdbdaa'],[.86,'#ead7c0'],[1,'#b9a593']])q.addColorStop(p,w);return q}
const pipa=(x,l,y0,y1,r)=>{g.beginPath();g.roundRect(x-l,y0,2*l,y1-y0,r);g.fillStyle=logam(x,l);g.fill();g.lineWidth=2.2;g.strokeStyle=GARIS;g.stroke()}
// kaki: gundukan semen lalu dudukan pipa
g.beginPath();g.ellipse(X,1024,25,8.5,0,0,7);g.fillStyle='#a88d78';g.fill();g.lineWidth=2;g.strokeStyle=GARIS;g.stroke();g.beginPath();g.ellipse(X+3,1021.5,18,4.6,0,0,7);g.fillStyle='#cfb296';g.fill()
pipa(X,8,ATAS,BAWAH,3);pipa(X,12,986,BAWAH+1,3);pipa(X,10.5,ATAS-6,ATAS+9,4)
// tali: disambung dari ujung yang lama, dililit dua kali di tiang, sisa talinya menjuntai
const tali=(f,l,w)=>{g.beginPath();f();g.lineWidth=l;g.strokeStyle=w;g.stroke()}
const L=()=>{g.moveTo(1744,145.6);g.lineTo(X-8,TALI)},M=()=>{g.moveTo(X-9,TALI);g.quadraticCurveTo(X,TALI+5,X+9,TALI-1);g.moveTo(X-9,TALI+5);g.quadraticCurveTo(X,TALI+10,X+9,TALI+4)},N=()=>{g.moveTo(X-6,TALI+8);g.quadraticCurveTo(X-15,TALI+20,X-11,TALI+34)}
g.lineCap='butt';tali(L,2.5,'#54412a');g.lineCap='round';tali(N,3.6,GARIS);tali(N,1.7,'#a9a88f');tali(M,5.4,GARIS);tali(M,2.8,'#b9b79c')
const k=createCanvas(1920,1080),h=k.getContext('2d');h.imageSmoothingQuality='high';h.drawImage(c,0,0,1920,1080);fs.writeFileSync(new URL('flow3/tiang.png',import.meta.url),await k.encode('png'))
