// Coordinates in the plane of the back of the handset. The origin is the
// wrist. Palm, phone and fingertips rotate together as one closed grip.
export function phone(c,Path,{reach,gripTurn}){
 const ink='#39222a',skin='#e6a06d',tan='#c6794f'
 c.translate(400,317)
 c.scale(-1,1)
 c.lineCap=c.lineJoin='round'
 function shape(d,col,edge=ink,w=.86){
  const p=new Path(d)
  if(col){c.fillStyle=col;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
 }
 function ring(x,y,r,color,edge,w=.64){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 // Ulnar side of the hand, thenar pad and a partially hidden thumb.
 const w=.82+.1*reach,h=1-.23*gripTurn
 c.scale(w,h)
 const wrist=8/w
 const back='M'+(-wrist)+' 2 Q-10 -2 -14 -10 Q-18 -19 -16 -27 Q-15 -34 -11 -30 L5 -35 Q16 -37 17 -28 L17 -16 Q17 -9 12 -6 Q'+wrist+' -2 '+wrist+' 2'
 shape(back,skin,null)
 shape(back,null)
 shape('M-14 -20 L15 -20 L12 -9 Q6 -3 -5 -4 L-10 -3Z',tan,null)
 c.translate(3,-7)
 // Narrow lit rim and dark side case.
 shape('M-12 0 Q-15 0 -15 -4 L-15 -53 Q-15 -57 -11 -57 H11 Q15 -57 15 -53 V-4 Q15 0 11 0Z','#1d2531','#18202b',1)
 shape('M-12 -3V-53Q-12 -56 -9 -56H11Q14 -56 14 -52V-4Q14 -2 11 -2H-9Q-12 -2 -12 -3Z','#42535c','#1d2634',.72)
 shape('M-11 -48V-53Q-11 -55 -9 -55H10Z M-11 -16 L13 -40 V-32L-11 -8Z','#65838d60',null)
 shape('M-14 -22V-31 M-14 -35V-40 M-11 -50V-52Q-11 -55 -8 -55H9',null,'#abc5c9',.7)
 c.save();c.scale(-1,1)
 shape('M-10 -51Q-10 -53 -8 -53H-2Q0 -53 0 -51V-40Q0 -38 -2 -38H-8Q-10 -38 -10 -40Z','#202b34','#8ca0a9',.54)
 for(const y of [-49,-42]){
  ring(-5,y,2.95,'#0d121e','#718289');ring(-5,y,1.48,'#293448')
  ring(-5.95,y-.7,.76,'#b2d3da')
 }
 ring(3,-50,1.2,'#ffe6b7');c.restore()
 // The index and middle fingers curl around the edge. The little finger
 // supports the base instead of lying flat across the case.
 shape('M12 -28 Q17 -29 19 -25 Q21 -18 19 -9 Q19 -4 14 0 L7 2 L10 -10Z',tan,null)
 shape('M15 -29 Q20 -28 20 -22 L19 -10 Q19 -4 14 0',null)
 const digit=(x,y,slant)=>{
  c.save();c.translate(x,y);c.rotate(slant)
  shape('M16 -3.1 Q11 -3.7 2 -3 Q-1 -2.5 0 1 Q1 3.3 4 3 L14 2.9 Q17 3 18 1',skin,null)
  shape('M16 -3.1 Q11 -3.7 2 -3 Q-1 -2.5 0 1 Q1 3.3 4 3 L14 2.9',null,ink,.77)
  shape('M1 -.8 Q1 -2.1 4 -2 L5 -1.5 L5 .75 Q1 2 1 -.8Z','#f2bb8d','#ac6849',.41)
  shape('M8 -2L8 -.6 M10 -2L10 -1',null,'#b06b4c',.52)
  c.restore()
 }
 digit(.4,-26,.092)
 digit(-1.3,-19,.002)
 digit(.3,-12.4,-.071)
 shape('M15 -8 Q12 -8 7 -6 L2 -4 Q-1 -1 2 1 Q4 2 9 1 L14 0 Q18 -2 18 -6',skin,null)
 shape('M15 -8 Q12 -8 7 -6 L2 -4 Q-1 -1 2 1 Q4 2 9 1 L14 0',null)
 shape('M2 -2 Q3 -3 5 -3 L6 -1 Q3 1 2 -2Z','#f4ba8d','#ab624a',.44)
}
