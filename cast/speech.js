import {kit,blink,pulse} from './draw.js'
// opening, half-width, rounding, upper teeth, tongue
export const lips={
 rest:[0,6.45,0,0,0],M:[0,5.5,0,0,0],A:[6.7,7.65,.18,.93,1],I:[2.9,8,.02,1,.15],
 U:[3.45,3.45,.98,0,.23],E:[4.15,7.4,.12,1,.53],O:[5.9,4.9,.95,.11,.46],
 S:[1.7,6.65,.04,1,0],F:[1.36,5.6,.02,.94,0],L:[3.7,6.8,.13,.95,1.5]
}
export const cue={
 // Mau ikut? Aku baru sampai.
 nara:'0 rest .18 M .28 A .42 U .54 I .66 S .77 U .88 S 1.01 rest 1.36 rest 1.45 A 1.57 S 1.68 U 1.8 M 1.91 A 2.05 L 2.17 U 2.3 S 2.41 A 2.55 M 2.64 M 2.75 A 2.9 I 3.06 rest 3.42 rest',
 // Boleh. Tapi, tunggu sebentar.
 adit:'0 rest .2 M .31 O .45 L .59 E .77 rest 1.08 rest 1.17 L 1.26 A 1.39 M 1.51 I 1.68 rest 1.81 L 1.92 U 2.04 S 2.18 U 2.3 S 2.4 E 2.52 M 2.62 E 2.75 L 2.9 A 3.06 L 3.21 rest 3.48 rest'
}
const cues={}
for(const k in cue){
 const a=cue[k].split(' ')
 cues[k]=a.flatMap((x,i)=>i%2?[]:[[+x,lips[a[i+1]]]])
}
export const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
export function sequence(k,t){
 const arr=cues[k],i=arr.findIndex(p=>p[0]>t)
 if(i<=0)return lips.rest
 const [ta,a]=arr[i-1],[tb,b]=arr[i]
 const u=Math.max(0,Math.min(1,1-(tb-t)/Math.min(.125,tb-ta)))
 return mix(a,b,u*u*(3-2*u))
}
export function acting(k,t){
 const n=k==='nara'
 return {lip:sequence(k,t),blink:blink(t,n?1.18:.92,3.32),
  accent:pulse(t,.12,.31,.58,.97)-.55*pulse(t,1.4,1.66,2,2.26)+.62*pulse(t,2.31,2.52,2.87,3.3),
  nod:.021*Math.sin(t*8.8)*Math.sin(t*Math.PI/3.48)}
}
export function mouth(c,v,x,y,angle,sx=1,nara=false){
 const {frame,clip,flat,line,shape,dot}=kit(c)
 const [h,width,r,tooth,tongue]=v.lip||lips.rest
 const m=v.smile||0,w=width*(1+.12*m),corner=-1.38*m*(1-r)
 const lip=nara?'#69332e':'#4d2826'
 frame(x,y,angle,()=>{
  const top=-h*.29-.2,low=h*.71+.1
  const cx=w*(.58+.525*r),tx=w*(.65-.225*r)
  const path='M'+(-w)+' '+corner+' C'+(-cx)+' '+top+' '+(-tx)+' '+top+' 0 '+top+' C'+tx+' '+top+' '+cx+' '+top+' '+w+' '+corner+' C'+cx+' '+low+' '+tx+' '+low+' 0 '+low+' C'+(-tx)+' '+low+' '+(-cx)+' '+low+' '+(-w)+' '+corner+'Z'
  if(nara) {
   flat('M'+(-w)+' '+corner+' Q-2 '+(top-1.4)+' 0 '+(top-.6)+' Q2 '+(top-1.48)+' '+w+' '+corner+' Q.3 '+(low*2+2.16+1.3*m)+' '+(-w)+' '+corner+'Z','#c96d59')
  }
  if(h<.4){
   line('M'+(-w)+' '+corner+' Q-.4 '+(.2+2.44*m)+' '+w+' '+(corner-.14),lip,.78)
  }else{
   shape(path,'#601f2c',lip,.64)
   clip(path,()=>{
    if(tongue>.02)dot(.7,low+.57,w*.88,Math.min(h*.8,3.17)*tongue,'#d6766f')
    if(tooth>.02){
     const a=top+Math.min(1.45,h*.6)*tooth
     flat('M-10 -5H10V'+(a-.54)+' Q0 '+(a+.55)+' -10 '+(a-.54)+'Z','#fff5e1')
     if(h<2.1&&tooth>.6)flat('M-9 4H9V'+(low-.35)+'Q0 '+(low-1.34)+' -9 '+(low-.35)+'Z','#ebd5c1')
    }
   })
   line(path,lip,.62)
  }
  line('M-2 '+(low+2.02)+'q2 .5 3.8 0',nara?'#c47351':'#985837',.51)
 },sx,nara?.96:1)
}
