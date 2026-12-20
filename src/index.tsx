import React from 'react'
import {AbsoluteFill,Composition,registerRoot,getRemotionEnvironment} from 'remotion'
import {z} from 'zod'
import {Episode} from './Episode'
import {Rig,rigs} from './Rig'
import sceneData from './generated.json'
const {episode}=sceneData
const slider=z.number().min(-90).max(90)
const schema=z.object({
 actor:z.enum(Object.keys(rigs) as [string,...string[]]),pose:z.enum(['idle','talk','point']),
 eyes:z.enum(['open','side','happy','blink','shock','angry']),mouth:z.enum(['A','B','C','D','E','F','G','H','X']),
 zoom:z.number().min(1).max(5),guides:z.boolean(),tilt:slider,left:slider,right:slider,
 headX:slider,headY:slider,eyesX:slider,eyesY:slider,mouthX:slider,mouthY:slider,
 armLeftX:slider,armLeftY:slider,armRightX:slider,armRightY:slider,
 pivotLeftX:slider,pivotLeftY:slider,pivotRightX:slider,pivotRightY:slider,neckX:slider,neckY:slider
})
const defaults:z.infer<typeof schema>={actor:episode.actors[0].id,pose:'talk',eyes:'open',mouth:'D',zoom:1,guides:true,tilt:0,left:0,right:0,headX:0,headY:0,eyesX:0,eyesY:0,mouthX:0,mouthY:0,armLeftX:0,armLeftY:0,armRightX:0,armRightY:0,pivotLeftX:0,pivotLeftY:0,pivotRightX:0,pivotRightY:0,neckX:0,neckY:0}
function Calibrator(p:z.infer<typeof schema>){
 const rig=structuredClone(rigs[p.actor])
 const shift=(xy:number[],x:number,y:number)=>{xy[0]+=x;xy[1]+=y}
 const {offsets:o,pivots:v}=rig
 shift(o.eyes,p.eyesX,p.eyesY);shift(o.mouth,p.mouthX,p.mouthY);shift(o.head,p.headX,p.headY)
 shift(o.arm_left,p.armLeftX,p.armLeftY);shift(o.arm_right,p.armRightX,p.armRightY)
 shift(v.neck,p.neckX,p.neckY);shift(v.arm_left,p.pivotLeftX,p.pivotLeftY);shift(v.arm_right,p.pivotRightX,p.pivotRightY)
 const a=episode.actors.find(a=>a.id===p.actor)!
 const json=JSON.stringify({id:p.actor,pivots:v,offsets:o},null,2)
 return <AbsoluteFill style={{background:'#e4eee9',fontFamily:'Arial',color:'#dceeea'}}>
  <AbsoluteFill style={{backgroundImage:'linear-gradient(#19395310 1px, transparent 1px),linear-gradient(90deg,#19395310 1px,transparent 1px)',backgroundSize:'32px 32px'}}/>
  <Rig {...p} id={a.id} x={399} y={40+v.root[1]*p.zoom} scale={p.zoom} rig={rig}/>
  <div style={{position:'absolute',top:0,right:0,width:420,height:'100%',background:'#162c37',padding:'44px 34px',boxSizing:'border-box'}}>
   <div style={{fontSize:17,letterSpacing:3,color:'#80dbca'}}>KALIBRASI RIG</div>
   <h1 style={{fontSize:48,margin:'12px 0 30px'}}>{a.name}</h1>
   <div style={{fontSize:23,marginBottom:24}}>{p.pose}　/　{p.eyes}　/　{p.mouth}</div>
   {[v,o].map((set,i)=><div key={i} style={{font:'19px monospace',marginBottom:26}}>
    <strong style={{color:'#8ddbc8'}}>{i?'OFFSET':'PIVOT'}　(px)</strong>
    {Object.entries(set).map(([k,xy])=><div key={k} style={{display:'flex',justifyContent:'space-between',marginTop:9}}><span>{k}</span><span>{xy.join(' , ')}</span></div>)}
   </div>)}
   {getRemotionEnvironment().isStudio&&<a style={{color:'#90f2d1',fontSize:21,pointerEvents:'auto'}} href={'data:application/json;charset=utf-8,'+encodeURIComponent(json)} download={a.id+'-kalibrasi.json'}>Unduh kalibrasi</a>}
  </div>
 </AbsoluteFill>
}
function Root(){
 return <>
  <Composition id="TestEpisode" component={Episode} width={episode.width} height={episode.height} fps={episode.fps} durationInFrames={Math.round(episode.duration*episode.fps)}/>
  <Composition id="RigCalibrator" component={Calibrator} schema={schema} defaultProps={defaults} width={1280} height={720} fps={25} durationInFrames={100}/>
 </>
}
registerRoot(Root)
