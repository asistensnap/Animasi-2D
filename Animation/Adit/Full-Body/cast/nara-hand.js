import {kit,ease} from './draw.js'
const skin='#f1ad7f',shade='#cf8056',ink='#372125'
export function relaxed(c,right){
 const {frame,flat,line}=kit(c)
 frame(0,0,0,()=>{
  // Resting hand, in three-quarter view. Stagger the finger joints.
  const hand='M-8 0 C-8 6 -10 10 -9 17 L-7 26 Q-5 32 -2 33 Q-1 36 2 36 Q6 40 8 37 Q11 38 11 35 Q11 34 9 32 L6 27 Q4 22 6 17 L9 23 Q10 28 13 27 Q15 26 14 22 L12 13 Q11 10 9 7 Q8 5 8 0'
  flat(hand+' L6 -3 -6 -3Z',skin)
  flat('M-8 0Q-8 14 -4 23 L-1 30 5 36 1 35 -3 33 -7 26 -9 17Z M6 16L9 22 Q11 27 13 26 Q10 30 6 20Z',shade)
  line(hand,ink,.86)
  line('M-5.8 20L-4 27 Q-3 31 -2 33 M-2.6 19 L-1 27 Q0 32 2 36 M1 18 L2 26 Q3 31 8 37','#884a33',.61)
  line('M4 14 Q6 15 6 18 M10 21 L13 20 M-4 14L-2 15 M-4 6 L-2 11 M1 6 L3 10','#b46b47',.56)
  flat('M11 22L13 21 Q14 24 13 25 Q11 26 11 22','#efb58e')
 },right?.91:-.91,1.01)
}

export function upperArm(c,p,q){
 const {shape,flat}=kit(c)
 c.save()
 c.translate(...p);c.rotate(Math.atan2(p[0]-q[0],q[1]-p[1]))
 shape('M-12 40L13 40Q11 69 10.6 88C10 102 -10 102 -10.6 88Z',skin,ink,.87)
 flat('M-11 50H12L11 63Q0 60 -11 63Z',shade)
 c.restore()
}
export function forearm(c,m,k,hi){
 const {flat,line}=kit(c),a=m['elbow'+k],b=m['wrist'+k]
 const dx=b[4]-a[4],dy=b[5]-a[5],len=Math.hypot(dx,dy)
 const pt=(x,y)=>[a[4]+(dy*x+dx*y)/len,a[5]+(dy*y-dx*x)/len].join(' ')
 const wrist=(x,y)=>[b[0]*x+b[2]*y+b[4],b[1]*x+b[3]*y+b[5]].join(' ')
 const w=7.28
 const left='M'+wrist(-w,0)+' C'+wrist(-w,-len*.32)+' '+pt(-12,len*.45)+' '+pt(-10.55,0)
 const cap=' C'+pt(-10,-14)+' '+pt(10,-14)+' '+pt(10.55,0)
 const right=' C'+pt(12,len*.46)+' '+wrist(w,-len*.36)+' '+wrist(w,0)
 flat(left+cap+right+' L'+wrist(6,2)+' '+wrist(-6,2)+'Z',skin)
 flat(left+' Q'+pt(-6,len*.29)+' '+wrist(-w,0)+'Z',shade)
 line(left+' M'+pt(10.55,0)+right,ink,.85)
 c.save();c.globalAlpha=ease(hi/.38)
 line('M'+pt(-10.55,0)+cap,ink,.83);c.restore()
 line('M'+pt(-1,1)+' q1 2 3 1','#b56344',.57)
}
// One palm and thumb, seen edge-on as the wrist rolls. The linked
// control points keep the same fingertips through the entire pose.
export function waveHand(c,v){
 const {shape,flat,line,frame}=kit(c)
 if(v.hi<=.001)return relaxed(c,false)
 const turn=ease((v.hi-.23)/.39),spread=ease((v.hi-.43)/.47),h=ease(v.hi/.6)
 const w=.91-.145*Math.sin(Math.PI*turn)+.08*spread
 const m=(a,b,t=spread)=>a+(b-a)*t
 frame(0,0,0,()=>{
  const d='M-8 0 Q-8 5 -10 10 Q-12 15 -10 20 L9 20 Q11 12 8 4 L8 0'
  flat(d+' L6 -3 -6 -3Z',skin)
  line('M-8 0 Q-8 5 -10 10 Q-12 15 -10 20 M9 20 Q11 12 8 4 L8 0',ink,.87)
  const bias=-1+2*turn
  const thumb=Math.max(.02,Math.abs(bias))
  if(bias<0)frame(-5*thumb,1,0,()=>{
   shape('M0 1 Q-3 6 -6 12 L-9 22 Q-9 28 -5 26 L0 15',skin,ink,.84)
   line('M-8 19l3 1','#b36c49',.53)
  },thumb,.8+.2*thumb)
  const digits=[[-7.5,16,21,17.5,-.31],[-2.8,17,20,21,-.115],[2.1,17,18.6,23.6,.033],[6.8,16.4,16.5,21,.18]]
  for(let i=3;i>=0;i--){
   const [x,y,a,b,angle]=digits[i],l=m(a,b),r=i===0?2.48:2.72
   const bend=-4.7*(1-h)
   frame(x,y,m(.21,-angle),()=>{
    const path='M'+(-r)+' 1 Q'+(-r)+' '+(l*.43)+' '+(bend-r+.32)+' '+(l-2.56)+' C'+(bend-r+.38)+' '+(l+.68)+' '+(bend+r-.48)+' '+(l+.96)+' '+(bend+r-.32)+' '+(l-2.4)+' Q'+r+' '+(l*.56)+' '+r+' 1'
    flat(path+'L0 -3Z',skin)
    line(path,ink,.69)
    line('M-1.55 '+(l*.45)+'l2 -.12','#ae5e44',.49)
   })
  }
  flat('M-9 12 H9V17Q0 19 -9 16Z',skin)
  if(bias>0)frame(6*thumb,0,0,()=>{
   shape('M1 2Q3 8 11 13 Q16 17 12 19 Q10 20 3 15 L1 15',skin,ink,.8)
   line('M7 14l1 -2','#b26843',.52)
  },thumb,1)
  c.save();c.globalAlpha=turn
  line('M7 7Q0 10 2 16 M-6 13Q0 16 6 13 M-6 6L-1 8','#b66642',.61);c.restore()
  c.save();c.globalAlpha=1-turn
  line('M-4 6L-5 11 M2 6L3 12 M-3 15L-1 14','#b66c4d',.55);c.restore()
 },w,1)
}
