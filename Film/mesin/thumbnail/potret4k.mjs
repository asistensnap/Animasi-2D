// Tokoh dari mesin film, latar tembus pandang, ukuran besar. node Film/mesin/thumbnail/potret4k.mjs [nama ...]
import fs from 'node:fs'
import '../../../scripts/local-env.mjs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const A=await import(pathToFileURL(path.resolve('Film/mesin/adegan.mjs')).href),{gambarBoneka}=await import(pathToFileURL(path.resolve('Film/mesin/rig/boneka.mjs')).href),{createCanvas,muatBoneka,pemain}=A
const nomor=(im,[a,b,c,d],n,arah)=>{const w=im.width,h=im.height,k=createCanvas(w,h),x=k.getContext('2d'),q=createCanvas(w,h),g=q.getContext('2d');x.drawImage(im,0,0);g.transform((b[0]-a[0])/140,(b[1]-a[1])/140,(d[0]-a[0])/180,(d[1]-a[1])/180,a[0],a[1]);if(arah<0){g.translate(140,0);g.scale(-1,1)}
 g.fillStyle='#d8281c';g.fillRect(0,0,140,36);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font='700 25px Bahnschrift';g.fillText('CASTING',70,20);g.fillStyle='#1d2a4d';g.font='700 96px Bahnschrift';g.fillText(n,70,104)
 const A=x.getImageData(0,0,w,h),B=g.getImageData(0,0,w,h);for(let i=0;i<A.data.length;i+=4){const f=B.data[i+3]/255;if(!f)continue;const m=Math.min(1,Math.max(0,(Math.min(A.data[i],A.data[i+1],A.data[i+2])-205)/35))*f;for(let j=0;j<3;j++)A.data[i+j]+=(B.data[i+j]*A.data[i+j]/250-A.data[i+j])*m}x.putImageData(A,0,0);return k}
// nama berkas: [tokoh, baju, pose, wajah, sikap, arah, opsi]
const D={
 'joni-antre':['Joni','rangka','berdiri','e6',{toleh:.1,tunduk:-.15},1,{no:'06'}],
 'samsul-antre':['Samsul','rangka','duduk','e7',{toleh:.05},1,{no:'05',s:1.5}],
 'alin-antre':['Alin','rangka','duduk-peluk','s2',{toleh:.05},1,{naik:20}],
 'oneng-antre':['MpokOneng','rangka','berdiri','e7',{toleh:.05},-1,{no:'02'}],
 'darmo-antre':['PakDarmo','rangka','berdiri','e3',{toleh:.05},-1,{no:'07'}],
 'joko-antre':['Joko','rangka-kurir-helm','set-paket','f1',{toleh:.05},-1,{}],
 'yati-marah':['BuYati','rangka','pinggang','e4',{toleh:.05},1,{pisah:1}],
 'yati-kaget':['BuYati','rangka','kaget','e3',{toleh:.05},-1,{pisah:1,s:2}],
 'yati-lihat':['BuYati','rangka','lihat','e3',{toleh:.05},-1,{pisah:1,s:2}],
 'yati-tunjuk':['BuYati','rangka','aku','e4',{toleh:.05},1,{pisah:1}],
 'adit-bunga':['Raka','rangka','set-bunga','e5',{toleh:.2,tunduk:.1},1,{}],
 'adit-bunga-kaget':['Raka','rangka','set-bunga','e3',{toleh:.3},1,{}],
 'nara-dada':['Nara','rangka','set-dada-cermin','s1',{toleh:.15,tunduk:.1},-1,{}],
 'nara-dada-kaget':['Nara','rangka','set-dada-cermin','e3',{toleh:.15},-1,{}],
 'yati-sedih':['BuYati','rangka','sapu-lidi','e8',{toleh:.05,tunduk:.15},-1,{pisah:1,s:2}],
 'yati-nangis':['BuYati','rangka','sapu-lidi','e2',{toleh:.05,tunduk:.1},-1,{pisah:1,s:2}],
 'nara-hati':['Nara','rangka','set-dada-cermin','f3',{toleh:.15,tunduk:.05},-1,{s:1.5}],
 'joko-antre-2':['Joko','rangka-kurir-helm','set-paket','b7',{toleh:.05},-1,{s:1.5}],
 'samsul-teriak':['Samsul','rangka','teriak','e2',{toleh:.05,tunduk:-.4,miring:-.06},1,{}],
}
const pilih=process.argv.slice(2),W0=1500,H0=1800
for(const [f,[n,baju,ps,wj,sikap,arah,q]] of Object.entries(D)){if(pilih.length&&!pilih.includes(f))continue
 try{const o=await muatBoneka(n,baju,{menyatu:!q.pisah,naik:q.naik||0});if(q.no)await o.pose(ps,(im,z)=>nomor(im,z.kartu,q.no,arah));else await o.pose(ps)
  const m=pemain(o,{tenang:!q.pisah,siapa:'-',biji:0,hidup:0,wajah:[[0,wj]],gerak:Object.fromEntries(Object.entries(sikap).map(([k,v])=>[k,[[0,v]]])),lengan:[[0,ps]]});await m.siap()
  const p={...m.pose(.5),kedip:0};if(baju.includes('helm'))p.rambut=0
  const S=/yati-(kaget|sedih)/.test(f)?2.85:2.5,W=W0*S,H=H0*S,k=createCanvas(W,H),c=k.getContext('2d');c.imageSmoothingQuality='high';c.translate(W/2,H-60*S);c.scale(S,S);if(f===pilih[0]||!pilih.length)console.log(f,'skala asli',o.skala)
  gambarBoneka(c,o,p,{arah});{const z=c.getImageData(0,0,W,H).data;let a=W,b=H,x=0,y=0;for(let j=0;j<H;j+=3)for(let i=0;i<W;i+=3)if(z[(j*W+i)*4+3]>20){a=Math.min(a,i);x=Math.max(x,i);b=Math.min(b,j);y=Math.max(y,j)}a=Math.max(0,a-8);b=Math.max(0,b-8);const e=createCanvas(x-a+12,y-b+12);e.getContext('2d').drawImage(k,-a,-b);fs.writeFileSync((process.env.K||'.runtime/kerja/thumbnail/')+'besar/'+f+'.png',e.toBuffer('image/png'))}}catch(e){console.log(f,'GAGAL',e.message)}
}
