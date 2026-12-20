// Adit's anatomical left hand. In the hanging pose the back of the
// hand faces the viewer, thumb towards the thigh. The case is behind
// the knuckles throughout the lift. No mirrored hand or sprite swap.
const ink='#372125',skin='#e6a06d',shade='#bd7148',crease='#965236'
function brush(c,Path){
 c.lineCap=c.lineJoin='round'
 return (d,col,edge=ink,w=.84)=>{
  const p=new Path(d)
  if(col){c.fillStyle=col;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
 }
}
export function leftForearm(c,Path,a,b,v){
 const draw=brush(c,Path)
 const d=Math.hypot(b.x-a.x,b.y-a.y)
 c.translate(a.x,a.y)
 c.rotate(Math.atan2(b.y-a.y,b.x-a.x))
 const w=8.15*(1+.052*v.reach)
 const outline='M0 -11.7 Q'+d*.22+' -14.1 '+d*.57+' -11.2 L'+d+' '+(-w)+' A'+w+' '+w+' 0 0 1 '+d+' '+w+' Q'+d*.47+' 12 '+d*.29+' 12.1 Q-1 13 -6.5 9.6'
 draw(outline+' Q-17 -3 -6 -10 Z',skin,null)
 draw(outline,null)
 c.save();c.globalAlpha=v.reach
 draw('M-6.5 9.6 Q-17 1 -9 -8 Q-6 -11 0 -11.7',null)
 c.restore()
 draw('M1 11.3Q13 13 '+(d-3)+' 8 Q'+d*.35+' 9 19 9.2Z',shade,null)
 draw('M2 5 Q6 2 4 -1 M8 5L6 3',null,'#b26b46',.54)
}
function handset(c,Path,g){
 const draw=brush(c,Path)
 function dot(x,y,r,f,s){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=f;c.fill()
  if(s){c.lineWidth=.54;c.strokeStyle=s;c.stroke()}
 }
 c.save()
 c.translate(-8.35-5.85*g,26.7+4.3*g)
 c.rotate(-2.22)
 c.scale(.86+.08*g,.97+.04*g)
 // Small side bevel, speaker and raised camera cluster.
 draw('M-13 -23 Q-13 -27 -9 -27 L10 -27 Q14 -27 14 -23 V23 Q14 27 10 27H-9 Q-13 27 -13 23Z','#19212d','#15191d',1)
 draw('M-12 -23 Q-12 -26 -9 -26 H9 Q12 -26 12 -23 V23 Q12 26 9 26 H-9 Q-12 26 -12 23Z','#42535e','#26303a',.72)
 draw('M-11 -18V-23Q-11 -25 -8 -25H9Z M-11 11 L11 -13 V-8L-11 16Z','#64788688',null)
 draw('M-11 -20V-23Q-11 -25 -9 -25H8 M13 -11V-4',null,'#b7c2bd',.66)
 draw('M-10 -22Q-10 -24 -8 -24H-3Q-1 -24 -1 -22V-11Q-1 -9 -3 -9H-8Q-10 -9 -10 -11Z','#26323d','#8da2ae',.6)
 for(const y of [-20.1,-13.1]){
  dot(-5.55,y,2.92,'#10141e','#8899a4');dot(-5.55,y,1.71,'#293c54')
  dot(-6.3,y-.7,.66,'#aecfda')
 }
 dot(1.9,-21,1.07,'#ffe7b3')
 c.restore()
}
export function phone(c,Path,{reach:g,gripTurn}){
 c.translate(400,317)
 const draw=brush(c,Path)
 // Forearm rolls slightly towards the camera while passing the waist.
 c.scale(1-.085*gripTurn,1-.115*gripTurn)
 const thumb=-23+8*g
 draw('M-8 0 C-9 9 -14 12 '+thumb+' 18 Q'+(thumb-4)+' 22 '+thumb+' 23 Q-19 24 -10 18 L-1 14Z',skin)
 draw('M-10 12L'+thumb+' 22 Q-16 20 -6 16Z',shade,null)
 handset(c,Path,g)
 // Back of the hand meets the forearm, with the four metacarpals
 // forming a shallow arc. Pressure closes the index as the phone rises.
 const knuckle='M-8 -4 C-7 3 -9 7 -12 12 Q-14 16 -13.6 21 Q-13.4 24 -10 24 L9.4 23 Q14.3 23 13.4 18 Q13 13 10 8 Q8 4 8 -4'
 draw(knuckle,skin,null)
 draw('M-8 -2 C-7 3 -9 7 -12 12 Q-14 16 -13.6 21 M13.4 20 Q13 13 10 8 Q8 4 8 -2',null)
 draw('M8 2 Q9 8 12 14 L13 19 L11 20 L8 13Z',shade,null)
 draw('M-7 6 L-10 14 L-6 11 M-4 11L-2 8 M3 7L6 11',null,'#b96f49',.54)
 const fingers=[
  [-10.3,18.3,6.8,-2.9-.7*g,21.9-2*g],
  [-3.6,18.1,7.15,-1.7+.4*g,19.7+2.5*g],
  [3.25,17.7,6.78,-.95+.55*g,17.6+2.9*g],
  [9.76,16.9,5.83,-.55+.45*g,14.2+2.5*g]
 ]
 for(let i=3;i>=0;i--){
  const [x,y,w,dx,h]=fingers[i]
  c.save();c.translate(x,y);c.rotate(-Math.atan2(dx,h))
  const r=w*.5
  const silhouette='M'+(-r)+' 1 Q'+(-r-.2)+' '+h*.35+' '+(-r+.15)+' '+(h-3.2)+' C'+(-r+.25)+' '+(h+1)+' '+(r-1.35)+' '+(h+1)+' '+(r-.53)+' '+(h-2.6)+' Q'+(r+.2)+' '+h*.47+' '+r+' 1'
  draw(silhouette,skin,null)
  draw('M'+(-r+.2)+' '+(h*.39)+' L'+(-r+.12)+' '+(h-3)+' Q-2 '+(h+1)+' 1 '+(h-.9)+' Q-2 '+(h-2)+' '+(-r+.2)+' '+(h*.39),shade,null)
  draw(silhouette,null,ink,.73)
  draw('M-1.8 '+(h-2)+'q-1 -4.7 1.8 -4.5q2.4 0 1.8 4.5q-2 1.45 -3.6 0Z','#efb384','#ac6947',.42)
  draw('M-2.35 '+h*.37+'q1.2 -.65 2.7 0 M-1.5 '+(h*.37+1.1)+'l1.38 -.08',null,crease,.48)
  c.restore()
 }
 draw('M-10 14L-8.6 14.8 M-5 15Q-4 14 -2 14.6 M2 14L4 14 M8 13L10 13.5',null,'#ac6644',.53)
}
