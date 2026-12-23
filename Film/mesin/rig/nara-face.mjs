// Salinan dari cast/nara-face.js khusus mesin film. Tambahan: alis marah dan mata membesar. Aslinya tidak diubah.
import {mouth} from '../../../Animation/Adit/Full-Body/cast/speech.js'
import {kit,ink} from '../../../Animation/Adit/Full-Body/cast/draw.js'
const dark='#322224',chestnut='#493330',berry='#893b50',wine='#51273e'
export function rear(c,v){
 const {frame,shape,line,flat,grad}=kit(c)
 const root=-10*v.cs-18.6*v.yaw
 frame(root,9+1.65*v.yaw,v.trail+.31*v.yaw+.18,()=>{
  const d='M-3 -7 C-18 -6 -23 7 -20 22 Q-15 39 -21 49 Q-15 45 -13 39 C-12 49 -15 58 -20 61 Q-6 58 -3 47 Q-4 55 -9 58 C5 53 7 36 4 26 Q1 15 8 6 L7 -5Z'
  shape(d,grad(-8,61,'#322322','#503832','#332421'))
  flat('M-5 1Q-21 6 -14 27L-14 16 Q-11 32 -15 44 Q-5 30 -9 13 L-7 18Q-5 5 2 5Z','#654940')
  flat('M1 4Q-7 16 -3 29Q2 50 -12 56Q-3 53 -1 43Q-4 54 -8 57Q6 49 4 32L3 14 7 6Z','#251d1e')
  line('M-11 0 Q-27 10 -22 30 M1 5Q-5 11 -4 20 M-16 11L-17 20 M-4 47 Q-7 55 -13 58','#271e20',.64)
  shape('M-10 -3 Q-6 -6 6 -4L6 3Q-1 2 -8 5Z','#b85f74',ink,.86)
  line('M-9 -.5 Q-3 -3 3 -2','#f2abb0',.78)
 })
}
function eyes(c,v,skin){
 const {frame,line,flat,dot,clip}=kit(c)
 const n=v.nara,u=v.yaw
 for(let sign of [-1,1]){
  const far=sign*u
  frame(sign*11.25*v.cs,sign*.15-.38*far,.025*sign-.048*u,()=>{
   const blink=v.blink,buka=v.buka||0,marah=v.marah||0,h=(1-blink)*(n?1:1.1)*(1-.11*Math.abs(v.smile))*(1+.42*buka-.16*marah)
   const eye='M-7 .7 Q-1 -5.4 7.7 -.9 Q6.6 3.9 -.9 3.1 Q-4 3 -7 .7Z'
   frame(0,.7*blink,0,()=>{
    if(h>.065){
     flat(eye,'#fff1dd')
     clip(eye,()=>{
      const gx=sign*(v.look*2.15-u*.4),gy=-.21+v.down*1.8
      dot(gx,gy,3.43*(1-.24*buka),4.2*(1-.36*buka),n?'#583829':'#67412e',ink)
      dot(gx,gy+1.6*(1-.36*buka),2.59*(1-.24*buka),1.7*(1-.36*buka),n?'#935637':'#ab6a38')
      dot(gx,gy-.55,2.04*(1-.24*buka),3*(1-.36*buka),'#2c2023')
      flat('M-8 -6H9V-.2Q2 -2 -9 1Z','#5324344a')
      dot(gx-sign*1.22,gy-1.2,.94,.85,'#fff3cf')
      dot(gx+sign*1.3,gy+1.4,.39,.39,'#ffe5bc')
     })
     line('M-5.9 1.36Q-1 4.4 5.7 1.88','#873f35',.45)
    }
   },1,Math.max(.04,h))
   const y=-3.15*h+blink*1.43
   flat('M-7 .88 Q-1 '+(y-2.5+2*blink)+' 7.2 '+(y+1.48)+' L9.55 '+(y+.38)+' L7.54 '+(y+3)+' Q1 '+(y-.4+1.5*blink)+' -7 .88Z',dark)
   line('M-6 .4Q-.2 '+(y-2)+' 7.8 '+(y+2.1),ink,.6)
   if(h>.22)line('M-5 -3.4Q1 -6.8 6 -4.15 M6 -1l2.6 -1.2','#8e4634',.51)
   frame(0,-8.1-1.6*v.brow+v.smile*.7+sign*v.tilt+2.1*marah-1.6*buka,.21*Math.max(0,-v.smile)*(1-marah)-.40*marah,()=>{
    flat(n?'M-7 1Q-1 -.8 5 -1.3Q8 -1 10 .6 Q6 -.5 1 .8L-6 2Z':'M-7 .4Q3 -4 7 -2L10 .1Q4 -2 -5 1.9Z',dark)
   })
   line('M3 6l1 -1.2 M5 6l.85 -1 M7 5.7l.9 -1.17','#bf6955',.4)
  },sign*(1-.32*Math.max(far,0)),1)
 }
}
export function face(c,v){
 const {shape,flat,line,dot,frame,grad,clip}=kit(c)
 const u=v.yaw,b=Math.abs(u),dir=u<0?-1:1,drop=.22*v.lip[0],skin='#f1ac7d',sh='#bb694d'
 // Paired landmarks of the two cheeks, jaw and chin for 0 and 35 degrees.
 function contour(a,z){
  const re=/-?\d+(?:\.\d+)?/g,end=z.match(re)
  let j=0
  return a.replace(re,t=>{
   const x=Number(t)*(1-b)+Number(end[j])*b
   return ' '+(j++%2?x+drop*Math.max(0,(x-10)/21):x*dir)+' '
  })
 }
 const jaw=contour('M-24 -12 Q-24 -39 0 -39 Q24 -39 24 -12 L23 5 Q22 15 15 21 Q5 31 1 31 L-1 31 Q-5 31 -15 21 Q-22 15 -23 5Z',
 'M-23 -17 Q-20 -40 6 -39 Q26 -37 25 -8 L24 7 Q23 14 20 20 Q15 30 12 30 L9 30 Q4 30 -9 21 Q-18 15 -19 4Z')
 if(v.pass==='base'){
  frame(-2.9*u,0,-.049*u,()=>{
  shape('M-26 7 C-39 -19 -22 -49 -5 -47 Q3 -50 16 -43 Q32 -36 31 -14 Q33 11 14 24 L11 21 Q1 25 -13 22 Q-25 19 -26 7Z',grad(-43,21,'#483632','#241c20'))
  })
  frame(0,0,0,()=>{
   flat('M-27 2 Q-23 18 -15 21 L-17 18 L-10 23 L-5 10 Z','#291f20')
  },dir,1)
 }else if(v.pass==='ears'){
  for(const i of [-1,1]){
   const far=Math.max(0,i*u)
   frame(i*23.9*v.cs+u*1.4,3-.34*i*u,-.1*u,()=>{
    shape('M-3 -4C2 -10 9 -5 4 6Q2 11 -3 9Z',skin,ink,.76)
    line('M0 -2Q5 -6 2 4L0 6 M1 2l-1 -1',sh,.73)
    dot(2,8.6,1.25,1.25,'#edc28c',ink,.54)
   },i*(1-.4*far),1)
  }
 }else if(v.pass==='skin'){
  shape(jaw,grad(-33,29,'#de9567',skin,'#f4b183'),ink,.91)
  clip(jaw,()=>{
   frame(8.7*u,0,0,()=>flat('M-33 -37H28V-4L19 -18 10 -28Q10 -11 -10 -6L-3 -15Q-14 -4 -27 -3Z','#d9865a'))
   flat(contour('M-26 -4 Q-21 14 -15 19 L-3 31 L-29 21Z','M-24 -4 Q-15 15 -8 19 L9 31 L-26 21Z'),'#cf7955')
  })
 }else if(v.pass==='eyes'){
  clip(jaw,()=>frame(9.75*u,0,0,()=>eyes(c,v,skin)))
 }else if(v.pass==='nose'){
  frame(11.8*u,0,0,()=>{
   line('M-.7 4 Q'+(-.8+1.56*u)+' 7 '+(3.15*u)+' 9 Q'+(3.7*u)+' 10 '+(2.18*u)+' 10.3','#884532',.61)
   for(let i of [-1,1]){
    c.save();c.globalAlpha=1-Math.max(0,i*u);line('M'+(i*1.45)+' 11.2q.48 -.5 1.2 -.12','#91472e',.56);c.restore()
   }
   line('M'+(.2+1.8*u)+' 7.3l.4 1.4','#ffdaa8',.5)
  })
 }else if(v.pass==='mouth'){
  mouth(c,v,10.8*u,18+.21*drop,-.04*u,1-.17*u*u,true)
 }else if(v.pass==='bangs'){
  // Locks over the forehead have more depth than the outer contour.
  function hair(path){
   let x
   return path.replace(/-?\d+(?:\.\d+)?/g,t=>{
    if(x===undefined){x=Number(t);return ''}
    const y=Number(t),depth=Math.max(0,1-(x/30)**2)
    const front=Math.max(0,Math.min(1,(y+48)/29))
    const xx=x*(1-.07*u*u)+u*(-1.1+(9.1+5.15*front)*depth)+.8*v.tilt*front
    x=undefined
    return ' '+xx+' '+(y-.062*u*xx+1.15*u*u*depth)+' '
   })
  }
  const f=(d,col)=>flat(hair(d),col),l=(d,col,width)=>line(hair(d),col,width)
  shape(hair('M-26 8 Q-36 -11 -27 -30 Q-21 -44 -9 -47 Q-3 -50 5 -46 Q20 -48 28 -25 Q34 -10 27 6 L23 -5 Q20 -16 9 -29 Q7 -16 -11 -9 Q-6 -14 -5 -17 Q-10 -12 -20 -9 Q-24 -4 -21 13 Q-24 10 -25 -3Z'),grad(-48,1,'#54403a','#382927','#291f23'))
  f('M3 -45Q-13 -37 -23 -18L-18 -23Q-23 -12 -25 -9Q-24 -28 -13 -37Z M7 -44Q23 -38 25 -21 L19 -29 21 -22 13 -32 15 -31Z','#604941')
  f('M-17 -13 Q-12 -25 2 -35 L-10 -22 -7 -23Z M5 -42L10 -30 5 -25 7 -33Z','#4d3834')
  l('M-23 -11 Q-18 -27 1 -38 M11 -39 Q21 -34 23 -22 M-7 -12 Q7 -24 8 -32 M7 -43 Q18 -49 27 -31 M-18 -38 Q-36 -18 -29 3 M-25 -19 Q-33 2 -22 17 M20 -20 Q30 6 20 18 M-22 -5 Q-22 13 -17 15 M5 -45Q-6 -52 -22 -35',ink,.66)
  f('M20 -16Q25 -2 19 9 Q24 1 24 -4Z M-23 -8 Q-24 14 -16 19 Q-21 10 -20 -9Z',dark)
  if(v.pins){
   l('M-22 -28L-13 -22 M-23 -25L-15 -19',ink,2.17)
   l('M-22 -28L-13 -22 M-23 -25L-15 -19','#dcb77d',1.24)
   l('M-21 -28L-17 -25','#fff7bd',.51)
  }
  l('M-25 -28Q-17 -43 -4 -44 M14 -40L19 -35','#856052',.68)
 }
}
