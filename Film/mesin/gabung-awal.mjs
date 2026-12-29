// Bingkai awal satu scene (480p) dengan logo yang sudah menyala penuh, supaya logo tidak berkedip di sambungan. Dipanggil gabung-480p.sh: node Film/mesin/gabung-awal.mjs <folder episode> N JUMLAH keluar.mp4
import {spawn} from 'node:child_process';import {once} from 'node:events'
const D=new URL('../../',import.meta.url).href,[,,film,n,J,keluar]=process.argv,A=await import(D+'Film/mesin/adegan.mjs'),{binary}=await import(D+'scripts/common.mjs')
const m=await import(D+`Film/episode/${encodeURIComponent(film)}/menit-${n}.mjs`)
await A.siapkanLogo();const k=A.createCanvas(854,480),c=k.getContext('2d'),r=854/1920,asli=c.setTransform.bind(c);c.imageSmoothingQuality='high'
c.setTransform=(a,b,cc,d,e,f)=>typeof a==='object'?asli(a.a*r,a.b*r,a.c*r,a.d*r,a.e*r,a.f*r):asli(a*r,b*r,cc*r,d*r,e*r,f*r);c.murni=asli;c.reset=()=>c.setTransform(1,0,0,1,0,0)
const ff=spawn(binary('ffmpeg'),['-v','error','-nostdin','-y','-f','rawvideo','-pix_fmt','rgba','-s','854x480','-r','60','-i','pipe:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','6','-preset','veryfast','-threads','1',keluar],{stdio:['pipe','ignore','inherit'],windowsHide:true}),s=once(ff,'close')
for(let f=0;f<+J;f++){c.setTransform(1,0,0,1,0,0);await m.lukis(c,f/60,true);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;A.logo(c,30);if(!ff.stdin.write(Buffer.from(c.getImageData(0,0,854,480).data.buffer)))await once(ff.stdin,'drain')}
ff.stdin.end();await s;process.exit(0)
