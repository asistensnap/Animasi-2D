import React from 'react'
import {AbsoluteFill,Img,staticFile} from 'remotion'
import data from './generated.json'
type RigData={width:number,height:number,pivots:Record<string,number[]>,offsets:Record<string,number[]>,layers:Record<string,string>}
export const rigs:Record<string,RigData>=data.rigs
const xy=([x,y]:number[])=>x+'px '+y+'px'
const move=([x,y]:number[])=>'translate('+x+'px,'+y+'px)'
export function Rig({id,x,y,scale,pose,eyes,mouth,tilt=0,left=0,right=0,raise=8,breath=0,rig=rigs[id],guides=false}:{
 id:string,x:number,y:number,scale:number,pose:string,eyes:string,mouth:string,tilt?:number,left?:number,right?:number,raise?:number,breath?:number,rig?:RigData,guides?:boolean
}){
 const {width,height,pivots:p,offsets:o,layers}=rig
 const layer=(key:string,transform?:string,origin?:number[])=>layers[key]?
  <Img src={staticFile('characters/'+id+'/'+layers[key])} style={{position:'absolute',left:0,top:0,width,height,transform,transformOrigin:origin&&xy(origin)}}/>:null
 const head=move(o.head)+' rotate('+tilt+'deg)'
 const arm=(key:string,angle:number)=>{
  const tween='arm_left_raise_'+raise
  const name=key==='arm_left'&&layers[tween]?tween:key+'_'+pose
  return layer(layers[name]?name:key,move(o[key])+' rotate('+angle+'deg)',p[key])
 }
 return <div style={{position:'absolute',width,height,transformOrigin:'0 0',transform:move([x,y])+' scale('+scale+') '+move(p.root.map(v=>-v))}}>
  <AbsoluteFill style={{transformOrigin:xy(p.root),transform:'scaleY('+(1+breath/height)+')'}}>
   {layer('hair_back',head,p.neck)}
   {arm('arm_right',right)}
   {pose==='idle'&&arm('arm_left',left)}
   {layer('body_'+pose)}
   {pose!=='idle'&&arm('arm_left',left)}
   <AbsoluteFill style={{transformOrigin:xy(p.neck),transform:head}}>
    {layer('head_base')}{layer('eyes_'+eyes,move(o.eyes))}{layer('mouth_'+mouth,move(o.mouth))}{layer('glasses')}
   </AbsoluteFill>
   {guides&&Object.entries(p).map(([key,[u,v]])=><div key={key} style={{position:'absolute',left:u-5,top:v-5,width:10,height:10,border:'1.5px solid #ff4358',borderRadius:12,background:'#ff436644',boxSizing:'border-box'}}/>)}
  </AbsoluteFill>
 </div>
}
