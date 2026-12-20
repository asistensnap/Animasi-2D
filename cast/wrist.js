import {kit} from './draw.js'
const skin='#e6a06d',shade='#bc7047',ink='#372125'
const pos=([a,b,c,d,e,f],x,y)=>[a*x+c*y+e,b*x+d*y+f]
export function arm(c,m,v,r){
 const {flat,line}=kit(c)
 const e=m[r?'elbowR':'elbowL'],h=m[r?'wristR':'wristL']
 const elbow=pos(e,r?258:394,233),hand=pos(h,r?250:400,317)
 const dx=hand[0]-elbow[0],dy=hand[1]-elbow[1],len=Math.hypot(dx,dy)
 const nx=dy/len,ny=-dx/len
 const point=(x,y)=>[elbow[0]+x*nx-y*ny,elbow[1]+x*ny+y*nx].join(' ')
 const palm=(x,y)=>pos(h,(r?250:400)+x*(r?1:1-.085*v.gripTurn),317+y*(r?1:1-.115*v.gripTurn)).join(' ')
 const edge=sign=>[point(11.72*sign,0),point(13.7*sign,len*.37),palm(sign*8,-len*.23),palm(sign*8,0)]
 const l=edge(-1),q=edge(1)
 const outside='M'+l[3]+' C'+l[2]+' '+l[1]+' '+l[0]
 const cap=' Q'+point(-11,-11.6)+' '+point(0,-11.6)+' Q'+point(11,-11.6)+' '+q[0]
 const inside=' C'+q.slice(1).join(' ')
 flat(outside+cap+inside+' L'+palm(6,2)+' '+palm(-6,2)+'Z',skin)
 flat('M'+l[0]+' C'+l[1]+' '+l[2]+' '+l[3]+' Q'+point(-7.1,len*.47)+' '+point(-8.7,len*.28)+'Z',shade)
 line(outside+' M'+q[0]+inside,ink,.87)
 // Bridge the two contours where the upper arm meets the elbow.
 const upper=m[r?'shoulderR':'shoulderL']
 const inner=pos(upper,r?269.65:405.05,231)
 const outer=pos(upper,r?246.45:382.28,229)
 if(r||v.reach<.24){
  c.save();c.globalAlpha=r?1:Math.max(0,1-v.reach/.24)
  line('M'+outer+' L'+l[0]+' M'+inner+' L'+q[0],ink,.79); c.restore()
 }
 if(!r){
  c.save();c.globalAlpha=v.reach
  line('M'+l[0]+cap,ink,.84)
  c.restore()
 }
 line('M'+point(-2,2)+' q1.4 2 3 2 l1 -1','#af6945',.55)
}
export function relaxed(c,right){
 const {frame,flat,line}=kit(c)
 frame(right?250:400,317,0,()=>{
  // Resting hand, in three-quarter view. Stagger the finger joints.
  const hand='M-8 0 C-8 6 -10 10 -9 17 L-7 26 Q-5 32 -2 33 Q-1 36 2 36 Q6 40 8 37 Q11 38 11 35 Q11 34 9 32 L6 27 Q4 22 6 17 L9 23 Q10 28 13 27 Q15 26 14 22 L12 13 Q11 10 9 7 Q8 5 8 0'
  flat(hand+' L6 -3 -6 -3Z',skin)
  flat('M-8 0Q-8 14 -4 23 L-1 30 5 36 1 35 -3 33 -7 26 -9 17Z M6 16L9 22 Q11 27 13 26 Q10 30 6 20Z',shade)
  line(hand,ink,.86)
  line('M-5.8 20L-4 27 Q-3 31 -2 33 M-2.6 19 L-1 27 Q0 32 2 36 M1 18 L2 26 Q3 31 8 37','#884a33',.61)
  line('M4 14 Q6 15 6 18 M10 21 L13 20 M-4 14L-2 15 M-4 6 L-2 11 M1 6 L3 10','#b46b47',.56)
  flat('M11 22L13 21 Q14 24 13 25 Q11 26 11 22','#efb58e')
 },right?1:-1,1)
}
export function watch(c){
 const {shape,flat,dot,frame,line,grad}=kit(c)
 frame(251.52,301.2,.095,()=>{
  flat('M-9 -4L9 -3V6 Q0 8 -9 6Z','#b36a44')
  shape('M-9.55 -5.1 Q0 -3.4 9.55 -5.1 L8.96 4.3 Q0 6 -8.96 4.3Z',grad(-5,6,'#474347','#302f34','#242329'),ink,.75)
  line('M-8.7 -3.5L8 -3.2 M-8 3.4L8 3.5','#736963',.48)
  frame(-.85,.1,0,()=>{
   shape('M5.4 -1.3H7V1.5H5.4Z','#a7a098',ink,.51)
   dot(0,.48,6.45,6.75,'#353238',ink,.53)
   dot(0,0,6.22,6.69,grad(-7,6,'#dfdbce','#8c8b89','#a29d93'),ink,.58)
   dot(0,0,5.26,5.65,'#252f39',ink,.45)
   flat('M-5 -.4Q-4 -5 1 -5.4L3 -4 -4 2Z','#394552')
   for(let i=0;i<12;i++)frame(0,0,i*Math.PI/6,()=>line('M0 -4.65v'+(i%3?.32:.91),'#ebe3ce',i%3?.38:.59))
   line('M-2.32 -1.46 L.05 .08 2.5 -2.8','#f6efdc',.71)
   dot(0,0,.65,.65,'#dbbf90')
  })
 })
}
