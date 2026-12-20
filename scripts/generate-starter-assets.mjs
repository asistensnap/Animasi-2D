import fs from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {makeAdit} from '../cast/adit.js'
import {makeNara} from '../cast/nara.js'
import {lips} from '../cast/speech.js'
import {kit} from '../cast/draw.js'
import {root} from './common.mjs'
import {locationArt,props} from './scenery.mjs'
const replace=process.argv.includes('--replace-starter')
function put(dir,file,text){
 const p='assets/'+dir+'/'+file
 fs.mkdirSync('assets/'+dir,{recursive:true})
 if(replace||!fs.existsSync(p))fs.writeFileSync(p,text)
}
for(const [name,data]of Object.entries(locationArt))put('backgrounds/gang_kampung',name+'.svg',data)
for(const name of Object.keys(locationArt)){
 const dir='backgrounds/gang_kampung',bg=createCanvas(1600,900)
 bg.getContext('2d').drawImage(await loadImage('assets/'+dir+'/'+name+'.svg'),0,0)
 put(dir,name+'.png',bg.toBuffer('image/png'))
}
for(const [name,data]of Object.entries(props))put('props','fx_'+name+'.svg',data)
const mouths={A:'M',B:'S',C:'E',D:'A',E:'O',F:'U',G:'F',H:'L',X:'rest'}
const eyes={open:{},blink:{blink:1},angry:{smile:-1},shock:{accent:1.5},happy:{smile:1},side:{}}
const actors=[makeAdit(await loadImage('src/adit-v3.png')),makeNara()]
for(const [i,actor] of actors.entries()){
 const id=i?'karakter_b':'karakter_a',folder='characters/'+id
 const rig={id,name:i?'Nara':'Adit',width:400,height:640,pivots:{root:[200,620],neck:[200,102],arm_left:[i?248:259,i?137:146],arm_right:[i?152:141,i?137:146]},offsets:{eyes:[0,0],mouth:[0,0],head:[0,0],arm_left:[0,0],arm_right:[0,0]},layers:{}}
 const make=(key,select,params={},extra=null)=>{
  const svg=createCanvas(400,640,1),c=svg.getContext('2d')
  c.translate(-126,0)
  const pose=actor.manual(params)
  if(key==='eyes_side'){pose.v.look=i?-1.03:1.1;pose.v.browL=.3}
  if(key==='eyes_shock'){pose.v.open=1.55;pose.v.brow=1.9}
  const parts=[]
  actor.paint(null,pose,{showPhone:false,layer:(name,bone,draw)=>{
   const category=/mouth/i.test(name)?'mouth':/sclera|pupil|eyelids|brow|eyes/i.test(name)?'eyes':/glasses/i.test(name)?'glasses':/Ponytail/.test(name)?'back':/head|fringe/.test(bone)?'head':/shoulder|elbow|wrist/.test(bone)?'arm_'+(bone.endsWith('L')?'left':'right'):'body'
   if(select===category){
    if(params.point&&/Fingers|Hand /.test(name))return
    parts.push(draw)
   }
  }})
  if(key==='body_talk'||key==='body_point'){
   c.translate(326,282);c.rotate((key==='body_point'?.016:-.009)*(i?-1:1));c.translate(-326,-282)
  }
  if(key==='eyes_shock'&&i){c.translate(0,66);c.scale(1,1.25);c.translate(0,-66)}
  if(key==='eyes_happy'){
   const {line}=kit(c)
   for(const side of [-1,1]){
    const x=326+side*11.4
    line('M'+(x-6.4)+' 68 q6.4 -7.6 12.8 0','#392527',1.37)
    line('M'+(x-6)+' 60 q5 -4 12 -1','#3a2323',1.4)
   }
  }else for(const draw of parts)draw(c)
  if(extra)extra(c,pose)
  const data=svg.getContent().toString()
  if(!data.includes('<path'))throw Error('Layer kosong '+key)
  put(folder,key+'.svg',data);rig.layers[key]=key+'.svg'
 }
 for(const k of ['idle','talk','point'])make('body_'+k,'body')
 make('head_base','head')
 if(i)make('hair_back','back');else make('glasses','glasses')
 for(const side of ['left','right'])make('arm_'+side,'arm_'+side)
 for(let n=1;n<=7;n++){
  const u=n/8
  make('arm_left_raise_'+n,'arm_left',{lift:(i?.94:.77)*u*u*(3-2*u)})
 }
 make('arm_left_talk','arm_left',{lift:i?.94:.77})
 make('arm_left_point','arm_left',{lift:i?.84:.72,point:true},(c,p)=>{
  const m=p.m.wristL
  const x=i?m[4]:m[0]*400+m[2]*317+m[4],y=i?m[5]:m[1]*400+m[3]*317+m[5]
  const {frame,shape,line}=kit(c)
  frame(x,y,i?.24:-.53,()=>{
   shape('M-8 3 Q-10 -4 -10 -13 L-8 -22 Q-7 -27 -2 -25 L1 -43 Q4 -49 7 -43 L6 -19 Q14 -23 14 -16L11 -6 7 4Z',i?'#f1ad7f':'#e6a06d')
   line('M-7 -18L2 -16 M-8 -12 L2 -10 M6 -19L3 -9 9 -12 M1 -35l4 1','#944e37',.63)
  })
 })
 for(const [k,p] of Object.entries(eyes))make('eyes_'+k,'eyes',p)
 for(const [k,v] of Object.entries(mouths))make('mouth_'+k,'mouth',{lip:lips[v]})
 put(folder,'rig.json',JSON.stringify(rig,null,2))
 const png=createCanvas(800,1280),ctx=png.getContext('2d')
 ctx.scale(2,2);ctx.translate(-126,0)
 actor.paint(ctx,actor.manual(),{showPhone:false})
 put(folder,'preview.png',png.toBuffer('image/png'))
 console.log(id,Object.keys(rig.layers).length,'layers')
}
