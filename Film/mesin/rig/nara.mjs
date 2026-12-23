// Salinan dari cast/nara.js khusus mesin film. Tambahan: alis marah dan mata membesar. Aslinya tidak diubah.
import {gesturePose,gesturePalm,restingPalm} from '../../../Animation/Adit/Full-Body/cast/gesture.js'
import {lips} from '../../../Animation/Adit/Full-Body/cast/speech.js'
import {relaxed,waveHand,upperArm,forearm} from '../../../Animation/Adit/Full-Body/cast/nara-hand.js'
import {Path2D} from '@napi-rs/canvas'
import {create} from '../../../Animation/Adit/Full-Body/src/motion.js'
import {kit,ink,end} from '../../../Animation/Adit/Full-Body/cast/draw.js'
import {sleeve,tee,pants,sock,shoe} from '../../../Animation/Adit/Full-Body/cast/casual.js'
import {rear,face} from './nara-face.mjs'
const at=([a,b,c,d,e,f],x,y)=>[a*x+c*y+e,b*x+d*y+f]
function anchor(x,y,angle=0){
 return [Math.cos(angle),Math.sin(angle),-Math.sin(angle),Math.cos(angle),x,y]
}
export function makeNara(){
 const engine=create(null,Path2D)
 const pivots={}
 for(const b of engine.rig.bones){
  if(b.name==='tie')continue
  const leg=/thigh|shin|foot|hips/.test(b.name)
  pivots[b.name]={...b,x:leg?b.x:0,y:leg?b.y:0}
 }
 function manual({delivery,lift=0,turn=0,step=0,smile=0,blink=0,wave=0,lip=lips.rest,accent=0,nod=0}={}){
  const {m,v,legs}=engine.pose(step,0)
  const [x,y]=at(m.spine,326,0),hi=lift,walking=Math.sin(Math.min(1,step*1.65,Math.max(0,(3.2-step)*1.8))*Math.PI/2)**2
  const yaw=Math.sin(turn*.611)/Math.sin(.611)
  const tilt=nod-.044*hi-.033*turn+.012*Math.sin(8*step)*walking
  Object.assign(v,{nara:true,turn,hi,tilt,yaw,cs:Math.cos(turn*.611),lip,look:.82*yaw-.08*hi,blink,down:.04,smile,brow:.18*hi+.63*accent+.09*smile,trail:-.14*hi-.031*turn+.115*walking*Math.sin(step*10)})
  m.spine=anchor(x,y);m.neck=anchor(x,y+108)
  m.head=anchor(x-.35*yaw,y+66+1.2*hi+.9*yaw*yaw,tilt)
  m.fringe=m.head.slice()
  const p=[x-48,y+137],q=[x+48,y+137-2*hi],swing=Math.sin(5.58*(step-.9))*walking
  v.swing=swing
  const e=end(p,.24+.047*swing,88)
  const w=end(e,.065+.065*swing,82-3*swing*swing)
  const j=end(q,-.24-.23*hi+.05*swing*(1-hi),88)
  const t=hi*Math.PI
  const h=[j[0]+5+38*Math.sin(t)+2*hi-4*swing*(1-hi),j[1]+(82-3*swing*swing)*Math.cos(t)]
  const a=Math.atan2(j[0]-h[0],h[1]-j[1])
  const arms={R:[p,e,w],L:[q,j,h]}
  for(const [k,[u,b,d]]of Object.entries(arms)){
   m['shoulder'+k]=anchor(...u)
   m['elbow'+k]=anchor(...b)
   m['wrist'+k]=anchor(...d,k==='R'?.046*swing:a+.1*Math.sin(t)+.05+wave*hi)
  }
  if(delivery)gesturePose({m,v},true,delivery)
  return {m,v,arms,legs}
 }
 function paint(c,{m,v,arms,legs},{layer,showPins=true}={}){
  const part=(name,bone,fn,local=true)=>{
   const run=ctx=>{ctx.save();if(local)ctx.transform(...m[bone]);fn(ctx);ctx.restore()}
   if(layer)layer(name,bone,run);else run(c)
  }
  for(const k of ['R','L']){
   const r=k==='R'
   part('01 Sock '+k,'shin'+k,ctx=>sock(ctx,r))
   part('02 Sneaker '+k,'foot'+k,ctx=>shoe(ctx,r,legs[k]))
   for(const t of ['shin','thigh'])part('03 Culotte '+t+' '+k,t+k,ctx=>pants(ctx,t,r,v))
  }
  part('04 Waist','hips',ctx=>pants(ctx,'waist',0,v))
  part('04 Ponytail','head',ctx=>rear(ctx,v))
  for(const [k,[p,q]] of Object.entries(arms)){
   part('05 Upper arm '+k,'shoulder'+k,ctx=>upperArm(ctx,p,q),false)
   part('05 Sleeve '+k,'shoulder'+k,ctx=>sleeve(ctx,p,q,k==='R'),false)
  }
  for(const torso of ['neck','tee','daisy'])part('06 '+torso,'spine',ctx=>tee(ctx,v,torso))
  part('06 Belt','hips',ctx=>pants(ctx,'belt',0,v))
  for(const pass of ['base','ears','skin','eyes','nose','mouth','bangs'])part('07 '+pass,pass==='bangs'?'fringe':'head',ctx=>face(ctx,{...v,pass,pins:showPins}))
  for(const k of ['R','L'])part('08 Forearm '+k,'elbow'+k,ctx=>forearm(ctx,m,k,k==='L'?v.hi:0),false)
  part('08 Hand R','wristR',ctx=>v.delivery?restingPalm(ctx,true):relaxed(ctx,true))
  part('08 Hand L','wristL',ctx=>v.delivery?gesturePalm(ctx,v):waveHand(ctx,v))
 }
 return {paint,manual,pivots}
}
