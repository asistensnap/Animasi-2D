import {kit,rect,sin,cos} from './world.mjs'
const edge='#442633',lit='#ffd3a1',skin='#e7a16c',dark='#bb694b'
function forearm(c,x,y,u,v){
 const {frame,flat,line,shape}=kit(c)
 const h=Math.hypot(u-x,v-y)
 frame(x,y,Math.atan2(x-u,v-y),()=>{
  c.scale(1,h/80)
  shape('M-11 1 C-12 -14 10 -14 11 0 Q12 23 7.3 82L-7.5 82 Q-9 46 -11 1Z',skin,edge,.88)
  flat('M-10 1Q-10 -6 -4 -7Q-8 3 -5 24L-4 80H-7Z',dark)
  line('M9 6 Q10 16 8 32',lit,1)
  line('M-4 72 Q0 74 5 72','#b76947',.55)
 })
}
// Project the sleeve and upper arm together about the original shoulder socket.
function joint(side,lift,width){
 return [326+side*(70+(side<0?6:9)*width*lift),230-57*lift+(side>0?3*lift:0)]
}
export function upper(c,side,lift,width){
 const {frame,grad,line,flat,shape}=kit(c)
 const [ex,ey]=joint(side,lift,width)
 const x=(ex-326)*side, y=ey-21+lift*6, h=x-2
 frame(326,0,0,()=>{
  // End at the elbow centre so there is only one outer elbow contour.
  shape('M'+(h-13)+' '+(y-10)+'L'+(h+10)+' '+(y-13)+'L'+(x+10.4)+' '+ey+'Q'+x+' '+(ey+16)+' '+(x-10.6)+' '+ey+'Z',skin,edge,.91)
  flat('M'+(x-11)+' '+(y-12)+'L'+(x+8)+' '+(y-11)+'V'+(y+5)+'L'+(x-11)+' '+(y+7)+'Z',dark)
  shape('M43 124Q62 119 72 132 Q'+(x+13)+' '+(135+6*(1-lift))+' '+(h+17)+' '+(y-5)+'L'+(h-18)+' '+(y+4)+'L39 152Z',grad(124,y,'#6b8392','#4b6376'),edge,.9)
  flat('M50 133L'+(h+1)+' '+(y-5)+'L'+(h-15)+' '+(y+1)+'Z','#364856')
  shape('M'+(h-19)+' '+(y-2)+'Q'+h+' '+(y-4)+' '+(h+16)+' '+(y-12)+'l2 8Q'+h+' '+(y+4)+' '+(h-17)+' '+(y+6)+'Z','#708796',edge,.85)
  line('M65 128Q74 132 '+(h+12)+' '+(y-16),'#acbbc1',.83)
 },side,1)
}
export function grip(c,t,lift,press,angle,drawCamera){
 const {frame,flat,line,shape,grad}=kit(c)
 const scale=c.direction?.camera??.65, spread=c.direction?.shoulders??1
 const x=326+5*lift,y=190-124*lift+(c.direction?.height??0)
 const half=41*scale
 // Leather neck strap behind both forearms, attached to the body lugs.
 for(const side of [-1,1]){
  const path='M'+(326+side*35)+' 119 Q'+(326+side*(57-11*lift))+' '+(200-47*lift)+' '+(x+side*half)+' '+(y+2)
  line(path,'#322535',3.6);line(path,'#865e48',1.6)
 }
 frame(x,y,angle,()=>{
  for(const side of [-1,1]){
   const [ex0,ey0]=joint(side,lift,spread)
   const X=ex0-x,Y=ey0-y
   const ex=cos(angle)*X+sin(angle)*Y,ey=cos(angle)*Y-sin(angle)*X
   const wrist=side<0?[-half-3,10]:[half-7,20]
   forearm(c,ex,ey,...wrist)
  }
  // Camera-right hand supports lens from underneath, opposite index on release.
  frame(half,0,0,()=>{
   shape('M-14 21Q-20 20 -24 13L-23 2 L-3 -4 Q8 -8 8 -2 Q10 9 1 20',skin,edge,.88)
   flat('M-22 13L-2 10L-9 18Z',dark)
  })
  frame(-half,0,0,()=>{
   shape('M-10 12Q-13 3 -10 -5 Q-9 -14 -3 -14L7 -7L7 6L4 14',skin,edge,.87)
   flat('M-10 9Q-14 -3 -6 -10L-7 9Z',dark)
  })
  frame(0,0,0,()=>drawCamera(c,press),scale,scale)
  frame(-half,0,0,()=>{
   frame(0,press*scale,0,()=>{
    shape('M-10 -2 Q-10 -11 -3 -15 Q3 -19 9 -18 Q14 -17 12 -14 Q11 -12 5 -12 Q0 -11 -1 -5',skin,edge,.83)
    line('M6 -16 Q9 -17 11 -15',lit,1.35)
   })
   for(let j=2;j>=0;j--)frame(-8+j,-6+j*5.45,.06*j-.12,()=>{
    const k=[14,13,10][j]
    shape('M0 0Q3 -2 '+(k-2)+' -1Q'+(k+2)+' 0 '+k+' 3Q'+(k-1)+' 5 1 5',skin,edge,.75)
    line('M'+(k-4)+' .5h2.4',lit,1.4)
    line('M4 1v1.4',dark,.55)
   })
  })
  frame(half,0,0,()=>{
   shape('M1 17 Q7 13 8 5 L7 -2 Q6 -6 3 -4 Q1 -3 2 4 L-3 9 Q-9 12 -14 12 L-20 10 Q-24 10 -23 14 Q-20 19 -12 20',skin,edge,.8)
   for(let j=0;j<3;j++)frame(-3-j*5,12+j*.8,-.1-j*.14,()=>{
    shape('M-2.3 2Q-3 -3 -2 -5 Q0 -8 2 -5 Q3 -2 2 3',skin,edge,.71)
    line('M-1 -4h1.8',lit,1.4)
   })
   line('M-10 18Q-3 16 -1 13',dark,.66)
  })
 })
}
