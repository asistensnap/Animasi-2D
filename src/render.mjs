import {createCanvas,loadImage,Path2D} from '@napi-rs/canvas'
import {writeFileSync,mkdirSync} from 'node:fs'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {create,length} from './motion.js'
import {courtyard,breeze} from './courtyard.js'
import {lipSync,mix,voiced} from './sound.mjs'
const film=process.argv.includes('--film')
const w=1920,h=1080,fps=30
mkdirSync('out',{recursive:true})
const adit=create(await loadImage('src/adit-v3.png'),Path2D)
const bg=createCanvas(w,h),paint=bg.getContext('2d')
paint.scale(1.5,1.5)
courtyard(paint,Path2D)
const scene=await loadImage(bg.toBuffer('image/png'))
const canvas=createCanvas(w,h),ctx=canvas.getContext('2d')
ctx.filter='blur(1.35px)'
ctx.drawImage(scene,-3,-2,w+6,h+4)
ctx.filter='none'
const still=await loadImage(canvas.toBuffer('image/png'))
let last={},drift=0,previousAngle
function frame(t,draw=true){
 const state=adit.pose(t),c=ctx
 lipSync(state,t)
 const {upper,forearm,wristTilt}=state.v.hold
 assert(Math.abs(upper-87)<1e-6 && Math.abs(forearm-Math.hypot(6,84))<1e-6)
 if(previousAngle!==undefined) assert(Math.abs(wristTilt-previousAngle)<.16)
 previousAngle=wristTilt
 const [a,b,d,e,x,y]=state.m.wristL
 const wx=400*a+317*d+x,wy=400*b+317*e+y
 assert(a*e-b*d>0,'Reflected wrist')
 if(t<4.7||t>7.88)assert(wy>288&&wx>365&&Math.abs(wristTilt)<.16,'Rest beside thigh')
 if(t>5.8&&t<6.7)assert(wy<202&&wristTilt>2,'Phone raised')
 const z=1.01*1480/(2090-state.progress)
 for(const k of ['L','R']){
  const l=state.legs[k],pt=l.shadow||{x:k==='R'?281:371,y:620}
  const y=297+z*(pt.y-270),x=557+z*(pt.x-326)
  assert(y<697&&x>390&&x<720&&297-z*270>10)
  if(t>0&&last[k]?.z===l.z&&!l.height&&!last[k].height&&last[k].measured)drift=Math.max(drift,Math.hypot(x-last[k].x,y-last[k].y))
  last[k]={x,y,z:l.z,height:l.height,measured:!!l.shadow}
 }
 for(let m of Object.values(state.m))assert(m.every(Number.isFinite))
 if(!draw)return
 c.drawImage(still,0,0)
 c.save();c.scale(1.5,1.5)
 breeze(c,t)
 c.translate(557,297);c.scale(z,z);c.translate(-326,-270)
 function shade(x,y,rx,ry,a,r=0){
  c.fillStyle='rgba(63,39,46,'+a+')'
  c.beginPath();c.ellipse(x,y,rx,ry,r,0,Math.PI*2);c.fill()
 }
 shade(452,634,189,22,.115,.091)
 shade(326,617,114,16,.1)
 for(let k of ['R','L']){
  let l=state.legs[k],p=l.shadow||{x:k==='R'?281:371,y:620}
  shade(p.x,p.y-1,39,6,.19*(1-l.height/50))
  shade(p.x,p.y-1,26,3,.4*Math.exp(-l.height/6))
 }
 adit.paint(c,state)
 c.restore()
 const vignette=c.createRadialGradient(859,510,404,860,515,1170)
 vignette.addColorStop(0,'#43293400');vignette.addColorStop(1,'#2b153137')
 c.fillStyle=vignette;c.fillRect(0,0,w,h)
}
mix()
const file='out/Adit-Kantin'+(voiced?'':'-visual')+'.mp4'
let encoder,finished
if(film){
 encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+h,'-framerate',String(fps),'-i','pipe:0','-i','out/mix.wav','-c:v','libx264','-crf','16','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title=Adit di Kantin','-metadata','comment='+(voiced?'Dialog dibuat dengan ElevenLabs. Angkasa, Eleven v4. Uji nonkomersial.':'Uji gerakan tanpa dialog.'),file],{stdio:['pipe','inherit','inherit']})
 finished=once(encoder,'close')
}
for(let n=0;n<fps*length;n++){
 const inspect=[0,42,86,166,185,211].includes(n)
 frame(n/fps,film||inspect)
 if(inspect)writeFileSync('out/pose-'+n+'.jpg',canvas.toBuffer('image/jpeg',94))
 if(film&&!encoder.stdin.write(Buffer.from(ctx.getImageData(0,0,w,h).data.buffer)))await once(encoder.stdin,'drain')
}
if(film){encoder.stdin.end();assert.equal((await finished)[0],0)}
console.log({frames:length*fps,voiced,drift})
assert(drift<.01)
