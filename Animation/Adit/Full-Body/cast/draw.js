import {Path2D} from '@napi-rs/canvas'
export const ink='#2b2024',tau=Math.PI*2
export const ease=v=>{const x=Math.min(1,Math.max(0,v));return x*x*x*(10+x*(6*x-15))}
export const pulse=(t,a,b,c,d)=>ease((t-a)/(b-a))-ease((t-c)/(d-c))
export const blink=(t,...times)=>Math.max(...times.map(x=>pulse(t,x-.081,x,x+.023,x+.15)))
export function kit(c){
 c.lineCap=c.lineJoin='round'
 const shape=(d,f,s=ink,w=.9)=>{
  const p=new Path2D(d)
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
 }
 const flat=(d,col)=>shape(d,col,null)
 const line=(d,col=ink,w=.78)=>shape(d,null,col,w)
 const dot=(x,y,rx,ry,f,s,w=.65,rot=0)=>{
  c.beginPath();c.ellipse(x,y,rx,ry,rot,0,tau);c.fillStyle=f;c.fill()
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 }
 const frame=(x,y,a,fn,sx=1,sy=1)=>{
  c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()
 }
 const clip=(d,fn)=>{c.save();c.clip(new Path2D(d));fn();c.restore()}
 const grad=(a,b,...colors)=>{
  const g=c.createLinearGradient(0,a,0,b)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
 }
 return {shape,line,flat,dot,frame,clip,grad}
}
// The local y axis follows the bone. Keep the silhouette width independent
// of projected length so that the sleeve doesn't inflate with the elbow.
export function bone(c,p,q,length,fn,mirror=1){
 c.save();c.translate(...p);c.rotate(Math.atan2(p[0]-q[0],q[1]-p[1]))
 c.scale(mirror,Math.hypot(q[1]-p[1],q[0]-p[0])/length);fn();c.restore()
}
export const end=(p,a,l)=>[p[0]-Math.sin(a)*l,p[1]+Math.cos(a)*l]
