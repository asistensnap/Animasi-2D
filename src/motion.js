import {Vector3, PerspectiveCamera, MathUtils} from 'three'
import {makeRig} from './rig.js'
import {portrait,neck} from './portrait.js'
import {phone} from './phone.js'
const {lerp,smoothstep:s,clamp}=MathUtils
const V=(...p)=>new Vector3(...p)
const pi=Math.PI
export const length=8
export const steps=[
 // lift, touch, foot, from, to. Landing positions are in world space.
 [.63,1.17,'R',0,111,0,15],[1.24,1.73,'L',0,242,0,14],[1.8,2.3,'R',111,362,15,5],[2.39,2.97,'L',242,374,14,6],
 [4.55,5.13,'L',374,482,6,15],[5.21,5.72,'R',362,610,5,0],[5.80,6.38,'L',482,610,15,0]
]
function move(t){
 const points=[[.48,0,0],[1.17,53,205],[1.73,175,226],[2.3,303,204],[3.09,368,0],[4.39,368,0],[5.13,422,202],[5.72,546,204],[6.52,610,0],[8,610,0]]
 for(let i=1;i<points.length;i++){
  let [a,x,d]=points[i-1],[b,y,e]=points[i]
  if(t<=b){
   const u=clamp((t-a)/(b-a),0,1)
   return lerp(x,y,s(u,0,1))+(b-a)*u*(1-u)*(d*(1-u)-e*u)
  }
 }
 return 610
}
function stride(t,k){
 let z=0,height=0,roll=0,inward=0
 for(let [a,b,foot,from,to,startX,endX] of steps){
  if(k!==foot||t<a)continue
  let u=clamp((t-a)/(b-a),0,1),h=Math.sin(pi*u),amt=(to-from)/250
  z=lerp(from,to,s(u,.045,.98))
  height=(16+19*amt)*h**1.62*(1.22-.54*u)
  roll=h*h*(1-u)*1.9
  inward=lerp(startX,endX,s(u,.04,.97))+3.2*h*h
 }
 return {z,height,roll,inward}
}
function point(m,{x,y}){return V(m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5],0)}
// Map the original local skeleton to projected joint endpoints. Preserve transverse width.
function span(a,b,p,q,width=1){
 const r=Math.hypot(b.x-a.x,b.y-a.y),h=Math.hypot(q.x-p.x,q.y-p.y)
 const u=(b.x-a.x)/r,v=(b.y-a.y)/r,X=(q.x-p.x)/h,Y=(q.y-p.y)/h
 const A=X*u*h/r+Y*v*width,B=Y*u*h/r-X*v*width,C=X*v*h/r-Y*u*width,D=Y*v*h/r+X*u*width
 return [A,B,C,D,p.x-A*a.x-C*a.y,p.y-B*a.x-D*a.y]
}
function attach(a,p,z=1,h=z,r=0){
 let A=Math.cos(r)*z,B=Math.sin(r)*z,C=-Math.sin(r)*h,D=Math.cos(r)*h
 return [A,B,C,D,p.x-A*a.x-C*a.y,p.y-B*a.x-D*a.y]
}
export function create(atlas,Path){
 const rig=makeRig(atlas,Path),bones=Object.fromEntries(rig.bones.map(b=>[b.name,V(b.x,b.y,0)]))
 let focus=1480
 const cam=new PerspectiveCamera(2*Math.atan(320/focus)*180/pi,1,.1,5000)
 cam.position.set(326,-270,focus)
 cam.updateMatrixWorld()
 const proj=p=>{
  let q=V(p.x,-p.y,p.z).project(cam)
  return V(326+320*q.x,270-320*q.y,0)
 }
 function pose(t,turn=null,study=false){
  const f=(a,b)=>s(t,a,b),pulse=(a,b,c,d)=>f(a,b)-f(c,d)
  const key=(...knots)=>knots.slice(1).reduce((v,[x,y],i)=>v+f(knots[i][0],x)*(y-knots[i][1]),knots[0][1])
  const ask=pulse(5.12,5.64,7.38,7.97)
  const gaze=pulse(2.34,2.45,4.06,4.19)+.82*pulse(4.98,5.11,7.28,7.46)
  const yaw=turn??(.97*pulse(2.48,2.95,4.22,4.73)+.03*pulse(2.68,2.91,2.95,3.16)+.76*ask)
  const nod=1.38*pulse(2.46,2.67,2.69,3.02)+.7*pulse(3.37,3.65,3.78,4.1)+1.14*pulse(4.2,4.43,4.44,4.78)+2.4*pulse(5,5.24,5.27,5.57)-1.7*ask+2*pulse(5.96,6.13,6.14,6.42)
  const react=pulse(2.47,2.84,4.12,4.69),smile=pulse(5.72,6.51,7.17,7.93)
  const follow=pulse(2.62,3.14,4.31,4.87)+.69*pulse(5.3,5.86,7.55,7.99)
  const active=pulse(.31,.8,2.63,3.35)+pulse(4.23,4.81,6.17,6.78)
  const breath=Math.sin(t*pi*.75),progress=move(t),legs={R:stride(t,'R'),L:stride(t,'L')}
  focus=2090-progress
  cam.position.z=focus
  cam.fov=2*Math.atan(320/focus)*180/pi
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  let sway=0,boost=0,compression=0
  for(let [a,b,k] of steps){
   sway+=(k==='R'?1:-1)*Math.cos(pi*.5*clamp((t-(a+b)/2)/((b-a)*.79),-1,1))**2
   boost+=Math.sin(pi*clamp((t-a)/(b-a),0,1))**2
   const weightShift=(t-b-.044)/.315
   if(Math.abs(weightShift)<1)compression+=(b===2.97||b===6.38?2.5:6.3)*Math.cos(weightShift*pi/2)**2
  }
  const weight=key([0,0],[2.78,0],[3.23,-4.5],[4.19,-3.4],[4.91,0],[6.33,0],[6.7,2],[7.95,0])
  const shift=5.8*sway+weight
  const dip=compression*.86+active*1.6-boost*.45
  const swing=at=>(stride(at,'L').z-stride(at,'R').z)/130
  const arm=.35*swing(t-.082)+.65*swing(t+.012),trail=.5*swing(t-.15)+.5*swing(t-.02)
  const v={...rig.rest,shift,lift:dip-1.1*breath,lean:.37*sway-.46*react+.24*breath,nod,
   neck:-.38*sway,head:.58*arm+key([0,0],[.6,.5],[2.36,-.2],[2.63,.84],[3.07,-.8],[3.75,.55],[4.08,-.32],[4.42,.85],[4.92,0],[6.43,1.1],[6.85,-1.6],[8,0]),
   tie:2.35*trail+1.5*sway-1.3*react,fringe:.42*trail+.24*breath+.66*pulse(2.62,2.92,2.98,3.31),
   blink:Math.max(...[.48,2.661,4.434,6.51].map(a=>pulse(a-.07,a,a+.028,a+.128))),
   look:turn==null?gaze-.42*yaw+.16*pulse(1.23,1.43,2.1,2.23)-.16*pulse(3.31,3.42,3.74,3.84):.58*yaw,
   lookY:-.41*react+.44*pulse(.41,.74,1.05,1.64)+.98*pulse(3.29,3.45,3.7,3.88),
   open:1+.35*pulse(2.34,2.51,2.88,3.27)-.14*react-.19*smile,
   browR:-.56*react+.54*smile+.65*pulse(2.44,2.56,2.77,3.13),browL:.94*react+.24*smile-.61*pulse(3.32,3.63,3.87,4.12),tiltR:.48*react,tiltL:-.29*react,
   smile:-.21*react+1.04*smile,talk:0,yaw}
  if(study){
   const breath=Math.sin((t-1)*Math.PI/2)*pulse(0,.5,7.45,8)
   const lead=turn==null?follow:yaw
   Object.assign(v,{lean:.15*breath+.47*lead,shift:1.7*lead,lift:-.62*breath+.52*lead,
    neck:-.72*lead,head:-.8*yaw+.74*nod+.7*pulse(3.14,3.64,3.86,4.18)-1.8*smile,
    tie:-1.25*lead,fringe:.26*breath+.5*nod,shoulderR:-.45*lead,shoulderL:1.2*lead})
   if(turn==null&&t<2.34)v.look=0
   v.lookY=-.35*yaw+.85*pulse(3.31,3.45,3.7,3.9)
  }
  // Only the loose end of the curl trails the skull, then settles.
  v.hairSwing=turn==null?2.7*pulse(2.51,2.73,2.74,2.94)-1.4*pulse(2.81,2.97,3,3.23)
     -2.5*pulse(4.24,4.46,4.52,4.72)+1.2*pulse(4.6,4.72,4.76,4.96):0
  v.hairSwing+=2.1*pulse(5.21,5.41,5.46,5.62)-.97*pulse(5.52,5.64,5.69,5.94)-1.9*pulse(7.45,7.66,7.71,7.96)
  v.browR+=.84*pulse(5.19,5.46,6.28,6.6)
  v.browL+=.53*ask
  v.lookY-=.35*ask
  if(v.blink>.80)v.blink=1
  const m=rig.solve(v)
  if((!t || t===8)&&!yaw)return {m:rig.solve(rig.rest),v:{...rig.rest,yaw,nod:0,look:0},progress,legs}
  // Thorax and pelvis counter-rotate. Let the neck lead the shoulders on the glance.
  const twist=study?0:.77*arm+1.04*follow
  for(const name of ['spine','neck','head','fringe','tie']){
   m[name][4]+=twist*1.15
   if(name==='head'||name==='fringe'){m[name][4]-=2.55*yaw;m[name][5]+=nod+1.35*yaw}
  }
  if(study)return {m,v,progress:0,legs}
  m.hips=attach(bones.hips,V(326+shift,286+dip,0),1,1,-sway*.024)
  for(let k of ['R','L']){
   const dir=k==='R'?-1:1,l=legs[k],a=bones['thigh'+k],b=bones['shin'+k],c=bones['foot'+k]
   const hip=point(m.hips,a),z=l.z-progress,foot=V(c.x-dir*l.inward,c.y-l.height,z)
   const axis=foot.clone().sub(hip),dist=axis.length();axis.normalize()
   // The knee bends forward, with a small outward pole vector for the trouser silhouette.
   const pole=V(dir*.029,0,1);pole.addScaledVector(axis,-axis.dot(pole)).normalize()
   const along=(dist*dist+a.distanceToSquared(b)-b.distanceToSquared(c))/(2*dist)
   const bend2=a.distanceToSquared(b)-along*along
   const bend=Math.sqrt((bend2+Math.hypot(bend2,55))*.5)
   const knee=hip.clone().addScaledVector(axis,along).addScaledVector(pole,bend)
   const contact=proj(foot),size=focus/(focus-z)
   m['thigh'+k]=span(a,b,hip,proj(knee))
   m['shin'+k]=span(b,c,proj(knee),contact,size)
   m['foot'+k]=attach(c,contact,size,size*(1+.12*l.roll),dir*.045*l.roll)
   l.shadow=proj(V(c.x-dir*l.inward,620,z))
   const shoulder=bones['shoulder'+k],elbow=bones['elbow'+k],wrist=bones['wrist'+k]
   const p=point(m.spine,shoulder),fwd=-dir*arm,lag=-dir*trail
   const q=point(m.spine,elbow),r=point(m.spine,wrist)
   p.y+=dir*twist*1.5
   q.x+=dir*(active*1.8-4*fwd);q.z=34*fwd
   q.y-=q.z*q.z/174
   r.x+=dir*(active*.8-(lag>0?21:8)*lag);r.z=q.z+18*lag+25*Math.max(0,lag)
   r.y-=q.z*q.z/174+(r.z-q.z)**2/168
   // A flexed elbow brings the phone forward in depth before lifting it.
   let wristTilt=.084*trail
   if(k==='L'){
    const raise=pulse(4.79,5.62,6.91,7.87),reach=pulse(4.89,5.77,6.74,7.79)
    v.reach=reach
    const askBeat=pulse(5.94,6.18,6.29,6.6)
    const swingOut=4*reach*(1-reach)
    const lead=reach*2.46+.075*askBeat
    const flex=reach*.78+swingOut*.67
    const x=r.x-q.x,y=r.y-q.y
    const len=Math.hypot(x,y,r.z-q.z),bearing=Math.atan2(x,y)+lead
    q.x+=9*raise+3*swingOut
    q.y-=3*raise+2*askBeat
    q.z=lerp(q.z,17+5*askBeat,raise)
    const depth=lerp(Math.asin((r.z-q.z)/len),flex,Math.min(1,raise*1.5))
    r.x=q.x+Math.sin(bearing)*len*Math.cos(depth)
    r.y=q.y+Math.cos(bearing)*len*Math.cos(depth)
    r.z=q.z+len*Math.sin(depth)
    wristTilt=lerp(wristTilt,-.06,raise)-lead-.31*pulse(5.16,5.85,6.8,7.55)
    v.gripTurn=swingOut
   }
   m['shoulder'+k]=span(shoulder,elbow,p,proj(q))
   m['elbow'+k]=span(elbow,wrist,proj(q),proj(r),1+r.z/2600)
   m['wrist'+k]=attach(bones['wrist'+k],proj(r),1+r.z/1700,1+r.z/1700,wristTilt)
  }
  return {m,v,progress,legs}
 }
 function paint(c,{m,v},show=false){
  for(let part of rig.pieces){
   if(part.variant==='open')continue
   c.save();c.transform(...m[part.bone])
   const draw=()=>rig.drawPart(c,part,v)
   if(part.bone==='wristL')phone(c,Path,{reach:0,gripTurn:0,...v})
   else if(v.yaw>0 && part.bone==='neck')neck(c,Path,v)
   else if(v.yaw>0 && (part.bone==='head'||part.bone==='fringe'))portrait(c,Path,part,v,draw,()=>rig.drawPart(c,rig.pieces.find(p=>p.name==='17 Ears'),v))
   else draw()
   c.restore()
   // Complete the outer silhouette between the sleeve-side elbow and rotating forearm.
   if(part.bone==='elbowL'&&v.reach>.56){
    const a=point(m.shoulderL,{x:394,y:245}),b=point(m.elbowL,{x:381,y:232})
    if(b.x>a.x){
     c.save()
     c.lineCap='round';c.lineWidth=.91;c.strokeStyle='#251d20'
     c.beginPath();c.moveTo(a.x,a.y)
     c.quadraticCurveTo(lerp(a.x,b.x,.6),a.y,b.x,b.y)
     c.stroke();c.restore()
    }
   }
  }
  if(show){
   c.save();c.lineWidth=1.6;c.strokeStyle='#04d9bb';c.fillStyle='#163433'
   for(let b of rig.bones){
    let p=point(m[b.name],b),par=b.parent||('shin'+b.name.slice(-1))
    if(m[par]){
     let q=point(m[par],bones[par]);c.beginPath();c.moveTo(q.x,q.y);c.lineTo(p.x,p.y);c.stroke()
    }
    c.beginPath();c.arc(p.x,p.y,3.6,0,pi*2);c.fill();c.stroke()
   }c.restore()
  }
 }
 return {rig,pose,paint,proj}
}
