// Penggambar gambar lentur. Gambar anime dibagi menjadi jaring segitiga, lalu tiap segitiga
// diwarnai titik demi titik ke satu lembar per tokoh, sehingga tidak ada garis sambungan.
import {createRequire} from 'node:module'
const {createCanvas,loadImage}=createRequire(new URL('../../../Animation/Adit/Full-Body/package.json',import.meta.url))('@napi-rs/canvas')
const {max,min,ceil,floor,round,abs,sqrt,hypot}=Math
export {createCanvas,loadImage}

// Gambar dengan beberapa ukuran siap pakai supaya garis tetap halus saat tokoh terlihat kecil.
export class Tekstur{
 constructor(w,h,data){this.w=w;this.h=h;this.tingkat=[{s:1,w,h,data}]}
 static dariGambar(im,w=im.width,h=im.height){
  const c=createCanvas(w,h),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,w,h)
  return new Tekstur(w,h,kaliAlfa(g.getImageData(0,0,w,h).data))
 }
 // skala = titik layar per titik gambar
 ambil(skala){
  let k=0,s=1
  while(s*.7071>=skala*.94&&k<7){k++;s*=.7071}
  if(!this.tingkat[k]){
   const w=max(2,round(this.w*s)),h=max(2,round(this.h*s))
   if(!this.kanvas){const c=createCanvas(this.w,this.h);const g=c.getContext('2d'),d=g.createImageData(this.w,this.h);d.data.set(bagiAlfa(this.tingkat[0].data));g.putImageData(d,0,0);this.kanvas=c}
   const c=createCanvas(w,h),g=c.getContext('2d');g.imageSmoothingQuality='high'
   if(s<.5){const c2=createCanvas(round(this.w/2),round(this.h/2)),g2=c2.getContext('2d');g2.imageSmoothingQuality='high';g2.drawImage(this.kanvas,0,0,c2.width,c2.height);g.drawImage(c2,0,0,w,h)}
   else g.drawImage(this.kanvas,0,0,w,h)
   this.tingkat[k]={s:w/this.w,w,h,data:kaliAlfa(g.getImageData(0,0,w,h).data)}
  }
  return this.tingkat[k]
 }
}
export function kaliAlfa(d){const o=new Uint8ClampedArray(d.length);for(let i=0;i<d.length;i+=4){const a=d[i+3];if(a===255){o[i]=d[i];o[i+1]=d[i+1];o[i+2]=d[i+2]}else if(a){o[i]=d[i]*a/255;o[i+1]=d[i+1]*a/255;o[i+2]=d[i+2]*a/255}o[i+3]=a}return o}
export function bagiAlfa(d,o=new Uint8ClampedArray(d.length)){for(let i=0;i<d.length;i+=4){const a=d[i+3];if(a===255){o[i]=d[i];o[i+1]=d[i+1];o[i+2]=d[i+2]}else if(a){const f=255/a;o[i]=d[i]*f;o[i+1]=d[i+1]*f;o[i+2]=d[i+2]*f}else{o[i]=o[i+1]=o[i+2]=0}o[i+3]=a}return o}

export class Lembar{
 constructor(w,h){this.w=w;this.h=h;this.data=new Uint8ClampedArray(w*h*4);this.bersih()}
 bersih(){this.data.fill(0);this.x0=this.w;this.y0=this.h;this.x1=0;this.y1=0}
}
// tk = satu tingkat Tekstur. v = titik [x,y,u,v,...] dengan u,v dalam titik gambar asli. idx = segitiga.
export function lukisJaring(L,tk,v,idx,{warna=[1,1,1],alfa=1}={}){
 const {data:T,w:tw,h:th,s}=tk,D=L.data,W=L.w,H=L.h,[kr,kg,kb]=warna.map(x=>x*alfa),polos=kr===1&&kg===1&&kb===1&&alfa===1
 for(let q=0;q<idx.length;q+=3){
  const a=idx[q]*4,b=idx[q+1]*4,c=idx[q+2]*4
  const ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1]
  const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
  if(abs(det)<1e-6)continue
  const y0=max(0,ceil(min(ay,by,cy)-.5)),y1=min(H-1,ceil(max(ay,by,cy)-.5)-1)
  if(y1<y0)continue
  const xk=min(ax,bx,cx),xb=max(ax,bx,cx);if(xb<0||xk>W)continue
  const au=v[a+2]*s,av=v[a+3]*s,bu=v[b+2]*s-au,bv=v[b+3]*s-av,cu=v[c+2]*s-au,cv=v[c+3]*s-av
  const ux=(bu*(cy-ay)-cu*(by-ay))/det,uy=(cu*(bx-ax)-bu*(cx-ax))/det,vx=(bv*(cy-ay)-cv*(by-ay))/det,vy=(cv*(bx-ax)-bv*(cx-ax))/det
  for(let y=y0;y<=y1;y++){
   const py=y+.5
   let l=1e9,r=-1e9
   if((ay<=py)!==(by<=py)){const x=ax+(py-ay)/(by-ay)*(bx-ax);if(x<l)l=x;if(x>r)r=x}
   if((by<=py)!==(cy<=py)){const x=bx+(py-by)/(cy-by)*(cx-bx);if(x<l)l=x;if(x>r)r=x}
   if((cy<=py)!==(ay<=py)){const x=cx+(py-cy)/(ay-cy)*(ax-cx);if(x<l)l=x;if(x>r)r=x}
   const x0=max(0,ceil(l-.5)),x1=min(W-1,ceil(r-.5)-1)
   if(x1<x0)continue
   let u=au+(x0+.5-ax)*ux+(py-ay)*uy-.5,w=av+(x0+.5-ax)*vx+(py-ay)*vy-.5,kena=false
   for(let x=x0,o=(y*W+x0)*4;x<=x1;x++,o+=4,u+=ux,w+=vx){
    let iu=floor(u),iv=floor(w);if(iu<-1||iv<-1||iu>=tw||iv>=th)continue
    const fu=u-iu,fv=w-iv,u0=iu<0?0:iu,u1=iu+1>=tw?tw-1:iu+1,v0=(iv<0?0:iv)*tw,v1=(iv+1>=th?th-1:iv+1)*tw
    const p=(v0+u0)*4,p1=(v0+u1)*4,p2=(v1+u0)*4,p3=(v1+u1)*4
    const A=T[p+3],B=T[p1+3],C=T[p2+3],E=T[p3+3];if(!(A|B|C|E))continue
    const w3=fu*fv,w1=fu-w3,w2=fv-w3,w0=1-fu-w2
    let al=A*w0+B*w1+C*w2+E*w3,R=T[p]*w0+T[p1]*w1+T[p2]*w2+T[p3]*w3,G=T[p+1]*w0+T[p1+1]*w1+T[p2+1]*w2+T[p3+1]*w3,Q=T[p+2]*w0+T[p1+2]*w1+T[p2+2]*w2+T[p3+2]*w3
    if(!polos){R*=kr;G*=kg;Q*=kb;al*=alfa}
    if(al>=254.5){D[o]=R;D[o+1]=G;D[o+2]=Q;D[o+3]=255}
    else{const n=1-al/255;D[o]=R+D[o]*n;D[o+1]=G+D[o+1]*n;D[o+2]=Q+D[o+2]*n;D[o+3]=al+D[o+3]*n}
    kena=true
   }
   if(kena){if(x0<L.x0)L.x0=x0;if(x1>L.x1)L.x1=x1;if(y<L.y0)L.y0=y;if(y>L.y1)L.y1=y}
  }
 }
}
// Jaring kotak: baris x kolom titik
export function petakKotak(baris,kolom){
 const o=[];for(let r=0;r<baris-1;r++)for(let k=0;k<kolom-1;k++){const a=r*kolom+k;o.push(a,a+1,a+kolom,a+1,a+kolom+1,a+kolom)}return o
}

// Garis tengah anggota badan: pangkal, sendi, ujung, lalu tangan atau telapak yang kaku.
// q: -1..0 bahu, 0..1 tulang pertama, 1..2 tulang kedua, 2..3 tangan.
export function garisTulang(S,E,W,{bahu,tangan,sudut,lentur=.30,pergelangan=.16}){
 const d1=arah(S,E),d2=arah(E,W),L1=max(1,jarak(S,E)),L2=max(1,jarak(W,E)),d3=[Math.cos(sudut),Math.sin(sudut)]
 const J=[[S[0]-d1[0]*bahu,S[1]-d1[1]*bahu],S,E,W,[W[0]+d3[0]*tangan,W[1]+d3[1]*tangan]],d=[d1,d1,d2,d3],len=[bahu,L1,L2,tangan]
 const sambung=[[1,0,0],[2,min(lentur*L1,lentur*L2),1],[3,min(pergelangan*L2,tangan*.4),2]]
 return q=>{
  const u=max(-1,min(2.9999,q)),k=floor(u)+1,f=u-floor(u),pos=f*len[k]
  let P=[J[k][0]+d[k][0]*pos,J[k][1]+d[k][1]*pos],t=d[k],lengkung=0
  for(const [j,r] of sambung){
   if(r<=0)continue
   const di=j===k?pos-0:j===k+1?pos-len[k]:null
   if(di===null||abs(di)>=r)continue
   const m=(di+r)/(2*r),a=d[j-1],b=d[j],n=1-m
   P=[J[j][0]-a[0]*r*n*n+b[0]*r*m*m,J[j][1]-a[1]*r*n*n+b[1]*r*m*m]
   const tx=a[0]*n+b[0]*m,ty=a[1]*n+b[1]*m,h=hypot(tx,ty)||1e-3
   t=[tx/h,ty/h];lengkung=(a[0]*b[1]-a[1]*b[0])/(2*r*h*h*h)
   break
  }
  return {p:P,t,n:[-t[1],t[0]],lengkung}
 }
}
export const jarak=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
export const arah=(a,b)=>{const h=jarak(a,b)||1;return [(b[0]-a[0])/h,(b[1]-a[1])/h]}
// Sendi siku atau lutut dari pangkal dan ujung. sisi +1 atau -1 menentukan arah tekuk.
export function duaTulang(S,W,L1,L2,sisi){
 let dx=W[0]-S[0],dy=W[1]-S[1],d=hypot(dx,dy)||1e-3
 const batas=(L1+L2)*.9985,dekat=abs(L1-L2)+4
 const D=min(batas,max(dekat,d)),ux=dx/d,uy=dy/d,a=(L1*L1-L2*L2+D*D)/(2*D),h=sqrt(max(0,L1*L1-a*a))
 return {E:[S[0]+ux*a-uy*h*sisi,S[1]+uy*a+ux*h*sisi],W:[S[0]+ux*D,S[1]+uy*D]}
}
