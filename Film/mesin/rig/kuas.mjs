// Kuas lentur. Sama seperti kit() di cast/draw.js, tetapi setiap titik gambar bisa dilengkungkan
// lewat c.lentur = {akar, ubah}. Dengan begitu baju dan celana menekuk halus, bukan potongan kaku.
import {createRequire} from 'node:module'
const {Path2D}=createRequire(new URL('../../../Animation/Adit/Full-Body/package.json',import.meta.url))('@napi-rs/canvas')
export const ink='#2b2024',tau=Math.PI*2
export const sat=x=>Math.min(1,Math.max(0,x)),halus=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
export const lerp=(a,b,t)=>a+(b-a)*t

const simpan=new Map()
// Jalur SVG menjadi daftar perintah mutlak. Garis panjang dibagi supaya ikut melengkung.
function urai(d){
 let hasil=simpan.get(d)
 if(hasil)return hasil
 hasil=[]
 const t=d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g)||[]
 let i=0,k='',x=0,y=0,mx=0,my=0
 const n=()=>Number(t[i++])
 const garis=(u,v)=>{
  const b=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)/26))
  for(let j=1;j<=b;j++)hasil.push(['L',x+(u-x)*j/b,y+(v-y)*j/b])
  x=u;y=v
 }
 while(i<t.length){
  if(/[a-zA-Z]/.test(t[i]))k=t[i++]
  const r=k===k.toLowerCase(),ox=r?x:0,oy=r?y:0
  switch(k.toUpperCase()){
  case 'M':x=mx=ox+n();y=my=oy+n();hasil.push(['M',x,y]);k=r?'l':'L';break
  case 'L':garis(ox+n(),oy+n());break
  case 'H':garis(ox+n(),y);break
  case 'V':garis(x,oy+n());break
  case 'Q':{const a=[ox+n(),oy+n(),ox+n(),oy+n()];hasil.push(['Q',...a]);x=a[2];y=a[3];break}
  case 'C':{const a=[ox+n(),oy+n(),ox+n(),oy+n(),ox+n(),oy+n()];hasil.push(['C',...a]);x=a[4];y=a[5];break}
  case 'Z':hasil.push(['Z']);x=mx;y=my;break
  default:throw Error('Perintah jalur tidak dikenal '+k)
  }
 }
 if(simpan.size>9000)simpan.clear()
 simpan.set(d,hasil)
 return hasil
}
// Peta dari koordinat setempat ke koordinat tubuh dan sebaliknya.
function peta(c){
 const l=c.lentur
 if(!l)return null
 const T=c.getTransform(),q=l.akar,det=q.a*q.d-q.b*q.c
 const inv=(x,y)=>[(q.d*(x-q.e)-q.c*(y-q.f))/det,(q.a*(y-q.f)-q.b*(x-q.e))/det]
 const [ax,ay]=inv(T.a+q.e,T.b+q.f),[cx,cy]=inv(T.c+q.e,T.d+q.f),[ex,ey]=inv(T.e,T.f),D=ax*cy-ay*cx
 return (x,y)=>{
  const [u,v]=l.ubah(ax*x+cx*y+ex,ay*x+cy*y+ey)
  return [(cy*(u-ex)-cx*(v-ey))/D,(ax*(v-ey)-ay*(u-ex))/D]
 }
}
export function jalur(c,d){
 const f=peta(c)
 if(!f)return new Path2D(d)
 const p=new Path2D()
 for(const s of urai(d)){
  if(s[0]==='Z'){p.closePath();continue}
  const a=f(s[1],s[2])
  if(s[0]==='M')p.moveTo(...a)
  else if(s[0]==='L')p.lineTo(...a)
  else if(s[0]==='Q')p.quadraticCurveTo(...a,...f(s[3],s[4]))
  else p.bezierCurveTo(...a,...f(s[3],s[4]),...f(s[5],s[6]))
 }
 return p
}
export function kit(c){
 c.lineCap=c.lineJoin='round'
 const shape=(d,f,s=ink,w=.9)=>{
  const p=jalur(c,d)
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
 }
 const flat=(d,col)=>shape(d,col,null)
 const line=(d,col=ink,w=.78)=>shape(d,null,col,w)
 const dot=(x,y,rx,ry,f,s,w=.65,rot=0)=>{
  const g=peta(c)
  c.save()
  if(g){const o=g(x,y),a=g(x+1,y),b=g(x,y+1);c.transform(a[0]-o[0],a[1]-o[1],b[0]-o[0],b[1]-o[1],o[0],o[1])}
  else c.translate(x,y)
  c.beginPath();c.ellipse(0,0,rx,ry,rot,0,tau);c.fillStyle=f;c.fill()
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
  c.restore()
 }
 const frame=(x,y,a,fn,sx=1,sy=1)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()}
 const clip=(d,fn)=>{c.save();c.clip(jalur(c,d));fn();c.restore()}
 const grad=(a,b,...colors)=>{const g=c.createLinearGradient(0,a,0,b);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
 return {shape,line,flat,dot,frame,clip,grad}
}
// Menggambar fn dengan pelengkungan. akar = letak koordinat tubuh pada saat dipanggil.
export function lentur(c,ubah,fn){
 const lama=c.lentur
 c.lentur={akar:c.getTransform(),ubah}
 c.save()
 try{fn()}finally{c.restore();c.lentur=lama}
}
export function bone(c,p,q,length,fn,mirror=1){
 c.save();c.translate(...p);c.rotate(Math.atan2(p[0]-q[0],q[1]-p[1]))
 c.scale(mirror,Math.hypot(q[1]-p[1],q[0]-p[0])/length);fn();c.restore()
}
export const end=(p,a,l)=>[p[0]-Math.sin(a)*l,p[1]+Math.cos(a)*l]
