import React from 'react'
import {AbsoluteFill,Img,Sequence,Html5Audio,staticFile,useCurrentFrame,interpolate,Easing} from 'remotion'
import {Performance} from './Performance'
import {Rig,rigs} from './Rig'
import data from './generated.json'
type Track={seconds:number,audio:string,cues:{start:number,end:number,value:string}[]}
const tracks:Record<string,Track>=data.tracks
const ep=data.episode as typeof data.episode & {music?:string}
const {width:w,height:h,fps,actors,dialog,camera,effects}=ep
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const
const frameAt=(s:number)=>Math.round(s*fps)
const active=(f:number,d:typeof dialog[number])=>f>=frameAt(d.start)&&f<frameAt(d.start)+Math.ceil(tracks[d.id].seconds*fps)
function Puppet({index,f}:{index:number,f:number}){
 const a=actors[index],t=f/fps,r=rigs[a.id],clock=t+index*1.49
 const d=dialog.find(d=>d.actor===a.id&&active(f,d))
 const gesture=dialog.find(g=>g.actor===a.id&&f>=frameAt(g.start)-5&&f<frameAt(g.start)+Math.ceil(tracks[g.id].seconds*fps)+5)
 const raise=gesture?Math.min(8,f-frameAt(gesture.start)+6,frameAt(gesture.start)+Math.ceil(tracks[gesture.id].seconds*fps)+5-f):0
 const dt=d?(f-frameAt(d.start))/fps:0
 const cue=d&&tracks[d.id].cues.find(c=>dt>=c.start&&dt<c.end)
 const blink=[1.07,3.18,5.72,7.98,9.24].some(s=>Math.abs(t-s-index*.26)<.059)
 const fx=effects.find(e=>e.actor===a.id&&t>=e.start&&t<e.start+e.duration)
 const eyes=blink?'blink':fx?.fx==='anger'?'angry':fx?.fx==='shock'?'shock':d?.eyes==='happy'&&!fx?'open':d?.eyes||'side'
 const wave=Math.sin(clock*2.91),beat=Math.sin(clock*6.8)
 const tilt=wave*1.25+(d?beat*1.5:0)+(index?-1.4:1.4)
 const scale=a.scale
 return <>
  <div style={{position:'absolute',left:a.x-106*scale,top:a.y-8,width:212*scale,height:17,borderRadius:'50%',background:'#502d3040',filter:'blur(3px)'}}/>
  {['karakter_a','karakter_b'].includes(a.id)&&dialog.some(l=>l.actor===a.id&&l.audio.startsWith('dialog/el-'))&&!Object.values(r.layers).some(x=>x.endsWith('.png'))?
    <Performance index={index} t={t}/>:<Rig {...a} pose={gesture?.pose||'idle'} raise={raise} eyes={eyes} mouth={cue?.value||'X'} tilt={tilt} breath={1.9*wave+(d ? .8*beat : 0)} left={d?beat*3.2:wave*.85} right={-wave*.8}/>}
  {effects.filter(e=>e.actor===a.id&&t>=e.start&&t<e.start+e.duration).map(e=>{
   const u=(t-e.start)/e.duration
   const pop=interpolate(u,[0,.16,.31,.78,1],[.01,1.25,1,1,.01],clamp)
   return <Img key={e.start} src={staticFile('props/fx_'+e.fx+'.svg')} style={{position:'absolute',width:60,height:60,left:a.x+(index?69:-69)*scale-30,top:a.y-(r.pivots.root[1]-53)*scale-20-u*8,transform:'rotate('+(index?12:-12)+'deg) scale('+pop+')'}}/>
  })}
 </>
}
export function Episode(){
 const f=useCurrentFrame(),t=f/fps
 const channel=(key:'x'|'y'|'zoom'|'blur')=>interpolate(t,camera.map(c=>c.t),camera.map(c=>c[key]),{...clamp,easing:Easing.inOut(Easing.sin)})
 const x=channel('x'),y=channel('y'),z=channel('zoom'),blur=channel('blur')
 const bg=(key:string,depth:number,soft:number,drift=0)=><Img src={staticFile('backgrounds/'+ep.background+'/bg_'+key+'.svg')} style={{
  position:'absolute',width:w*1.25,height:h*1.25,left:-w*.125,top:-h*.125,
  transform:'translate('+((w/2-x)*depth+drift)+'px,'+((h/2-y)*depth)+'px) scale('+(1+(z-1)*depth)+')',filter:'blur('+soft+'px)'}}/>
 return <AbsoluteFill style={{backgroundColor:'#aadce6',overflow:'hidden'}}>
  {bg('far',.2,blur+1)}{bg('parallax',.34,blur,t*9-45)}{bg('mid',.74,blur)}
  <AbsoluteFill style={{transformOrigin:'0 0',transform:'translate('+w/2+'px,'+h/2+'px) scale('+z+') translate('+-x+'px,'+-y+'px)'}}>
   {actors.map((a,i)=><Puppet key={a.id} index={i} f={f}/>)}
  </AbsoluteFill>
  {bg('front',1.22,blur*1.5)}
  {ep.music&&<Html5Audio src={staticFile('audio/'+ep.music)} volume={frame=>interpolate(frame/fps,[0,.24,ep.duration-.32,ep.duration],[0,.16,.16,0],clamp)} loop/>}
  {effects.map((e,i)=>e.sfx&&<Sequence key={i} from={frameAt(e.start)} layout="none"><Html5Audio src={staticFile('audio/'+e.sfx)} volume={.38}/></Sequence>)}
  {dialog.map(d=>{
   const from=frameAt(d.start),track=tracks[d.id],n=Math.ceil(track.seconds*fps),i=actors.findIndex(a=>a.id===d.actor)
   return <Sequence key={d.id} from={from} durationInFrames={n} name={d.text}>
    {track.audio&&<Html5Audio src={staticFile(track.audio)}/>}
    <div style={{position:'absolute',bottom:40,width:'100%',display:'flex',justifyContent:'center',opacity:Math.min(1,(f-from+1)/3,(n-f+from)/3),transform:'translateY('+Math.max(0,from+4-f)*2+'px)'}}>
     <div style={{maxWidth:'90%',background:'#17212dec',color:'white',font:'bold 34px Arial',borderRadius:15,padding:'13px 25px',textAlign:'center'}}>
      <span style={{color:i?'#ffbbcc':'#8ee2ec',marginRight:18}}>{actors[i].name}</span>{d.text}
     </div>
    </div>
   </Sequence>
  })}
 </AbsoluteFill>
}
