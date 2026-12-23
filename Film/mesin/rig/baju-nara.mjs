// Kaus dan celana Nara, disalin dari cast/casual.js supaya bisa dilengkungkan. Aslinya tidak diubah.
import {kit,bone,ink} from './kuas.mjs'
const ivory='#afb88a',fabric='#87956c',fold='#6e805b',berry='#8f774d',edge='#625138',rose='#bf7486'
export function tee(c,v,part){
 const {shape,frame,line,flat,dot,grad,clip}=kit(c)
 if(part==='neck'){
  const d='M-13 76 Q-11 100 -15 107 L-27 114 L0 140 28 113 15 107 Q11 100 13 76Z'
  shape(d,'#f1ad7f')
  clip(d,()=>{
   const u=v.yaw
   flat('M-16 80L-14 '+(95-u*6)+' Q'+(2+8*u)+' '+(108+v.lip[0]*.18)+' '+(4+8*u)+' 104 L15 '+(95+6*u)+' 15 77Z','#b96a46')
   line('M-10 104l4 8 M10 104l-3 8','#b86e48',.64)
  })
  return
 }
 if(part==='daisy'){
  frame(29,157,-.19,()=>{
   for(let i=0;i<9;i++)frame(0,0,i*Math.PI*2/9,()=>dot(0,-4.72,1.53,2.86,'#fff3dc','#685435',.47))
   dot(0,0,2.75,2.75,'#efb452','#79512f',.6)
   dot(-.94,-.9,.9,.7,'#ffe399')
  })
  return
 }
 const d='M-18 106 Q-48 114 -52 121 Q-57 147 -52 184 L-48 212 -50 226 Q-52 237 -45 239 L-47 248 Q-24 254 0 252 Q29 257 47 249 L43 241 49 233 46 221 Q49 192 54 166 L51 121 Q46 114 18 106 Q0 132 -18 106Z'
 shape(d,grad(109,249,ivory,'#99a77c',fabric))
 clip(d,()=>{
  flat('M-52 122 Q-53 161 -39 178 L-47 175 Q-42 191 -24 205 L-47 193 Q-44 210 -17 223 L-45 218 -28 234 -38 234 -19 248 -56 254Z M52 132 Q54 178 31 198 L49 190 Q28 211 -13 211 Q14 217 42 205 L20 225 45 216 12 244 46 231 25 249 52 253Z',fold)
  flat('M-44 230L-8 244 -27 230 -4 237 22 224 -2 244 9 252 -24 250Z','#798964')
  line('M-48 173L-38 186 M35 207L23 216 M-38 217Q-30 225 -13 226 M-39 243L-32 245 M16 244l16 -11','#687451',.65)
 })
 shape('M-21 107 L-15 104 Q0 123 15 104 L21 107 Q1 138 -21 107Z','#ffedcf',edge,.86)
 line('M-17 108Q0 131 18 107','#fffaf1',.78)
}
export function sleeve(c,p,q,r){
 const {shape,line,flat,grad}=kit(c)
 bone(c,p,q,88,()=>{
  shape('M-12 -13Q7 -26 17 0 Q22 15 20 29 L22 51Q2 56 -17 51 L-18 9',grad(-10,55,ivory,fabric))
  flat('M-12 -3 Q-8 35 7 44 L-6 40 5 52 -15 51 -17 10Z',fold)
  line('M14 3 Q18 13 16 27 M19 35l-5 5','#707e52',.77)
  shape('M-17 47 Q2 51 22 46 L23 53 Q5 58 -17 54Z','#f9e6c8',edge,.86)
  line('M-15 50Q4 54 21 49','#fff9eb',.83)
 },r?-1:1)
}
export function pants(c,type,r,v){
 const {frame,flat,shape,line,grad,dot}=kit(c)
 if(type==='waist'){
  flat('M311 250 H341L338 322 326 339 314 321Z',grad(245,444,'#f5d9b5','#ffebcf','#f4ddbe'))
  line('M324 264V323L328 334 M332 274V307L324 312',edge,.7)
  return
 }
 if(type==='belt'){
  shape('M281 242Q326 249 371 242L373 261Q327 269 279 261Z','#ffeaca',ink,.85)
  shape('M281 246Q326 253 371 246L372 256Q326 263 280 256Z',grad(247,261,'#b77841','#86492d'), '#553322',.78)
  for(const x of [292,357])shape('M'+x+' 244l6 .6v17l-6 -.4Z','#ffebce','#896844',.6)
  for(const x of [304,310,316])dot(x,254,.75,.75,'#63351f')
  frame(326,255,0,()=>{
   const buckle='M-6 -6H6Q9 -6 9 -3V3Q9 6 6 6H-6Q-9 6 -9 3V-3Q-9 -6 -6 -6Z'
   line(buckle,'#603c24',3)
   line(buckle,'#ecc379',1.8)
   line('M-10 0h5','#ffe09a',1.7)
   line('M-6 -6h8','#ffefd1',.87)
  })
  return
 }
 frame(326,0,0,()=>{
  if(type==='thigh'){
   flat('M-43 244 Q-61 283 -59 340 L-67 441Q-34 452 -10 441 L-4 350 2 328 0 247Z',grad(245,444,'#f5d9b5','#ffebcf','#f4ddbe'))
   flat('M-46 261Q-49 295 -39 314 L-51 300 -49 344 -65 437 -59 328Z M-5 307 Q-15 344 -26 365 L-15 358 -28 429 -11 443 0 329Z','#ddbd95')
   flat('M-33 269L-27 277 -27 314 -44 426 -40 343Z','#fff1d6')
   line('M-43 244 Q-61 283 -59 340L-67 441 M-10 441L-4 350 0 335')
   line('M-49 269Q-44 289 -29 293 M-22 268L-25 314 M-55 319L-62 432','#af885b',.74)
  }else{
   const d='M-67 441Q-61 414 -38 416 Q-12 415 -10 441 L-15 543 -11 559 Q-37 567 -76 557L-73 540Z'
   flat(d,grad(418,563,'#f4ddbe','#f8e6c7','#efdbbd'))
   flat('M-66 440 L-52 454 -65 448 -71 544 -75 556 -59 558 -62 544 -50 479 -55 492 -55 457Z M-11 440 L-26 430 -20 456 -36 536 -29 526 -39 563 -12 559 -16 545Z','#ddbd95')
   flat('M-44 426L-51 521 -47 555 -42 475Z','#fff1d6')
   line('M-67 441L-73 540 -76 557Q-37 567 -11 559L-15 543 -10 441')
   line('M-63 449L-69 539 M-72 552Q-40 560 -15 554 M-47 439l13 5','#b58e66',.67)
  }
 },r?1:-1,1)
}
export function sock(c,r){
 const {frame,shape,line}=kit(c)
 frame(r?280:371,578,0,()=>{
  shape('M-13 -72H14L10 11H-11Z','#fcf1e4')
  line('M-9 -26L-8 -5 M-4 -25L-3 -6 M2 -26V-6 M8 -23L7 -6','#dcc7c1',.64)
 },r?1:-1,1)
}
export function shoe(c,right,leg){
 const {frame,shape,line,flat,dot,grad}=kit(c)
 const step=Math.min(1,leg.inward/12),roll=leg.roll
 // Pull the toe towards the walking axis while leaving the heel on its pivot.
 const toe=-10+6*step+1.25*roll
 frame(right?282:370,578,0,()=>{
  shape('M-16 -3 L17 -3 Q19 10 20 23 Q21 32 17 36 L'+(toe-20)+' 36 Q'+(toe-21)+' 27 '+(toe-16)+' 23 Q-16 15 -16 -3Z',grad(0,35,'#dcc5a5','#f8efe6'))
  flat('M-15 9 Q0 14 17 8 L18 15 Q0 19 -15 14Z M'+(toe-14)+' 28 L-12 9 L5 12 L'+(toe+11)+' 29Z','#e6d2b4')
  shape('M'+(toe+9)+' 28 L11 18 L14 20 L19 14 L19 20 L15 25 L12 23 L'+(toe+12)+' 31Z','#74835e','#575d3f',.57)
  for(let j=0;j<4;j++){
   const x=toe*(.46+.15*j),y=13+3.2*j
   for(let k of [-1,1])dot(x+k*8,y,1.26,1.33,'#f1c69f',ink)
   line('M'+(x-8)+' '+y+'q7 -2.2 16 0','#eee8df',1.55)
  }
  shape('M'+(toe-20)+' 34 Q'+(toe-20)+' 24 '+toe+' 24 Q'+(toe+15)+' 24 '+(toe+17)+' 34Z','#fff9f0')
  shape('M'+(toe-20)+' 32 Q'+toe+' 36 20 30 L20 37 Q16 42 '+toe+' 42 Q'+(toe-22)+' 42 '+(toe-20)+' 37Z','#ebe1d8')
  flat('M'+(toe-19)+' 38 Q'+toe+' 42 19 35 L19 37 Q10 41 '+toe+' 41 Q'+(toe-18)+' 41 '+(toe-19)+' 38Z','#bbaea0')
  line('M'+(toe-17)+' 35 Q'+toe+' 38 18 33 M13 34v4','#958c85',.65)
 },right?1:-1,1)
}
