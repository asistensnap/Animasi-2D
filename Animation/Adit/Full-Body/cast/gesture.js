import {kit,ease} from './draw.js'
const {cos,sin,PI}=Math
const anchor=(x,y,a,u=0,v=0)=>[cos(a),sin(a),-sin(a),cos(a),x-u*cos(a)+v*sin(a),y-u*sin(a)-v*cos(a)]
const apply=([a,b,c,d,x,y],u,v)=>[x+a*u+c*v,y+b*u+d*v]
// The palm and both wrist contours share one moving frame. The elbow leads the hand.
export function gesturePose({m,v},nara,{amount,lag=amount,time=0,wave=0,point=false,beat=0}){
 const e=nara?m.elbowL.slice(4):apply(m.shoulderL,394,233)
 const arc=nara?2.87:point?2.98:2.18
 const a=-.064-arc*amount+.045*beat*amount
 const depth=sin(PI*amount)
 const length=(nara?82:84)*(1-.30*depth*depth)
 const x=e[0]-sin(a)*length,y=e[1]+cos(a)*length
 const roll=.09-.145*amount+amount*wave+.14*Math.tanh(6*(amount-lag))
 m.wristL=anchor(x,y,a+roll,nara?0:400,nara?0:317)
 if(!nara){
  m.elbowL=anchor(e[0],e[1],a+.0713,394,233)
  v.gripTurn=0
  v.reach=amount*.75
 }
 v.delivery={amount,lag,time,point,nara}
}
// Anatomical left hand. Local +Y always follows the forearm. The thenar
// eminence stays on the index side even as the palm turns toward the viewer.
export function gesturePalm(c,{delivery:{amount,lag,time,point,nara}},right=false){
 const {frame,flat,line,dot}=kit(c)
 const skin=nara?'#f1ad7f':'#e6a06d',shade=nara?'#d78657':'#c47a4d'
 const ink='#402529',crease='#a95e3c',shine=nara?'#ffd3a1':'#f6bc85'
 const pulse=(a,b,c,d)=>ease((time-a)/(b-a))-ease((time-c)/(d-c))
 const fold=point?ease((lag-.23)/.44):0
 const open=ease((lag-.07)/.91)
 const wave=nara?1:.57
 const show=[pulse(.34,.74,2.43,2.74),pulse(1.32,1.65,2.43,2.75),pulse(1.96,2.28,2.44,2.76),0]
 const base=nara?.91:1
 frame(nara?0:right?250:400,nara?0:317,0,()=>{
  const palm='M-8 0 C-7.8 4 -10.7 7 -10.9 12 Q-11.1 16 -10 21 L-8.5 24 Q1 26 9.5 21 C11.4 16 10.4 11 9.1 7 Q8 4 8 0'
  flat(palm+' L6 -3 -6 -3Z',skin)
  flat('M7 0 Q6 7 7 10 Q8 16 6 22 L9 20 Q12 14 9 7Z',shade)
  line('M-8 0 C-7.8 4 -10.7 7 -10.9 12 Q-11.1 16 -10 21 M9.5 21 C11.4 16 10.4 11 9.1 7 Q8 4 8 0',ink,.89)
  // Draw little finger first so that nearer fingers cover its base.
  for(let i=3;i>=0;i--){
   const curl=fold*(1-show[i]),r=[2.82,2.93,2.68,2.25][i]
   const u=[-7.45,-2.05,3.03,7.47][i],v=[20.2,21.5,20.1,18.2][i]
   const len=([18.9,21,19.4,14.6][i]-(1-open)*(1.4+.7*i))*(1-.76*curl)
   const angle=(1-open)*(.10+.034*i)+open*(1-curl)*[.165,.016,-.118,-.40][i]*wave
   const tip=-(1-open)*(.92+.51*i)+open*(.42-.44*i)
   frame(u,v,angle,()=>{
    const y=len-2.1,l=-r+.18,h=r-.16
    // A soft taper across the two joints and a flattened fingertip.
    const d='M'+(-r)+' -1 Q'+(l-.2)+' '+len*.26+' '+l+' '+len*.47+
     ' Q'+l+' '+len*.69+' '+(tip+l+.45)+' '+y+
     ' Q'+(tip+l+.63)+' '+(len+.16)+' '+tip+' '+len+
     ' Q'+(tip+h-.63)+' '+len+' '+(tip+h-.46)+' '+(y+.2)+
     ' Q'+h+' '+len*.68+' '+h+' '+len*.45+' L'+r+' -1'
    flat(d+'L0 -3Z',skin)
    flat('M'+h+' 0 Q'+(h-1.3)+' '+len*.75+' '+(tip+.1)+' '+len+' Q'+(tip+h)+' '+len+' '+h+' 1Z',shade)
    line(d,ink,.74)
    if(curl>0){
     c.save();c.globalAlpha=curl
     const k='M'+(-r+.08)+' 1 Q'+(-r)+' -7 0 -7 Q'+(r+.2)+' -7 '+(r-.08)+' .6'
     flat(k,shade);line(k,ink,.72)
     flat('M-1.45 -4Q0 -6 1.45 -4 L1.3 -1Q0 0 -1.48 -1Z',shine)
     c.restore()
    }
    c.save();c.globalAlpha=.87-curl*.8
    line('M-1.72 '+len*.42+'q1 -.5 2.9 -.11',crease,.48)
    if(i<3)line('M-1 '+len*.67+'l1.7 -.28',crease,.41)
    c.restore()
   })
  }
  flat('M-10.25 13H9.4L9.17 18 Q6 20 1 21 Q-5 21 -10.1 19Z',skin)
  const spread=.58*open*(1-fold)
  // Thumb is part of the palm contour instead of a separate capsule.
  const tx=-13-7.3*spread+12.1*fold,ty=24-6*spread-7.8*fold
  const d='M-8 1 Q-8.4 5 '+(-11+1.6*fold)+' 8 C'+(-13.2+5.8*fold)+' 10 '+(tx-2.8)+' '+(ty-4)+' '+(tx-2.2)+' '+(ty-1.4)+
  ' C'+(tx-1.6)+' '+(ty+1.2)+' '+(tx+1.1)+' '+(ty+1)+' '+(tx+2.1)+' '+(ty-1.2)+
  ' Q'+(tx+3.2)+' '+(ty-3)+' '+(-8+5*fold)+' '+(14-1.3*fold)
  flat(d+' L-4 8Z',skin);line(d,ink,.82)
  c.save();c.globalAlpha=.36+.46*open
  line('M-7.6 6Q-2 10 -3.2 16 M-2 17Q1 15 6.7 15 M1 4Q4 5 6 4',crease,.55)
  line('M'+(tx-1.5)+' '+(ty-5)+'l2.38 -.1',crease,.48)
  c.restore()
  line('M-7.1 2L-8 5',shine,.72)
 },(right?-1:1)*base,nara?.96:1.01)
}
export const restingPalm=(ctx,nara)=>gesturePalm(ctx,{delivery:{amount:0,lag:0,time:0,nara,point:false}},true)
