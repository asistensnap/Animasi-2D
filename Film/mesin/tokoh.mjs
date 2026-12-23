// Salinan scripts/bidik/cast.mjs khusus mesin film. Tambahan: alis marah dan mata membesar. Aslinya tidak diubah.
import {grip,upper} from '../../scripts/bidik/grip.mjs'
import {loadImage} from '../../scripts/bidik/world.mjs'
import {kit,sin,cos,PI,abs,min,max,ease,P,R,L,glow,rect,canvas} from '../../scripts/bidik/world.mjs'
import {makeAdit} from '../../Animation/Adit/Full-Body/cast/adit.js'
import {makeNara} from './rig/nara.mjs'
import {lips,mix} from '../../Animation/Adit/Full-Body/cast/speech.js'
const cast=[makeAdit(await loadImage('assets/characters/karakter_a/atlas-adit.png')),makeNara()]
const MIRING=1.7
const skin='#e9a573',pen='#402630'
export function camera(c,press=0){
 const {dot,grad,flat,line}=kit(c)
 rect(c,-41,-20,82,43,grad(-18,21,'#f0d7ac','#ad947c','#897467'),4,'#302538',1)
 rect(c,-40,-11,80,27,'#292732',2)
 rect(c,-32,-24+press,12,4,'#4b4246',1,pen,.7)
 rect(c,21,-24,14,4,'#42353b',1)
 for(let j=22;j<35;j+=2)rect(c,j,-24,.7,4,'#b29b8d')
 rect(c,22,-17,12,5,'#322b33',1)
 rect(c,23,-16,9,2,'#9d8879')
 rect(c,-36,-18,10,6,'#ffefca',.8,pen,.55)
 flat('M-14 -18L-9 -25H9L14 -18Z','#c2a890')
 dot(-21,-6,1.4,1.4,'#f26144')
 for(const [r,f] of [[21,'#161c27'],[20,'#887b73'],[18.3,'#26202a'],[16,'#796667'],[15,'#1d1926'],[13,'#405161'],[11.7,'#222938'],[8,'#101322']])dot(0,1,r,r,f)
 line('M-13 4Q-15 -6 -6 -11','#f6d1a2',1.1)
 dot(-4,-5,5,2.5,'#85d3cb94',null,0,-.55);dot(-7,-6,1.7,1.7,'#ffefdd')
 dot(5,7,3,1.5,'#f59aca80',null,0,-.55)
}
function arm(c,a,b,w,color,outline=true){
 const {frame,flat,shape,line}=kit(c)
 const h=Math.hypot(b[0]-a[0],b[1]-a[1])
 frame(...a,Math.atan2(a[0]-b[0],b[1]-a[1]),()=>{
  const d='M-12 0 Q-13 '+h*.35+' '+(-w)+' '+h+' Q0 '+(h+6)+' '+w+' '+h+'Q14 '+h*.34+' 12 0C12 -16 -12 -16 -12 0Z'
  shape(d,color,outline?pen:null,1)
  flat('M-11 -2Q-8 6 '+(-w+4)+' '+h+'L'+(-w)+' '+h+'Z','#a14e3b66')
  line('M10 6L'+(w-1)+' '+(h-6),'#ffe0b694',1.3)
 })
}
function holding(c,t,kind,lift,press,b){
 const {frame,shape,flat,line,dot,grad}=kit(c),cam=kind==='camera',girl=kind==='print',col=girl?'#f4b182':skin
 if(cam)return grip(c,t,lift,press,b,camera)
 const y=185-30*lift,x=326,u=37
 for(const sign of [-1,1]){
  const e=[326+sign*(68+42*(cam?lift:0)),228-61*(cam?lift:0)]
  arm(c,e,[x+sign*u,y+12],8.1,col)
 }
 frame(x,y,b,()=>{
  if(kind==='box'){
   rect(c,-42,-28,84,59,'#f3d099',3,pen,.9)
   rect(c,-44,-31,88,13,'#ffe4ac',1,pen,.9)
   rect(c,-6,-31,12,62,'#b63841')
   bow(c,0,-32,.47)
  }else{
   rect(c,-36,-41,72,78,grad(-41,37,'#fff7df','#e7c39e'),1,pen,.78)
   rect(c,-31,-36,62,63,'#f7e5ca');line('M-26 32H-10','#cda483',.8)
  }
  for(let sign of [-1,1])frame(sign*u,5,0,()=>{
   shape('M-7 10 Q-13 7 -12 -1L-10 -10 Q-6 -18 3 -17 L7 -14L6 11Q2 20 -7 16',col,pen,.85)
   flat('M-10 3Q-6 13 4 9L2 16L-7 16Z','#be724d')
   for(let i=3;i>=0;i--){
    let yy=-13+i*5.7
    frame(-8,yy,.04*i-.11,()=>{
     const len=([16,18,16,12])[i]
     rect(c,0,-3,len,6.7,col,3.25,pen,.72)
     rect(c,len-6,-2,4.5,3.6,'#ffd2aa',1.6)
     line('M6 -2L6 0','#b46b49',.51)
    })
   }
  },-sign,1)
 })
}
export function bow(c,x,y,s=1){
 const {frame,shape,line}=kit(c)
 frame(x,y,0,()=>{
  for(const sign of [-1,1])frame(0,0,0,()=>{
   shape('M1 0Q28 -42 45 -24Q58 1 8 3L41 16L29 20L27 29L0 5Z','#ca4850','#77304a',1.1)
   line('M6 -3Q27 -21 36 -18Q43 -9 12 -4','#893143',3)
  },sign,1)
  rect(c,-7,-6,14,12,'#ee6962',3,pen)
 },s,s)
}
export function hero(c,i,t,x,y,z,o={}){
 const n=i===1,player=cast[i],q=t+.95*i,{dot,frame,flat}=kit(c)
 const {turn=n?-.75:.75,tilt=0,smile=.1,shock=0,walk=0,laugh=0,shy=0,down=0,gesture=0,hold='',lift=0,press=0,mirror=false}=o
 let blink=o.blink??max(P(q%3.83,1.37,1.45,1.49,1.62),P(q%8.19,6.7,6.8,6.84,6.98))
 blink=max(blink,laugh*.96)
 const speech=c.wajah?.[i]
 const energy=speech?.energy??0
 const roll=.041*energy+.027*(speech?.beat??0)+tilt+.014*sin(2.1*q)+.02*sin(4*q)*laugh-.045*shock
 const base=mix(mix(lips.rest,lips.O,.38*shock),lips.A,laugh*(.47+.22*sin(16*q)))
 const lip=speech?.lip??base
 const delivery={amount:gesture,lag:gesture,point:!!o.point,time:3.4,wave:.075*sin(q*6),beat:0}
 const p=player.manual({turn,step:walk,smile:smile+.55*laugh-.26*shock+(speech?.smile??0),blink,lip,nod:roll,accent:shock+.36*energy+(speech?.brow??0),lift:(n?.92:.76)*gesture,delivery})
 const {v,m}=p
 v.look=o.look??turn*1.37+.08*sin(2.51*q)
 v.lookY=v.down=down-.23*shock
 const marah=o.marah||0
 if(n){v.marah=marah;v.buka=shock;v.trail+=.065*sin(t*3.5)+.13*(o.trail||0);v.brow+=.61*shock}
 else{v.open=1+.5*shock-.08*shy-.12*marah;if(marah||o.sendu)v.tiltR=v.tiltL=MIRING*marah-1.35*(o.sendu||0);v.hairSwing=.52*sin(t*3.52)+(o.trail||0)*2.5}
 const dx=2.7*sin(q*1.88)+3*turn+(o.lean||0),dy=30-1.4*energy-1.76*sin(q*2.52)-3.3*shock+2.7*laugh*sin(t*16)
 frame(x,y,o.angle||0,()=>{
  c.translate(-326,-96)
  player.paint(null,p,{showPhone:false,showWatch:false,layer:(name,bone,draw)=>{
   const head=bone==='head'||bone==='fringe'
   if(hold&&(/wrist|elbow/.test(bone)))return
   if(o.bust&&/shin|foot|thigh|hips/.test(bone))return
   c.save()
   if(/shin|thigh|hips/.test(bone)){c.translate(0,53.94);c.scale(1,.907)}
   else if(!/foot/.test(bone))c.translate(dx,dy)
   if(hold==='camera'&&/shoulder/.test(bone)){if(name.includes('Sleeve'))upper(c,bone.endsWith('L')?1:-1,lift,1);c.restore();return}
   if(head){
    c.translate(326,102);c.scale(1.145,1.145);c.translate(-326,-102)
   }
   draw(c)
   if(shy&&/mouth/i.test(name)){
    c.transform(...m.head)
    for(let k of [-1,1]){
     const bx=(n?0:326)+k*14+v.yaw*8,by=n?10:78
     c.save();c.translate(bx,by);c.scale(1,.59)
     c.globalAlpha=shy*(k*v.yaw>.3?.56:1);glow(c,0,0,10,'#df4652a6')
     for(let a of [-4,0,4])kit(c).line('M'+a+' -3l-1.4 5','#b6414885',.76)
     c.restore()
    }
   }
   c.restore()
  }})
  if(hold)frame(dx,dy,0,()=>holding(c,t,hold,lift,press,.024*sin(2.5*t)))
 },mirror?-z:z,z)
}
export function standing(c,i,t,x,floor,z,o){
 const {dot,flat,frame}=kit(c)
 frame(x,floor,0,()=>{
  flat('M-62 0L46 -3L-28 142L-191 153Z','#452a4e46')
  dot(0,0,93,9,'#3921323b');dot(-31,0,32,5,'#39213266');dot(35,0,32,5,'#39213266')
 },z,z)
 hero(c,i,t,x,floor-524*z,z,o)
}
