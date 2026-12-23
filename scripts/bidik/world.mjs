import {createRequire} from 'node:module'
const {createCanvas,loadImage}=createRequire(new URL('../../Animation/Adit/Full-Body/package.json',import.meta.url))('@napi-rs/canvas')
export {loadImage}
import {kit} from '../../Animation/Adit/Full-Body/cast/draw.js'
export {kit}
export const {sin,cos,PI,abs,max,min,pow}=Math, tau=2*PI
export const sat=x=>max(0,min(1,x)),ease=x=>sat(x)**2*(3-2*sat(x)),R=(t,a,b)=>ease((t-a)/(b-a)),P=(t,a,b,c,d)=>R(t,a,b)-R(t,c,d),L=(a,b,p)=>a+(b-a)*p
export function canvas(w=1280,h=720){return createCanvas(w,h).getContext('2d')}
export function seed(s){return ()=>((s=s*16807%2147483647)/2147483647)}
export function rect(c,x,y,w,h,color,r=0,stroke='',lw=1){
 c.fillStyle=color
 if(!r){c.fillRect(x,y,w,h);return}
 c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
}
export function glow(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
 rect(c,x-r,y-r,r*2,r*2,g)
}
export const lane=await loadImage('assets/backgrounds/gang_kampung/senja.png')
function seaside(day,high){
 const c=canvas(),{grad,line,flat,frame,dot}=kit(c),rand=seed(7788),h=high?444:357
 const sky=day?['#5987ad','#80bace','#ffedcc']:['#575e96','#bf8fa9','#ffaf82','#ffeab5']
 rect(c,0,0,1280,h+1,grad(0,h,...sky))
 for(let j=0;j<46;j++){
  const x=rand()*1420-70,y=rand()*h,r=(12+rand()*61)*(1-y/h*.78)
  for(let i=0;i<26;i++){
   const a=rand()-.5,b=rand()
   dot(x+r*5*a,y-r*.4*b+r*.26*a,r*(.05+.68*rand()),r*(.04+.14*b)*(1-abs(a)),day?'#fff4e328':y>h*.65?'#fff1b72b':'#ffc29424',null,0,.06)
  }
 }
 const sun=day?327:804
 glow(c,sun,h-54,420,'#ffdf9295');glow(c,sun,h-54,116,'#fff0acdb')
 dot(sun,h-54,day?28:39,day?28:39,'#fffce1')
 for(let k=0;k<3;k++){
  const color=['#b08da059','#927c9775','#646c898c'][k]
  let d='M-10 '+h
  for(let i=-10;i<1300;i+=9){
   const amp=min(1,abs(i-sun)/430)
   const y=h-amp*(75-22*k)*(1+.51*sin(i*.014+k*8)+.22*sin(i*.03-k)+.05*rand())*.63
   d+='L'+i+' '+y
  }
  flat(d+'V'+h+'Z',color)
 }
 for(let i=0;i<195;i++){
  const x=rand()*517,y=(10+rand()*32)*(1-x/530)
  rect(c,x,h-y,4+rand()*13,y+1,day?'#778b9b':'#837788')
  if(rand()<.65)rect(c,x+1,h-y+3,3,1.7,'#ffce91')
 }
 rect(c,0,h,1280,720-h,grad(h,690,...(day?['#69a8bc','#296c86','#25465f']:['#c8959b','#867e99','#415a79','#303d58'])))
 for(let i=0;i<6600;i++){
  let x=rand()*1280,y=rand()*(720-h),s=rand()
  let shine=abs(x-sun)<(18+rand()*100+y*.58)*rand()
  dot(x,y+h,(2+y*.048)*s,.35+s*y*.004,shine?'#ffebae99':rand()<.5?'#ffffff28':'#232f511f')
 }
 glow(c,sun,h,210,'#ffdb7d5c')
 if(!high){
  rect(c,0,555,1280,165,grad(555,720,'#ad8b84','#e2ac83','#bc8a78'))
  for(let x=-2400;x<3600;x+=377)line('M'+(730+(x-730)*.21)+' 546L'+x+' 720','#82677675',1.3)
  for(let i of [560,584,634,712]){rect(c,0,i,1280,2,'#61465b66');rect(c,0,i+2,1280,2,'#ffd39891')}
  for(let j=0;j<5600;j++)rect(c,rand()*1280,555+rand()*170,rand()*4,rand()*1.9,j%2?'#ffedbf38':'#38375626')
  rect(c,0,472,1280,85,grad(472,557,'#8b707a','#ac8783','#926e71'))
  rect(c,0,460,1280,13,'#ffcf92');rect(c,0,473,1280,4,'#625465a6')
  for(let i=40;i<1280;i+=198){rect(c,i,461,2,97,'#755e6a');rect(c,i+2,463,2,94,'#fec38099')}
  rect(c,0,431,1280,5,'#534559');rect(c,0,430,1280,1.7,'#ffde9d')
  for(let i=36;i<1280;i+=99)rect(c,i,433,4,27,'#795f65')
  glow(c,sun,452,230,'#ffcc6855')
 }
 return c.canvas
}
export const sea=seaside(false,false),roof=seaside(true,true)
const plates=new Map()
export function plate(im,b){
 if(!b)return im
 if(!plates.has(im))plates.set(im,{})
 const cache=plates.get(im)
 if(!cache[b]){
  const c=canvas()
  c.filter='blur('+b+'px)';c.drawImage(im,-18,-10,1316,740);c.filter='none'
  cache[b]=c.canvas
 }
 return cache[b]
}
export function birds(c,t,x,y,s=1){
 const {frame,flat}=kit(c)
 for(let i=0;i<5;i++)frame(x-i*44*s,y+(15*sin(i*5)+8*sin(2*t+i)-i*7)*s,-.09,()=>{
  const b=11*sin(t*12+i*1.8)-3
  flat('M-2 1 Q-7 '+(b-4)+' -16 '+b+'Q-7 '+(b+1)+' 0 -1 Q5 '+(b-3)+' 14 '+(b-2)+'Q5 '+b+' 2 2L-7 4Z','#433b4bd4')
 },s,s)
}
export function branch(c,t,x,y,s,angle,bright=false){
 const {frame,flat,line}=kit(c)
 frame(x,y,angle+.034*sin(t*2),()=>{
  flat('M-30 -7Q70 -3 214 68Q80 10 -30 5Z','#483735')
  for(let i=0;i<10;i++)frame(18*i,i*i*.51+3,i%2?.7:-.6,()=>{
   line('M0 0L73 12','#534332',1.5)
   for(let j=1;j<6;j++)frame(j*14,j*2,j%2?-.8+.1*cos(2*t+j+i):.85+.15*sin(2*t+j+i),()=>{
    flat('M0 0Q13 -13 39 -2Q25 11 0 0',bright?['#6b7739','#9da13c','#c39237'][j%3]:['#223934','#455126','#4d682d'][j%3])
    flat('M0 0 Q15 -11 39 -2L13 1Z','#ffcf6246')
   })
  })
 },s,s)
}
export function scene(c,t,bg='street',zoom=1,pan=0,blur=0,vertical=360){
 const street=bg==='street',city=bg==='roof',im=street?lane:city?roof:sea
 const {frame,flat,line,dot,grad}=kit(c)
 frame(640+pan+3*sin(.64*t),360+1.4*cos(.8*t),0,()=>{
  c.translate(-640,-vertical)
  c.drawImage(plate(im,blur),0,0,1280,720)
  if(street){
   branch(c,t,138,-8,1,.15,true);branch(c,t,1284,56,1.05,2.79)
   birds(c,t,398+(t*74)%572,108,.75)
  }else{
   if(!blur){
    birds(c,t,(t*75)%1680-170,189+48*sin(.25*t),.8)
    for(let j=0;j<97;j++){
     const x=813+sin(32.4*j)*cos(3.6*j)*126+3*sin(2*t+j),y=359+((j*83)%98)
     const u=max(0,sin(j*8.67+3.2*t))**5
     if(!city&&u>.02)dot(x,y,8*u,1.1*u,'#fff8ca')
    }
   }
   if(city){
    rect(c,0,544,1280,176,grad(544,720,'#c3a68c','#e0c29c','#9c8885'))
    for(let j=0;j<1280;j+=52){rect(c,j,336,4,209,'#43566a');rect(c,j+4,336,2,205,'#d7d6c1')}
    rect(c,0,328,1280,10,'#46576a');rect(c,0,327,1280,3,'#ffefcb')
    line('M-10 119 Q432 156 1298 87','#443e44',2)
    for(let i=0;i<6;i++){
     let x=i*228-86,y=120+i*5-i*i*2
     frame(x,y,.05*sin(t*2+i),()=>{
      let a=13*sin(3*t+i*.8)
      flat('M0 0L150 -4 Q167 92 '+(155+a)+' 252 Q90 262 '+a+' 238Z',grad(0,259,i%2?'#fff6d9':'#fffcf5','#e7dcd5','#b9bed2'))
      flat('M2 0Q34 58 '+(27+a)+' 245L'+a+' 238Z M96 0L112 214L135 254Z','#7481972b')
      for(let n of [10,134])rect(c,n,-10,7,23,'#ad7453',2)
     })
    }
   }
  }
 },zoom*1.025,zoom*1.025)
}
export function atmosphere(c,t,coast=false){
 const {dot,grad}=kit(c)
 for(let j=0;j<42;j++){
  const x=(j*743+t*(7+j%12))%1320-20,y=(j*291+t*(1+j%4))%736+7*sin(t+j)
  const a=1+.9*cos(t*1.65+j)
  dot(x,y,a,a,'#fff4bd91')
 }
 rect(c,0,0,1280,720,grad(0,720,'#29162e26','#f4b65108','#ff8d4d09','#2a122825'))
 glow(c,coast?823:466,coast?262:98,350,coast?'#ffa75125':'#ffda6f20')
}
