import React,{useLayoutEffect,useRef,useMemo,useState} from 'react'
import {staticFile,delayRender,continueRender,cancelRender} from 'remotion'
import {lips,mix,makeAdit,makeNara} from './cast-browser'
import {rigs} from './Rig'
import data from './generated.json'
const {sin,cos,PI,min,max}=Math
const ease=(x:number)=>{const u=max(0,min(1,x));return u*u*(3-2*u)}
const ramp=(t:number,a:number,b:number)=>ease((t-a)/(b-a))
const pulse=(t:number,a:number,b:number,c:number,d:number)=>ramp(t,a,b)-ramp(t,c,d)
const beat=(t:number,c:number,w:number)=>Math.exp(-(((t-c)/w)**2))
const actors=data.episode.actors
type Cue={start:number,end:number,form?:string,value:string}
type Track={seconds:number,cues:Cue[],words?:{start:number,end:number,text:string}[]}
const tracks:Record<string,Track>=data.tracks
const mapping:Record<string,string>={A:'M',B:'S',C:'E',D:'A',E:'O',F:'U',G:'F',H:'L',X:'rest'}
function articulation(cues:Cue[],t:number){
 let shape=lips.rest
 for(const c of cues){
  const form=c.form||mapping[c.value]
  // Start a closure a little earlier. Vowels retain their duration and volume.
  const lead=form==='M'?.069:.054
  if(t<c.start-lead)break
  const u=ramp(t,c.start-lead,c.start+min(.041,(c.end-c.start)*.33))
  shape=mix(shape,lips[form],u)
 }
 return shape
}
function point(ctx:CanvasRenderingContext2D,m:number[],curl:number,dt:number){
 ctx.save()
 ctx.transform(m[0],m[1],m[2],m[3],m[4],m[5])
 ctx.translate(400,317)
 ctx.rotate(.78*curl-PI)
 const line=(s:string,w=.72,color='#40252a')=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke(new Path2D(s))}
 const fill=(s:string,color:string)=>{ctx.fillStyle=color;ctx.fill(new Path2D(s))}
 // Left palm, facing camera. The thumb overlaps the folded little finger.
 const second=pulse(dt,1.405,1.585,2.49,2.70),third=pulse(dt,2.03,2.22,2.48,2.68)
 const one=pulse(dt,.46,.78,2.5,2.71)
 const palm='M-8 1 Q-10 -5 -11 -13 L-11 -21 Q-7 -25 8 -23 Q13 -21 10 -9 L8 1'
 fill(palm+' L7 4 -6 3Z','#e6a06d')
 line(palm,.86)
 for(const [x,length,spread,extension] of [[-8,19,-.075-.18*second,one],[-2,22,.092-.10*third,second],[4,19,.23,third],[9,14,.31,0]]){
  ctx.save()
  ctx.translate(x,-19)
  ctx.rotate(spread*extension)
  const w=x===9?2.35:2.82
  const tip=-5-(length-5)*extension
  const path='M'+(-w)+' .7 L'+(-w)+' '+(tip+1.4)+' Q'+(-w+.2)+' '+(tip-1.7)+' 0 '+(tip-1.7)+' Q'+w+' '+(tip-1.7)+' '+w+' '+(tip+2)+' L'+w+' .6'
  fill(path+' Z','#e6a06d')
  line(path,.8)
  line('M-1.5 '+(tip*.54)+' l2.8 .3',.48,'#ac6440')
  if(extension<.93){
   ctx.globalAlpha=1-extension
   fill('M-2.5 -1 Q-2.8 6 0 6 Q2.7 6 2.6 -1Z','#dc8e5f')
   line('M-2.5 -1 Q-2.8 6 0 6 Q2.7 6 2.6 -1',.62,'#894f35')
  }
  ctx.restore()
 }
 const thumb='M-9 -4 Q-15 -11 -11 -15 L-4 -16 L3 -17 Q7 -16 4 -13 L-3 -10 L-5 -7'
 fill(thumb+'Z','#e6a06d')
 line(thumb,.78)
 line('M-5 -12L-4 -15 M6 -11l-2 3',.52,'#985533')
 ctx.restore()
}
function perform(ctx:CanvasRenderingContext2D,cast:ReturnType<typeof makeNara>,id:string,t:number){
 const n=id==='karakter_b',rig=rigs[id]
 const line=data.episode.dialog.find(d=>d.actor===id&&t>=d.start-.28&&t<=d.start+tracks[d.id].seconds+.32)
 const local=line?t-line.start:0,track=line&&tracks[line.id],duration=track?.seconds||0
 const dt=local,lip=track?articulation(track.cues,dt):lips.rest
 const speak=track?pulse(dt,-.16,.08,duration-.17,duration+.14):0
 const emphasis=(track?.words||[]).reduce((k,w,i)=>k+(i%2?.68:1)*beat(dt,w.start+.126,.115),0)
 const glance=(u:number)=>n?-.61+.56*pulse(u,3.44,4.17,6.12,6.94)-.2*pulse(u,7.19,7.58,8.16,8.93):
  .41-.37*pulse(u,.04,.57,3.19,3.9)+.32*pulse(u,3.18,3.83,6.2,7.12)-.29*pulse(u,6.65,7.21,9.03,9.74)
 const turn=glance(t)+.018*sin(3.2*t)
 const trail=glance(t-.155)-turn
 const blink=max(...(n?[.69,2.61,3.78,5.21,6.65,8.83]:[.22,1.09,3.57,5.89,6.93,8.95]).map(c=>pulse(t,c-.083,c,c+.031,c+.14)))
 const surprise=n?pulse(t,7.18,7.46,7.68,8.1):pulse(t,1.01,1.29,1.68,2.05)
 const stern=n?0:pulse(t,8.43,8.69,8.99,9.43)
 const smiling=n?pulse(t,4.59,5.13,5.59,6.21):pulse(t,3.23,3.89,4.43,5.08)
 const smile=.09+.58*smiling-.72*stern+.055*sin(t*2.5)-.24*surprise
 const gesture=track?pulse(dt,-.22,n?.56:.54,duration-(line?.pose==='point'?.19:.48),duration+.20):0
 const pointing=line?.pose==='point'
 const lift=gesture*((n?.91:pointing?.776:.725)+.035*emphasis+.018*sin(dt*5.2))
 const wave=.19*sin((dt-.19)*10.3)*pulse(dt,.28,.63,1.33,1.84)
 const nod=.016*sin(t*3.1+(n?.2:2))+.041*emphasis-.042*surprise+.023*smiling
 const p=cast.manual({turn,blink,lift,wave,lip,smile,nod:n?0:nod-lift*lift*(3-2*lift)*(.045+.12*turn),accent:surprise+.43*emphasis})
 const {m,v}=p
 if(n){
  // The ponytail, fringe and face share a pivot. Only the loose hair lags.
  const a=nod+.013*cos(t*3)+.035*smiling
  const [xx,yx,xy,yy]=m.head
  m.head.splice(0,4,cos(a)*xx-sin(a)*yx,sin(a)*xx+cos(a)*yx,cos(a)*xy-sin(a)*yy,sin(a)*xy+cos(a)*yy)
  m.fringe=m.head.slice()
  v.trail+=trail*.44+.029*sin(t*4.1)
  v.brow+=.53*surprise
 }else{
  v.lookY=.07*sin(t*2.2)-.27*surprise
  v.open=1+.32*surprise-.18*stern
  v.hairSwing=trail*5+.28*sin(3.15*t)
 }
 v.look=glance(t+.145)*1.18+.04*sin(t*3.2)
 const phase=n?1.3:0
 const breath=1.38*sin(t*2.32+phase)+.42*sin(t*3.9+phase)+.73*emphasis
 const sway=2.85*sin(t*1.62+phase)+3.8*turn+(n?-1:1)*speak*1.8
 const o=rig.offsets
 cast.paint(null,p,{showPhone:false,layer:(name,bone,draw)=>{
  ctx.save()
  const head=bone==='head'||bone==='fringe'
  const part=head?o.head:/shoulder|elbow|wrist/.test(bone)?o[bone.endsWith('L')?'arm_left':'arm_right']:[0,0]
  const face=/mouth/i.test(name)?o.mouth:/sclera|pupil|eyelids|brow|eyes/i.test(name)?o.eyes:[0,0]
  if(!/foot|shin|thigh|hips/.test(bone))ctx.translate(sway,-breath+.94*emphasis-2.4*surprise)
  ctx.translate(part[0]+face[0],part[1]+face[1])
  if(!n&&pointing&&bone==='wristL'&&lift>.37)point(ctx,m.wristL,ramp(lift,.37,.76),dt)
  else draw(ctx)
  ctx.restore()
 }})
}
export function Performance({index,t}:{index:number,t:number}){
 const ref=useRef<HTMLCanvasElement>(null)
 const {id,x,y,scale}=actors[index],rig=rigs[id]
 const [atlas,setAtlas]=useState<HTMLImageElement|null>(null)
 const [handle]=useState(()=>delayRender('Loading character atlas'))
 React.useEffect(()=>{
  let valid=true
  const img=new Image()
  img.onload=()=>{if(valid)setAtlas(img)}
  img.onerror=()=>{if(valid)cancelRender(new Error('Adit atlas'))}
  img.src=staticFile('characters/karakter_a/atlas-adit.png')
  return ()=>{valid=false}
 },[])
 const cast=useMemo(()=>atlas?(id==='karakter_b'?makeNara():makeAdit(atlas)):null,[atlas,id])
 useLayoutEffect(()=>{
  if(!cast||!ref.current)return
  const c=ref.current.getContext('2d')!
  c.setTransform(1,0,0,1,0,0)
  c.clearRect(0,0,c.canvas.width,c.canvas.height)
  c.scale(2.5,2.5)
  c.translate(-126,0)
  c.lineJoin=c.lineCap='round'
  perform(c,cast,id,t)
  continueRender(handle)
 },[cast,t,id,handle])
 return <canvas ref={ref} width={1000} height={1600} style={{position:'absolute',width:400*scale,height:640*scale,left:x-rig.pivots.root[0]*scale,top:y-rig.pivots.root[1]*scale}}/>
}
