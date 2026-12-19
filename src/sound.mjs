import {spawnSync} from 'node:child_process'
import {writeFileSync,existsSync} from 'node:fs'
import {steps,length} from './motion.js'
export const voiced=existsSync('private/voice1.mp3')
const rate=48000, delay=.90
function ff(...args){
 const result=spawnSync('ffmpeg',['-v','error','-y',...args],{maxBuffer:8e6})
 if(result.status!==0)throw Error(result.error||result.stderr.toString())
 return result.stdout
}
const data=voiced?ff('-i','private/voice1.mp3','-ac','1','-ar',String(rate),'-f','f32le','pipe:1'):Buffer.alloc(0)
const raw=new Float32Array(data.buffer,data.byteOffset,data.byteLength/4)
const peaks=[[.18,.50],[.50,.46],[.69,.63],[.88,.35],[1.06,.69],[1.73,.37],[1.87,.45],[2.01,.33],[2.12,.53],[2.28,.63],[2.42,.31],[2.58,.51],[2.73,.49],[2.90,.6],[4.65,.39],[4.82,.8],[5.01,.42],[5.21,.93],[5.32,.45]]
function envelope(t){
 let n=Math.round(rate*t),sum=0
 for(let i=n-1250;i<n+1250;i++)sum+=(raw[i]||0)**2
 return Math.min(1,Math.sqrt(sum/2500)*9)
}
export function lipSync(state,t){
 const u=t-delay+.023,v=state.v
 const bump=(at,w)=>Math.abs(u-at)>=w?0:Math.cos((u-at)/w*Math.PI/2)**2
 const e=envelope(u)
 let open=Math.max(...peaks.map(([at,a])=>a*bump(at,.119)))
 open=(open*(.76+.21*e)+.17*e)*(1-Math.max(...[1.65,1.95,4.56,5.108].map(at=>bump(at,.057))))
 const breathing=.18*bump(1.48,.22)+.22*bump(4.03,.51)
 v.talk=Math.max(open,breathing)
 v.round=Math.max(bump(1.065,.178)*.69,bump(1.731,.096)*.8,bump(2.01,.098)*.8,breathing)
 v.smile-=.22*open
}
export function mix(){
 const samples=new Float32Array(length*rate*2)
 let seed=16792
 function rand(){seed=1664525*seed+1013904223>>>0;return seed/2147483648-1}
 function add(i,s,p){samples[i*2]+=s*(1-p);samples[i*2+1]+=s*(1+p)}
 for(let side of [0,1]){
  let breeze=0
  for(let i=0;i<length*rate;i++){
   breeze+=.047*(rand()-breeze)
   samples[2*i+side]=breeze*(.012+.004*Math.sin(i/rate*3))
  }
 }
 for(let [start,f,p] of [[.16,2260,-.55],[.37,2800,-.52],[4.16,2170,.46],[7.05,2670,-.29],[7.33,2100,-.36],[7.49,2080,-.34]]){
  let phase=0
  for(let i=0;i<rate*.14;i++){
   let u=i/(rate*.14)
   phase+=2*Math.PI*(f+540*Math.sin(u*3)-420*u)/rate
   add(Math.round(rate*start)+i,.0032*Math.sin(phase)*Math.sin(u*Math.PI)**2,p)
  }
 }
 for(const [,at,side] of steps){
  let low=0,slow=0
  for(let i=0;i<rate*.48;i++){
   let t=i/rate-.09
   low+=.18*(rand()-low);slow+=.025*(low-slow)
   let s=.021*(low-slow)*Math.exp(-(((t+.035)/.032)**2))
   for(let [j,m] of [[0,1],[.075,.45]]){
    let a=t-j
    if(a>0)s+=m*(.065*Math.sin(6.283*a*(112-131*a))+.32*slow+.084*low)*Math.exp(-a*26)*Math.min(1,a*370)
   }
   add(Math.round(rate*(at-.09))+i,s*(.53+.053*at),side==='L'?.14:-.14)
  }
 }
 for(let i=0;i<samples.length;i++)samples[i]*=Math.min(1,i/4900,(samples.length-i)/41800)
 writeFileSync('out/foley.raw',Buffer.from(samples.buffer))
 const input=['-f','f32le','-ar','48000','-ac','2','-i','out/foley.raw']
 if(voiced)input.push('-i','private/voice1.mp3','-filter_complex',
  '[1:a]aresample=48000,highpass=f=78,acompressor=threshold=0.135:ratio=2:attack=6:release=95:makeup=1.45,adelay='+Math.round(delay*1000)+':all=1,pan=stereo|c0=c0|c1=c0[dialog];[0:a][dialog]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.88:level=false:latency=1')
 ff(...input,'-c:a','pcm_s24le','out/mix.wav')
}
