import {kit,sin,cos,PI,tau,abs,min,max,ease,P,R,L,glow,rect,canvas,scene,seed,branch} from './world.mjs'
import {hero,bow} from './cast.mjs'
const prints=[]
export function photo(c,i,x,y,a,z,fade=1){
 if(!prints[i]){
  let p=canvas(480,524)
  const {grad}=kit(p)
  rect(p,0,0,480,524,grad(0,510,'#fff9ed','#ffeace'))
  p.save();p.beginPath();p.rect(19,19,442,416);p.clip()
  p.translate(-400,-92)
  scene(p,i+1,i===1?'roof':i===2?'sea':'street',1.2,0,4)
  if(i===2){
   hero(p,0,3,532,224,1.62,{turn:.53,smile:.88})
   hero(p,1,4,706,246,1.52,{turn:-.7,smile:1,tilt:-.11,blink:1})
  }else hero(p,1,2,632,i?250:268,i?2.2:2.68,{turn:i?.67:-.35,tilt:i?-.1:.08,smile:.94,blink:i?1:0,gesture:i?.91:0})
  rect(p,400,100,500,490,'#ffcd7440');p.restore()
  prints[i]=p.canvas
 }
 kit(c).frame(x,y,a,()=>{
  c.globalAlpha*=fade
  rect(c,-237,-251,481,525,'#351c3155',3)
  c.drawImage(prints[i],-240,-262)
 },z,z)
}
export function pole(c,x,y,s){
 const {frame,line,dot,grad}=kit(c)
 frame(x,y,-.07,()=>{
  rect(c,-15,0,30,1250,'#665563')
  rect(c,-12,0,8,1250,'#b78066')
  rect(c,-15,0,2,1250,'#ffdb92')
  for(let h of [36,99,168]){
   rect(c,-98,h,196,8,'#474156');rect(c,-98,h,196,2,'#ebaf76')
   line('M-62 '+(h+8)+'l62 42 61 -42','#574452',3)
   for(let sign of [-1,1])for(let k=0;k<2;k++){
    const a=sign*(84-k*31)
    rect(c,a-3,h-17,6,17,'#363646')
    for(let b of [20,15,10])rect(c,a-7,h-b,14,4,'#584856',2)
    line('M'+a+' '+(h-19)+'q'+sign*320+' '+(110+k*56)+' '+sign*1450+' '+(k?74:-260),'#3c394b',1.7)
   }
  }
  rect(c,14,193,55,87,grad(193,280,'#e7b783','#8e6a64','#624959'),7,'#47384a',3)
  for(let j=0;j<4;j++)rect(c,11,198+j*21,61,5,'#443949',1)
  line('M11 186C73 267 -95 247 -20 310L-11 299','#35324a',4)
 },s,s)
}
export function finder(c,t){
 const {line,dot}=kit(c)
 for(let x of [-1,1])for(let y of [-1,1]){
  kit(c).frame(640,360,0,()=>{
   line('M350 239H458V140 M86 58H108V35','#fffde8cf',3)
   rect(c,458,240,256,170,'#1d203855')
  },x,y)
 }
 dot(640,360,38,38,'#ffffff02','#fffad5a8',1.5)
 line('M632 360h16 M640 354v12','#fff9c9',2)
 const g=c.createRadialGradient(640,360,250,640,360,723)
 g.addColorStop(0,'#11132100');g.addColorStop(.8,'#15152469');g.addColorStop(1,'#0a0f1af8')
 rect(c,0,0,1280,720,g)
}
export function bicycle(c,t){
 const {frame,dot,line,flat,shape,grad}=kit(c)
 const rot=t*4,r=168
 rect(c,0,462,1280,258,grad(460,720,'#866779','#eaa971','#f1cc91'))
 for(let j=0;j<6;j++){
  let xx=(j*347+1900-t*390)%1900-340
  line('M'+xx+' 462l-170 280','#48384870',2)
 }
 frame(588+40*sin(t),383,.005*cos(t*10),()=>{
  dot(0,175,570,27,'#55333c51')
  for(let x of [-267,267])frame(x,0,rot*.58,()=>{
   dot(0,0,r,r,'#ffc98221','#332937',19)
   dot(0,0,r-11,r-11,'#ffb76816','#e5c19c',6)
   for(let i=0;i<24;i++)frame(0,0,tau*i/24,()=>line('M5 0L18 -153','#644755a6',1.7))
   dot(0,0,16,16,'#b59979','#543e49',3)
  })
  for(let [col,w] of [['#3f3846',21],['#53938e',15],['#adcb9e',5]]){
   line('M-267 0L-100 -230L-30 9L-267 0 M-30 9L190 -223L267 0 M-91 -207L186 -232L152 -351L99 -526 M-100 -230L-132 -395',col,w)
  }
  line('M-30 -28L-267 -17V17L-30 43','#4a3442',6)
  dot(-30,8,44,44,'#5d4e57','#f5c693',6)
  const px=-30+cos(rot)*81,py=8+sin(rot)*81
  line('M-30 8L'+px+' '+py,'#4c3a43',16)
  frame(px,py,.12*sin(rot),()=>{
   rect(c,-42,-7,97,15,'#3a3640',4)
   shape('M-89 -94L-30 -99L-18 -57Q12 -34 55 -30Q72 -18 61 -6L-95 -6Q-108 -22 -89 -94Z','#faf0d5','#463540',3)
   line('M-96 -19Q16 -13 64 -19M-13 -46l16 -9M7 -38l13 -8','#997b70',4)
   shape('M-227 -825L-105 -815L-64 -413L-8 -92L-108 -72Z',grad(-431,-78,'#313148','#55475a','#353346'),'#352937',3)
   flat('M-25 -180L-10 -98L-103 -76L-59 -103L-91 -112Z','#787080')
  })
  rect(c,184,-359,194,135,'#a96a46',14,'#50333a',4)
  for(let i=0;i<10;i++)line('M185 '+(-348+i*13)+'h192','#e1a660',6)
  for(let i=0;i<9;i++)line('M'+(196+21*i)+' -359v134','#73423e',5)
 })
}
export function sparrow(c,x,y,s,t){
 let {frame,shape,dot,flat,line}=kit(c)
 frame(x,y,0,()=>{
  line('M-12 -9L-8 0H-15M9 -8L11 0H5','#744b39',2)
  shape('M-21 -32L-56 -29L-24 -19Q-3 7 18 -19Q32 -45 6 -47Q-5 -47 -21 -32Z','#986144','#593742',1)
  flat('M-13 -15Q18 -15 12 -41L22 -33Q20 -2 -13 -15','#fae5b7')
  flat('M-31 -22Q-2 -38 2 -27Q-3 -19 -31 -22','#573d40')
  frame(12,-38,.2*sin(t*6),()=>{
   dot(0,0,13,12,'#935439');flat('M7 -2L23 1L9 3Z','#442f30')
   dot(2,-2,3.2,3.2,'#211f2b');dot(3,-3,1,1,'#fff3da')
  })
 },s,s)
}
export function touch(c,t){
 const {grad,line,frame,flat,shape}=kit(c)
 const u=R(t,0,1.5),b=R(t,1.25,2.22)
 for(let i=0;i<2;i++){
  frame(576+i*131+(i?1:-1)*(1-u)*348,372+(i?24:-17)+sin(t*3)*7,(i?1:-1)*(.51-.28*u),()=>{
   const col=i?'#f6ba8a':'#df976a'
   shape('M-940 -125L-91 -51Q-63 -55 -37 -65L20 -71Q38 -70 33 -57L-10 -39L61 -41 Q78 -41 72 -27L22 -15L84 -12Q98 -9 92 2Q90 6 79 8L17 9L74 15Q87 18 80 29Q78 33 62 32L11 30L53 40Q61 56 39 57L-48 44L-92 29L-940 117Z',grad(-86,64,'#ffda9f',col,'#b2644d'),'#633d40',2)
   flat('M-940 41L-79 14L-43 30L30 45L-49 41L-92 26L-940 114Z','#a4553e3b')
   line('M-54 -28Q-10 -26 -9 5M7 -17L16 -17M-9 11L13 15','#a35841',1.9)
   if(!i){rect(c,-189,-66,42,108,'#4c3641',9);rect(c,-179,-68,22,108,'#765348',7)}
  },i?-1:1,i?-.9:1)
 }
 if(b)glow(c,640,349,282,'#ffdc939f')
}
export function present(c,t){
 const {frame,grad,line,shape,flat}=kit(c)
 const u=R(t,.6,2.1)
 frame(640,388+8*sin(t*3),-.16+.12*u,()=>{
  rect(c,-235,-135,470,314,'#9b6449',9)
  rect(c,-230,-141,460,289,grad(-140,150,'#ffd895','#d78859'),5,'#5e4143',4)
  rect(c,-210,-118,420,243,'#ad6953',6)
  photo(c,1,2,-4,.05,.41)
  frame(0,-38-480*u,-.19*u,()=>{
   rect(c,-244,-155,488,320,grad(-151,122,'#fff1bd','#eeb36e'),8,'#70423d',4)
   rect(c,-236,123,472,40,'#d58d58')
   rect(c,-30,-153,60,316,'#bf444b');rect(c,-243,-28,486,56,'#e45453')
   bow(c,0,-7,3.5)
  })
 })
}
