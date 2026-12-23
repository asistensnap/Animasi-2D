import {gesturePose,gesturePalm,restingPalm} from './gesture.js'
import {lips,mouth} from './speech.js'
import {locks} from './locks.js'
import {Path2D} from '@napi-rs/canvas'
import {create} from '../src/motion.js'
import {portrait,neck} from '../src/portrait.js'
import {phone} from '../src/phone.js'
import {kit,ink,pulse} from './draw.js'
import {arm,watch,relaxed} from './wrist.js'

const blue='#526978',shade='#394e5e',light='#869aa4',seam='#293744'
function overshirt(c,v){
 const {shape,line,flat,frame,grad,dot}=kit(c)
 shape('M302 110 Q326 140 350 110 L366 144 367 284 Q332 292 282 284 L285 159Z',grad(115,292,'#faf5eb','#ede7dc'))
 flat('M296 109 Q326 151 355 108 Q327 159 296 109 M298 167 Q317 264 331 266 L306 260 324 274 301 270Z M349 188 L341 244 326 255 342 250 335 273 355 287Z','#d6ccc2')
 line('M301 116 Q326 147 352 116 M295 280 Q319 285 361 280','#b2a296',.76)
 for(const side of [1,-1])frame(326,0,0,()=>{
   const drift=side*(1.2*v.tie+.52*v.shift)
   const edge=-18+drift
   shape('M-19 106 Q-36 116 -57 124 Q-63 150 -57 194 Q-52 223 -58 253 L-56 262 -60 289 Q-42 296 '+edge+' 290 Q-15 237 -17 168Z',grad(113,295,'#617b8b',blue,'#465d6e'))
   flat('M-57 130Q-55 170 -44 186 L-54 180 Q-51 201 -41 210 L-55 201 Q-52 226 -57 253 L-43 246 -56 262 -59 288 -45 290 -50 284 -35 275 -51 279 Q-43 245 -48 224 L-33 207 -42 211 -51 176Z',shade)
   flat('M-56 125L-34 116 -30 120 -53 128 -56 143Z',light)
   line('M-57 149L-54 172 M-54 218l9 -6 M-56 285Q-42 290 '+(edge-2)+' 286 M-23 151 Q-21 235 '+(edge-6)+' 290',light,.56)
   line('M-24 149 Q-22 235 '+(edge-7)+' 290',shade,.78)
   if(side<0){
    shape('M-50 165L-29 166V191Q-35 195 -48 193Z',blue,seam,.7)
    line('M-49 168l19 1 M-47 172l.9 18 6 1',light,.63)
    flat('M-49 174H-45V180H-49Z','#c9b298')
    for(let y=160;y<286;y+=29){
     const x=-20+drift*Math.max(0,(y-180)/110)
     dot(x,y,1.65,1.68,seam,ink,.46)
     dot(x-.35,y-.52,.88,.48,'#a1adb0')
    }
   }else for(let y=158;y<286;y+=29)line('M-20 '+y+'v4',seam,.68)
   flat('M-46 141 L-23 137 -16 155 -21 126Z',shade)
   shape('M-17 101L-30 111 -43 137 -24 132 -16 150 -13 123Z','#627b8b',seam,1)
   line('M-39 133L-29 114 M-22 131l5 13','#99aab3',.6)
 },side,1)
}
function sleeve(c,right){
 const {frame,shape,line,flat,grad}=kit(c)
 frame(326,0,0,()=>{
  shape('M-45 124 Q-66 119 -75 151 L-87 193 -52 206 Q-40 172 -41 154',grad(125,207,'#627c8b',blue))
  flat('M-56 142Q-58 171 -65 184 L-62 165 -73 195 -53 205 -45 174 -55 187Z',shade)
  line('M-59 130Q-68 136 -75 165 M-82 187L-74 175',light)
  shape('M-87 189 Q-72 196 -51 200 L-54 212 Q-77 208 -91 200Z','#6d8594')
  line('M-88 198 Q-77 203 -56 209','#afbbc0',.58)
  flat('M-66 197L-53 200 -55 211 -68 208Z','#445c6e')
 },right?1:-1,1)
}
function shoe(c,right,leg){
 const {frame,shape,line,flat,dot,grad}=kit(c)
 const step=Math.min(1,leg.inward/12),roll=leg.roll
 // Pull the toe towards the walking axis while leaving the heel on its pivot.
 const toe=-10+6*step+1.25*roll
 frame(right?282:370,578,0,()=>{
  shape('M-16 -3 L17 -3 Q19 10 20 23 Q21 32 17 36 L'+(toe-20)+' 36 Q'+(toe-21)+' 27 '+(toe-16)+' 23 Q-16 15 -16 -3Z',grad(0,35,'#302e34','#4e4d53'))
  flat('M-15 9 Q0 14 17 8 L18 15 Q0 19 -15 14Z M'+(toe-14)+' 28 L-12 9 L5 12 L'+(toe+11)+' 29Z','#302e33')
  shape('M'+(toe+9)+' 28 L11 18 L14 20 L19 14 L19 20 L15 25 L12 23 L'+(toe+12)+' 31Z','#c8c6bf','#363337',.57)
  for(let j=0;j<4;j++){
   const x=toe*(.46+.15*j),y=13+3.2*j
   for(let k of [-1,1])dot(x+k*8,y,1.26,1.33,'#969292',ink)
   line('M'+(x-8)+' '+y+'q7 -2.2 16 0','#eee8df',1.55)
  }
  shape('M'+(toe-20)+' 34 Q'+(toe-20)+' 24 '+toe+' 24 Q'+(toe+15)+' 24 '+(toe+17)+' 34Z','#ebe6de')
  shape('M'+(toe-20)+' 32 Q'+toe+' 36 20 30 L20 37 Q16 42 '+toe+' 42 Q'+(toe-22)+' 42 '+(toe-20)+' 37Z','#e8e2d7')
  flat('M'+(toe-19)+' 38 Q'+toe+' 42 19 35 L19 37 Q10 41 '+toe+' 41 Q'+(toe-18)+' 41 '+(toe-19)+' 38Z','#bbaea0')
  line('M'+(toe-17)+' 35 Q'+toe+' 38 18 33 M13 34v4','#958c85',.65)
 },right?1:-1,1)
}
function denim(c,id,right){
 const {frame,flat,line,shape,grad}=kit(c)
 if(id===5){
  flat('M308 266H344L344 322 326 340 308 322Z','#444248')
  line('M325 291V334L330 339 M335 286V320L325 325','#302d33')
  return
 }
 frame(326,0,0,()=>{
  if(id===4){
   const d='M-51 276Q-58 303 -55 352L-62 441Q-36 455 -14 439L-4 345 1 324 1 277Z'
   flat(d,grad(297,446,'#444248','#535157'))
   flat('M-12 333 L-19 408 -38 437 -19 430 -26 442 -14 439 -4 345 -1 336Z M-49 320 L-55 352 -60 420 -51 399Z','#333138')
   line('M-51 276Q-58 303 -55 352L-62 441 M-14 439L-4 345 0 334')
   line('M-50 302 Q-47 315 -34 319 M-53 337 L-57 427 M-38 432L-25 419','#898489',.66)
  }else{
   const d='M-62 441Q-60 418 -36 419Q-14 417 -14 439 L-22 514 -19 545 -23 558 -22 589 -62 586 -64 564 -61 548Z'
   flat(d,grad(422,581,'#514f55','#45434b'))
   flat('M-60 439L-29 448 -51 450 -55 500 -59 540 -34 521 -59 548 -28 557 -43 560 -63 570 -61 544Z M-25 457 L-32 520 -50 540 -24 527 -21 544 -32 549 -21 550Z','#343238')
   line('M-62 438L-61 548 -64 564 -62 586 -22 589 -23 558 -19 545 -22 514 -14 439')
   line('M-58 451L-57 541 M-57 554l9 6 M-46 441l16 5','#88848a',.74)
   shape('M-64 570L-21 574 -22 590 -63 586Z','#636269')
   line('M-62 573L-24 577 M-61 583L-25 587','#aaa5a3',.65)
  }
 },right?1:-1,1)
}
export function makeAdit(atlas){
 const actor=create(atlas,Path2D)
 const {rig}=actor
 const pivots=Object.fromEntries(rig.bones.map(b=>[b.name,b]))
 function paint(c,{m,v,legs},{showWatch=true,showPhone=true,layer}={}){
  function render(name,bone,paintPart){
   const run=ctx=>{
    ctx.save();ctx.lineJoin=ctx.lineCap='round'
    if(bone)ctx.transform(...m[bone])
    paintPart(ctx)
    ctx.restore()
   }
   if(layer)layer(name,bone??('elbow'+name.at(-1)),run)
   else run(c)
  }
  for(const p of rig.pieces){
   const id=parseInt(p.name),r=p.name.endsWith('R')
   if([1,10,11,12,15].includes(id))continue
   const name=p.bone==='wristL'&&showPhone?'14 Grip and phone L':p.name
   render(name,id===13?null:p.bone,ctx=>{
    const draw=()=>rig.drawPart(ctx,p,v)
    if(id===22&&v.lip){
     const a=v.yaw*.611
     mouth(ctx,v,326.76+22.54*Math.sin(a),88.22,-.052*v.yaw,1-.15*v.yaw*v.yaw)
    }else if(id===24||id===25)locks(ctx,v,id===25)
    else if(id===2)shoe(ctx,r,legs[r?'R':'L'])
    else if([3,4,5].includes(id))denim(ctx,id,r)
    else if(id===8)sleeve(ctx,r)
    else if(id===9)overshirt(ctx,v)
    else if(id===13)arm(ctx,m,v,r)
    else if(id===14&&r&&v.delivery)restingPalm(ctx,false)
    else if(id===14&&!r&&!showPhone&&v.delivery)gesturePalm(ctx,v)
    else if(id===14&&(r||!showPhone))relaxed(ctx,r)
    else if(id===14){phone(ctx,Path2D,v);kit(ctx).line("M-8 -3.7L-8 -1.8 M8 -3.7L8 -1.8","#372125",.86)}
    else if(p.bone==='neck')neck(ctx,Path2D,v)
    else if(['head','fringe'].includes(p.bone)){
     if(id===16&&v.lip){ctx.translate(0,69);ctx.scale(1,1+.009*v.lip[0]);ctx.translate(0,-69)}
     portrait(ctx,Path2D,p,v,draw,()=>rig.drawPart(ctx,rig.pieces.find(x=>x.name==='17 Ears'),v))
    }
    else draw()
   })
   if(id===14&&r&&showWatch)render('14 Watch R','elbowR',watch)
  }
 }
 // Sample the rig on both sides of the shutter. Keep planted feet exact.
 function pose(t,turn=null){
  let z=actor.pose(t,turn)
  let poses=[-2,-1,1,2].map(i=>actor.pose(Math.max(0,Math.min(7.999,t+i*.026)),turn))
  const softened=get=>(get(poses[0])+4*get(poses[1])+6*get(z)+4*get(poses[2])+get(poses[3]))/16
  for(let name of Object.keys(z.m)){
   if(name.startsWith('foot'))continue
   z.m[name]=z.m[name].map((_,i)=>softened(p=>p.m[name][i]))
  }
  for(let k of ['yaw','hairSwing','nod','reach','gripTurn','look','lookY','browL','browR','smile','tie','shift'])z.v[k]=softened(p=>p.v[k])
  z.v.smile+=.45*pulse(t,.46,1.23,2.14,2.53)
  z.m.fringe=z.m.head.slice()
  return z
 }
 // Manual posing uses an independent lift channel, anchored at the shoulder.
 function manual({delivery,lift=0,turn=0,step=0,smile=0,blink=0,lip=lips.rest,accent=0,nod=0}={}){
  const body=pose(step,turn)
  if(lift>0&&!delivery){
   const a=pose(4.72+lift*1.16,turn),anchor=pivots.shoulderL
   const onShoulder=(mat)=>[mat[0]*anchor.x+mat[2]*anchor.y+mat[4],mat[1]*anchor.x+mat[3]*anchor.y+mat[5]]
   const target=onShoulder(body.m.shoulderL),source=onShoulder(a.m.shoulderL)
   const mix=Math.min(1,lift*4)
   const w=mix*mix*(3-2*mix)
   for(const name of ['shoulderL','elbowL','wristL']){
    const src=a.m[name].slice()
    src[4]+=target[0]-source[0];src[5]+=target[1]-source[1]
    body.m[name]=body.m[name].map((x,i)=>x+w*(src[i]-x))
   }
   body.v.reach=a.v.reach;body.v.gripTurn=a.v.gripTurn
  }
  const down=lift*lift*(3-2*lift)
  const angle=nod+down*(.045+.12*turn)
  const co=Math.cos(angle),si=Math.sin(angle),n=body.m.neck
  const u=n[0]*326+n[2]*103+n[4],v=n[1]*326+n[3]*103+n[5]
  for(const key of ['head','fringe']){
   const [a,b,c,d,x,y]=body.m[key]
   body.m[key]=[co*a-si*b,si*a+co*b,co*c-si*d,si*c+co*d,
    u+co*(x-u)-si*(y-v)-1.9*down,v+si*(x-u)+co*(y-v)+2.3*down]
  }
  const tension=Math.max(0,-smile)
  Object.assign(body.v,{lip,smile,blink,browR:.13*smile+.65*accent,browL:.26*smile+.45*accent,tiltR:.61*tension,tiltL:.54*tension,look:turn*.56+.08*lift,lookY:down*1.9,open:1-down*.19-.16*tension+.06*accent})
  if(delivery){
   const h=body.m.shoulderL,[a,b,c,d,e,f]=h
   const u=385*a+146*c+e,w=385*b+146*d+f
   const angle=-.028-.222*delivery.amount
   const co=Math.cos(angle),si=Math.sin(angle)
   body.m.shoulderL=[co,si,-si,co,u-385*co+146*si,w-385*si-146*co]
   gesturePose(body,false,delivery)
  }
  return body
 }
 return {pose,paint,pivots,manual}
}
