// Animation • Adit. Coordinates are in the front model sheet's native units.
// R / L are the actor's right / left, independent of the viewer.
export function makeRig(atlas,Path){
const ink='#251d20', skin='#e6a06d', shade='#ae623d', shirt='#f1ddda', charcoal='#30282a'
let c,p
const bones=[],pieces=[]
function bone(name,parent,x,y){bones.push({name,parent,x,y})}
function layer(name,bone,draw,variant=''){pieces.push({name,bone,draw,variant})}
function path(d,fill,stroke=ink,w=.91){
 const shape=new Path(d)
 if(fill){c.fillStyle=fill;c.fill(shape)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(shape)}
}
function flat(d,f){path(d,f,null)}
function line(d,color=ink,w=.75){path(d,null,color,w)}
function ellipse(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill()}
function within(d,fn){c.save();c.clip(new Path(d));fn();c.restore()}
function local(x,y,a,fn,s=1,v=s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,v);fn();c.restore()}
function texture(d,stroke=ink,w=.86){
 within(d,()=>c.drawImage(atlas,0,0))
 if(stroke)line(d,stroke,w)
}
function grad(a,b,u,v){let g=c.createLinearGradient(0,a,0,b);g.addColorStop(0,u);g.addColorStop(1,v);return g}
const rad=Math.PI/180
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const sides=['R','L']
bone('hips',null,326,286)
bone('spine','hips',326,269)
bone('tie','spine',328,149)
bone('neck','spine',326,117)
bone('head','neck',326,91)
bone('fringe','head',334,28)
for(let k of sides){
 const r=k==='R'
 bone('shoulder'+k,'spine',r?267:385,146)
 bone('elbow'+k,'shoulder'+k,r?258:394,233)
 bone('wrist'+k,'elbow'+k,r?250:400,317)
 bone('thigh'+k,'hips',r?300:352,295)
 bone('shin'+k,'thigh'+k,r?291:361,441)
 bone('foot'+k,null,r?280:371,578)
}
layer('01 Backpack','spine',()=>{
 path('M273 169 Q262 146 269 129 Q279 111 301 123 L357 124 Q381 104 385 145 L389 260 Q389 290 366 290 H281 Q256 291 263 262Z','#4b4936')
 line('M267 169 Q285 132 298 132 M381 182 Q367 149 349 141','#242424',2)
})
for(let k of sides){
 const r=k==='R'
 layer('02 Shoe '+k,'foot'+k,()=>{
  texture(r?'M265 578 L301 577 L303 616 Q300 620 281 620 L246 620 Q243 610 251 604 L262 597Z':'M350 575 L388 573 L393 596 Q412 604 406 620 H353 L349 617Z')
 })
 layer('03 Shin '+k,'shin'+k,()=>{
  const d=r?'M264 441 Q266 412 289 410 Q312 414 310 443 L303 498 L303 535 Q312 552 304 565 L302 590 Q283 586 264 581 L263 557 L266 547 L264 507 Z':'M339 439 Q343 416 358 416 Q380 415 381 436 L380 506 Q384 538 381 547 L387 561 L387 590 Q373 595 351 593 L350 570 L346 563 L349 550 L346 542 L344 490Z'
  flat(d,grad(422,585,'#746d73','#736c70'))
  within(d,()=>{
   flat(r?'M264 441 L285 429 L271 497 L269 538 L289 512 L279 550 L304 532 L295 567 L303 579 L299 588 L281 576 L262 581Z':'M340 435 L366 453 L346 452 L352 494 L352 543 L371 524 L359 552 L368 545 L364 563 L385 581 L386 593 L348 598Z','#5a5459')
   flat(r?'M274 547 L283 560 L274 556 L267 575 L281 560 L293 566Z M304 533 L300 554 L295 542Z':'M348 553 L353 562 L374 549 L368 562 L382 576 L367 567 L355 575Z','#413c42')
   line(r?'M271 469 l10 -19 M293 439 L285 485 M264 562 l10 -7 M284 554 l9 9':'M378 465 l-10 -15 M359 455 L363 504 M362 563 l14 -7','#38313b',.64)
  })
  line(r?'M264 436 L264 507 L266 547 L263 557 L264 581 Q283 586 302 590 L304 565 Q312 552 303 535 L303 498 L310 443':'M339 439 L344 490 L346 542 L349 550 L346 563 L350 570 L351 593 Q373 595 387 590 L387 561 L381 547 Q384 538 380 506 L381 436')
 })
 layer('04 Thigh '+k,'thigh'+k,()=>{
  const d=r?'M273 293 Q278 261 303 266 Q327 262 327 302 L325 346 L310 443 Q290 460 264 439 L271 388Z':'M325 286 Q344 247 374 276 L380 324 L381 440 Q352 454 339 437 L327 340Z'
  flat(d,grad(279,444,'#69636a','#766f75'))
  within(d,()=>{
   flat(r?'M321 337 L313 386 L309 422 L292 439 L307 430 L311 438 L313 450 L335 346Z M263 395 L280 320 L273 392Z':'M325 324 L348 343 L336 345 L346 433 L364 452 L348 442 L353 453 L334 435Z M356 433 L371 411 L360 431 L376 424 L347 451Z','#4d484e')
   line(r?'M302 315 L294 422 M276 343 l5 -22 M313 390 l-6 31':'M355 331 L362 409 M344 383 L345 419 M377 424 L364 434','#423d42',.66)
  })
  line(r?'M275 289 Q270 301 271 388 L264 440 M326 335 L310 443':'M374 276 Q382 307 380 347 L381 440 M326 334 L339 437')
 })
}
layer('05 Waist','hips',()=>{
 flat('M284 256 L367 252 L376 301 L368 320 L328 337 L285 316 L275 301Z','#6b656b')
 path('M288 260 H365 V278 H287Z','#3d3330')
 path('M321 261 H340 V279 H321Z','#302621','#d7bc9b',2)
 line('M306 265 v15 M356 263 v15','#514c51',4)
 line('M326 280 v52 l16 11 M336 280 v32 l-10 7 M346 319 l-19 9','#373239',.85)
})
layer('06 Neck','neck',()=>{
 path('M310 72 L311 105 L306 125 L329 155 L346 120 L342 102 L343 70Z',skin)
 flat('M310 84 L311 101 L326 112 Q331 113 343 93 L343 78Z','#a56144')
 line('M313 117 l6 11 M339 111 l-4 14 M334 130 l4 -3','#985539',.7)
})
// Overlap the upper sleeve and the forearm at the anatomical elbow.
for(let k of sides){
 const r=k==='R'
 layer('07 Upper arm '+k,'shoulder'+k,()=>{
  let d=r?'M249 185 L277 193 L269 234 Q265 245 256 244 Q244 243 246 230 L251 218Z':'M375 196 L399 187 L400 215 L406 234 Q404 246 394 245 Q382 245 382 232Z'
  path(d,skin)
  if(p['elbow'+k]>22){
   ellipse(258,233,12.3,12.3,ink)
   ellipse(258,233,11.5,11.5,skin)
   flat('M248 221 L267 225 L266 234 L248 233Z',skin)
  }
  flat(r?'M251 204 L274 212 L272 223 L250 214Z':'M378 211 L399 201 L400 212 L381 223Z',shade)
 })
 layer('08 Sleeve '+k,'shoulder'+k,()=>{
  const d=r?'M280 125 Q257 120 251 151 L237 203 Q255 211 274 217 Q285 199 288 166 L285 137Z':'M368 128 Q389 116 395 145 L412 202 Q397 212 377 217 Q367 196 365 158Z'
  path(d,shirt)
  line(r?'M259 134 Q265 155 267 179 M249 175 l-4 13':'M389 136 L383 170 M399 166 l-4 27','#9e8887',.64)
  flat(r?'M251 148 L275 198 L263 179 L256 188Z':'M394 141 L382 196 L390 177 L394 190Z','#99858799')
  line(r?'M239 200 Q249 206 273 213':'M381 213 Q395 210 410 199','#af9892',.65)
 })
}
layer('09 Shirt','spine',()=>{
 path('M308 104 L285 119 L272 128 L279 214 Q269 241 276 253 L271 263 L275 279 Q282 285 303 265 L339 265 L362 300 L380 285 L377 265 L380 253 L373 220 L378 129 L345 105 L332 146 L326 146Z',shirt)
 flat('M278 191 L285 211 L282 222 L297 197 L284 224 L290 211 L304 222 L295 212 L285 230 L277 244 L279 255 L303 249 L280 246 L293 244 L308 239 L286 239 L295 219Z M373 191 L368 229 L357 223 L371 241 L373 228 L377 245Z M340 255 Q367 243 376 263 L370 270Z M287 132 L299 163 L292 135Z','#baa6a5')
 path('M344 173 L369 174 L369 202 L357 208 L344 202Z','#efdad7','#8b7676',.6)
 path('M348 163 L367 163 L367 172 L348 172Z','#fff5ec','#79514b',.55)
 flat('M348 163 H367 V168 H348Z','#bd3223')
 line('M345 177 h22 M284 173 Q292 196 312 215 M373 223 l-11 -10 M346 255 l18 10 M345 262 L352 266 M346 280 l9 10 M300 132 l10 26 M349 128 l-2 13','#8f7b7d',.66)
 // Fill the tie footprint on the chest for secondary motion
 flat('M318 159 L337 159 L344 262 L315 262Z',grad(159,260,'#f1dcda','#f0dddb'))
 line('M303 212 Q319 228 337 236 M311 251 L339 248','#ae9191',.75)
})
layer('10 Straps','spine',()=>{
 for(let r of [true,false])local(326,0,0,()=>{
   path('M-53 121 Q-44 115 -31 116 Q-36 130 -40 172 L-42 191 H-51 Q-53 142 -53 121Z','#67624c')
   path('M-50 170 L-42 170 L-48 225 L-54 245Z','#393329')
   path('M-51 166 L-42 166 L-43 181 L-52 180Z','#40392e')
   line('M-50 176 l6 1 M-45 122 L-48 163','#898169',.77)
 },r?1:-1,1)
})
layer('11 Collar','spine',()=>{
 path('M304 126 L311 120 L328 148 L345 119 L350 126 L335 150 L321 150Z','#736b73')
 path('M309 103 L316 125 L328 147 L317 138 L311 123 L295 139 L299 118Z','#f6e4df')
 path('M344 103 L340 124 L329 146 L342 137 L346 123 L359 138 L354 118Z','#f6e4df')
})
layer('12 Tie','tie',()=>{
 path('M319 149 L336 149 L333 161 L340 258 L329 271 L319 258 L323 161Z','#6e6870')
 flat('M324 161 L333 161 L329 195 L329 171Z','#4b454c')
 line('M323 161 L333 161')
})
for(let k of sides){
 const r=k==='R'
 layer('13 Forearm '+k,'elbow'+k,()=>{
  local(r?258:392,233,0,()=>{
   path('M-11 -3 Q-17 9 -16 36 L-16 83 Q-10 92 0 85 Q3 57 9 37 Q14 23 11 -1 Q6 -14 -3 -12 Q-9 -12 -11 -3',grad(0,83,'#e6a06d','#e6a16f'),null)
   line('M-11 -3 Q-17 9 -16 36 L-16 83 M0 85 Q3 57 9 37 Q14 23 11 -1')
   if(p['elbow'+k]>35)line('M12 3 Q14 -12 0 -12',ink,.88)
   flat('M-11 -2 Q-17 13 -13 60 Q-13 30 -10 22Z','#c5774b')
   line('M-1 -2 l2 6 2 -5','#b76d48',.52)
  },r?1:-1,1)
 })
 layer('14 Fingers '+k,'wrist'+k,()=>{
  local(r?250:400,317,0,()=>{
   path('M-8 -2 Q-9 3 -8 12 L-8 31 L-1 47 L12 57 Q16 59 15 55 Q20 56 15 51 L9 44 Q5 37 8 29 L10 25 L12 38 Q14 45 17 41 L16 23 Q16 15 9 7 L7 -2',skin,null)
   line('M-8 -2 Q-9 3 -8 12 L-8 31 L-1 47 L12 57 Q16 59 15 55 Q20 56 15 51 L9 44 Q5 37 8 29 L10 25 L12 38 Q14 45 17 41 L16 23 Q16 15 9 7 L7 -2')
   flat('M-7 27 L1 45 L14 56 L9 55 L-2 46Z','#c78052')
   line('M-3 29 L2 44 L14 54 M10 25 l-3 -5 M13 37 l3 -1 M6 32 L5 42 L12 51','#875033',.58)
  },r?1:-1,1)
 },'rest')
 layer('15 Open palm '+k,'wrist'+k,()=>{
  local(r?250:400,317,0,()=>{
   path('M-8 -4 L-11 6 Q-13 14 -23 23 Q-25 29 -19 28 L-12 22 L-9 20 L-13 44 Q-12 50 -9 47 L-4 28 L-4 51 Q-3 56 1 52 L3 28 L6 49 Q9 53 11 48 L9 26 L15 41 Q18 45 20 40 L14 19 Q12 10 8 4 L7 -4',skin,null)
   line('M-8 -4 L-11 6 Q-13 14 -23 23 Q-25 29 -19 28 L-12 22 L-9 20 L-13 44 Q-12 50 -9 47 L-4 28 L-4 51 Q-3 56 1 52 L3 28 L6 49 Q9 53 11 48 L9 26 L15 41 Q18 45 20 40 L14 19 Q12 10 8 4 L7 -4')
   flat('M-10 18 Q-12 15 -21 26 L-9 19 L-3 11 L-6 5Z M8 11 L12 20 L16 40 L20 40 L14 19Z','#c6784b')
   line('M-10 18 Q-3 16 -3 7 M9 19 Q3 25 -6 20 M4 15 l5 1 M-10 33 l3 1 M-3 38 h4 M6 36 h3 M14 31 l3 -1','#aa5e3d',.65)
  },r?1:-1,1)
 },'open')
}

// High detail portrait uses the full-scale bust from the approved atlas.
function face(fn){return ()=>local(326,91,0,()=>local(-173,-834,0,fn),.382)}
const jaw='M110 698 Q116 664 179 673 Q243 669 238 736 L222 813 Q221 831 192 853 Q187 858 179 857 L167 857 Q162 857 142 839 L132 830 Q126 826 121 799 L111 759Z'
layer('16 Face','head',face(()=>{
 path(jaw,grad(687,856,'#dc925e','#e7a06e'),ink,2.35)
 flat('M117 726 L126 748 L142 730 Q160 713 177 713 L206 708 L226 748 L232 735 L207 680 L130 695Z','#be754c')
 flat('M121 799 Q129 828 145 836 L164 854 L154 849 L131 828Z','#c67e52')
 line('M166 769 Q171 777 168 794 M166 805 Q168 801 171 805 M178 805 Q181 801 183 805','#663720',1.35)
 line('M178 789 L181 794 M177 792 L178 794','#c8804e',1.15)
}))
layer('17 Ears','head',face(()=>{
 texture('M117 778 Q102 766 98 782 L96 798 Q97 803 111 818 Q119 825 125 817 L121 800Z',ink,1.8)
 texture('M229 776 Q244 759 248 782 L249 795 L237 814 Q232 822 224 815 L225 798Z',ink,1.8)
}))
for(let i of [-1,1]){
 let k=i<0?'R':'L',x=i<0?143:203
 function eye(fn){return face(()=>local(x,770-i,0,fn,-i,1))}
 const socket='M-15 0 Q-4 -10 14 0 Q2 8 -15 0Z'
 layer('18 Sclera '+k,'head',eye(()=>{
  if(p.blink>.92)return
  local(0,p.blink*2,0,()=>flat(socket,'#f7e6da'),1,p.open*(1-p.blink))
 }))
 layer('19 Pupil '+k,'head',eye(()=>{
  if(p.blink>.92)return
  const h=p.open*(1-p.blink)
  local(0,p.blink*2,0,()=>within(socket,()=>{
   const u=-i*p.look*6
   local(u,(p.lookY*2-1)/h,0,()=>{
    ellipse(0,0,6,6.8,'#563a2a')
    ellipse(0,-.7,3.9,5,'#221e21')
    ellipse(-2.2,-2.2,1,1.1,'#fff3dc')
   },1,1/h)
  }),1,h)
 }))
 layer('20 Eyelids '+k,'head',eye(()=>{
  if(p.blink>.92){line('M-15 1 Q-3 7 14 1',ink,2);return}
  const h=p.open*(1-p.blink)
  local(0,p.blink*2,0,()=>{
   flat('M-17 .3 Q-5 -10 13 -4 L16 1 Q3 -6 -17 .3',ink)
   line('M-14 1 Q-5 7 11 2','#77412d',1)
   line('M-12 -6 l4 -2 M7 -8 l4 2','#995835',.95)
  },1,h)
 }))
 layer('21 Brow '+k,'head',eye(()=>{
  local(0,-18-p['brow'+k]*6,p['tilt'+k]*.22,()=>{
   flat('M-22 4 Q-16 -5 -11 -5 L18 -3 L20 2 Q0 3 -11 0 Q-16 -1 -22 4',ink)
   if(i===1)flat('M-9 -5 L-6 -5 L-8 0 L-10 0Z',skin)
   if(p.tiltR>.35)line('M22 -4 q2 5 0 8','#a46140',1.4)
  })
 }))
}
layer('22 Mouth','head',face(()=>{
 local(175,827,-.05*p.smile,()=>{
  const w=1+.19*p.smile-.48*p.round
  local(0,0,0,()=>{
   const h=p.talk*15,m=p.smile
   const y=-5*m
   const d='M-18 0 Q-5 '+(-3+h*-.23+4*m)+' 18 '+y+' Q1 '+(2*h+4*m-2)+' -18 0Z'
   if(h>1.8){
    path(d,'#60282b','#45282b',1.48)
    within(d,()=>{
     ellipse(0,h*.94,13,h*.4,'#cd7064')
     if(!p.round)flat('M-20 -9 H19 V0 Q-3 3 -20 0Z','#f9e8d6')
    })
   }else{
    line('M-19 0 Q-7 '+(-3+7*m)+' 9 '+(-1-1*m)+' Q20 '+(-1-4*m)+' 18 '+(-2-6*m),'#512f28',1.65)
   }
   line('M-6 '+(6+h*.83)+' q6 .5 12 0','#995637',1.35)
  },w,1)
 })
}))
layer('23 Glasses','head',face(()=>{
 const d='M118 765 Q117 761 125 760 Q141 758 159 759 Q166 759 165 765 L164 780 Q163 787 158 787 L128 788 Q123 788 122 782Z M181 764 Q180 759 186 758 Q200 756 220 758 Q227 758 226 764 L224 780 Q223 786 219 786 L190 786 Q184 786 184 781Z'
 path(d,'#fbeada0b','#2f2121',2.3)
 line('M116 765 L110 768 M165 767 Q173 763 182 766 M227 764 L232 765',ink,3.4)
 line('M110 768 l6 -2 M228 763 l4 2','#99633e',1.25)
 line('M128 764 l4 -3 M191 763 l4 -3','#ffeccb60',1.3)
}))
layer('24 Hair','head',face(()=>{
 const d='M121 799 L113 779 Q101 767 97 783 L96 775 Q92 783 87 782 Q94 779 87 769 L85 761 Q80 768 84 774 Q78 772 80 762 Q77 766 78 771 Q74 764 79 754 Q68 757 66 750 Q74 756 81 745 Q76 740 78 728 Q72 734 75 745 Q69 740 74 722 Q65 726 63 736 Q61 718 84 708 Q72 707 71 691 Q75 703 91 693 Q100 668 121 672 Q106 662 94 673 Q106 656 128 668 Q125 654 134 650 Q128 656 132 666 Q138 658 149 658 Q166 638 184 656 Q194 657 201 665 Q204 650 192 646 Q211 647 210 668 Q215 663 222 668 Q217 665 211 670 Q219 666 228 673 Q244 681 243 666 Q249 676 240 685 Q257 687 261 699 Q255 694 252 695 Q268 701 261 713 Q262 701 247 697 Q258 705 256 717 Q263 720 266 727 L262 725 Q269 735 262 744 Q264 738 257 731 Q260 743 254 750 Q258 760 264 755 Q261 763 252 760 Q255 770 247 775 Q251 769 249 765 Q248 773 245 775 Q242 764 232 778 L225 799 L228 771 Q229 754 222 741 L212 727 Q209 740 197 747 Q201 742 202 733 L151 733 L139 733 Q129 747 123 750 L129 740 Q109 744 121 799Z'
 texture(d,null)
}))
layer('25 Curl','fringe',face(()=>{
 // Cover only the forehead side of the split; the hair mass stays on the skull.
 const d='M139 729 Q144 703 157 695 L187 685 L208 700 L209 721 Q207 734 198 746 L203 731 Q181 749 177 733 Q189 744 194 725 Q199 699 171 712 L165 713 Q151 708 148 725 Q148 739 159 736 Q151 747 139 733Z'
 texture(d,null)
}))

const rest={shift:0,lean:0,neck:0,head:0,shoulderR:0,shoulderL:0,elbowR:0,elbowL:0,wristR:0,wristL:0,tie:0,fringe:0,palmR:false,palmL:false,blink:0,look:0,lookY:0,browR:0,browL:0,tiltR:0,tiltL:0,smile:0,open:1,talk:0,round:0,lift:0,heel:0}
const loop=8
function pose(t){
 t=(t%loop+loop)%loop
 const s=(a,b)=>ease((t-a)/(b-a)),pulse=(a,b,d,e)=>s(a,b)-s(d,e)
 const keys=(...points)=>points.slice(1).reduce((v,[time,val],i)=>v+(val-points[i][1])*s(points[i][0],time),points[0][1])
 const breath=Math.sin(t*Math.PI/2)
 const wave=pulse(.84,1.58,3.07,3.86)
 const sway=Math.sin((t-1.54)*Math.PI*3.15)*pulse(1.41,1.76,2.92,3.3)
 const shock=pulse(5.06,5.23,5.68,6.41), doubt=pulse(3.38,4.08,4.97,5.18),smile=pulse(6.08,6.48,7.18,7.81)
 const nod=pulse(6.31,6.56,6.71,7.13)
 const words=[[1.58,.51],[1.86,.65],[2.32,.42],[2.53,.5],[2.75,.58],[4.18,.25],[4.42,.46],[4.74,.18],[6.52,.46],[6.91,.32]]
 return {...rest,
 shift:wave*6-doubt*6+shock*3+breath,
 lift:-1.3*breath-3*shock+2*nod,lean:wave*2.3+doubt*2-3.8*shock-1.8*smile+.4*breath,
 neck:-wave*3+2.1*doubt+nod*3,head:keys([0,0],[.7,3],[1.4,-5],[2.1,1],[2.75,-4],[3.48,0],[4.2,8],[4.96,6],[5.23,-6],[5.78,-3],[6.35,-1],[6.62,6],[7.1,-4],[7.94,0]),
 tie:-wave*4+2*sway-5*doubt+6*pulse(5.15,5.4,5.56,5.98)-3*nod,fringe:1.4*breath+2*shock,
 shoulderR:keys([0,0],[.76,-1],[1.02,10],[1.55,39],[2.8,36],[3.16,38],[3.68,5],[3.94,1],[4.94,1],[5.21,17],[5.84,8],[6.4,1],[8,0])+1.7*sway,
 elbowR:keys([0,0],[.76,0],[1.16,66],[1.58,124],[2.94,124],[3.14,120],[3.49,63],[3.89,0],[5,0],[5.25,18],[5.79,12],[6.4,0])+sway*7,
 wristR:wave*8+13*sway-9*pulse(.94,1.28,1.3,1.56),palmR:t>1.24&&t<3.42||t>5.15&&t<5.91,
 shoulderL:-3*wave-3*doubt-12*shock-1.5*smile-.55*breath,
 elbowL:-2*wave-11*shock-1.5*doubt,wristL:-6*shock,
 blink:Math.max(...[.53,3.39,6.17,7.47].map(a=>pulse(a-.084,a,a+.045,a+.145)),smile*.98),
 look:keys([0,0],[.25,0],[.39,-.95],[.86,-.95],[1.1,0],[3.4,0],[3.57,.94],[5.03,.94],[5.12,-.38],[5.95,-.4],[6.31,0],[8,0]),
 lookY:-.4*doubt-.65*shock+nod,
 browR:.75*wave+shock*1.25-1*doubt+.49*smile,browL:.39*wave+shock*1.25+1.3*doubt+.45*smile,
 tiltR:.55*doubt-.41*shock-.2*wave,tiltL:-.8*doubt-.6*shock,open:1-.3*doubt+shock*.94,
 smile:.85*wave-.55*doubt-.45*shock+smile*1.35,
 talk:Math.max(.79*shock,...words.map(([a,v])=>v*pulse(a-.12,a,a+.036,a+.14))),round:Math.max(shock,pulse(4.32,4.4,4.48,4.58)),heel:3*wave
 }
}
function solve(v){
 // Lock both feet to the ground. Each knee follows the shifted hip half way.
 const m={}
 for(let b of bones){
  const {name:n,x,y,parent}=b
  let a=v[n]||0,dx=0,dy=0
  if(n==='hips')dx=v.shift
  if(n==='spine'){a=v.lean;dy=v.lift}
  if(n==='footR')a=v.heel
  if(n.startsWith('thigh'))a=v.shift*.2
  if(n.startsWith('shin'))a=v.shift*.013
  let u=Math.cos(a*rad),q=Math.sin(a*rad)
  const [A,B,C,D,E,F]=m[parent]||[1,0,0,1,0,0]
  const ex=x+dx-u*x+q*y,ey=y+dy-q*x-u*y
  m[n]=[A*u+C*q,B*u+D*q,C*u-A*q,D*u-B*q,A*ex+C*ey+E,B*ex+D*ey+F]
 }
 return m
}
function drawPart(ctx,piece,v){
 c=ctx;p=v;c.save();c.lineCap='round';c.lineJoin='round';piece.draw();c.restore()
}
function paint(ctx,v,show=false){
 const m=solve(v)
 for(let a of pieces){
  if(a.variant&&((a.variant==='open')!==!!v['palm'+a.bone.slice(-1)]))continue
  ctx.save();ctx.transform(...m[a.bone]);drawPart(ctx,a,v);ctx.restore()
 }
 if(show){
 c=ctx;c.save();const pts={}
 for(let b of bones){
  const [a,r,d,e,x,y]=m[b.name]
  const pt=[a*b.x+d*b.y+x,r*b.x+e*b.y+y]
  pts[b.name]=pt
  const pr=pts[b.parent]||pts['shin'+b.name.slice(-1)]
  if(pr){const l='M'+pr.join(' ')+' L'+pt.join(' ');line(l,'#101635ad',3.1);line(l,'#20eacf',1.25)}
 }
 for(let [x,y] of Object.values(pts)){ellipse(x,y,4.2,4.2,'#172836');ellipse(x,y,2.9,2.9,'#fffff2');ellipse(x,y,1.7,1.7,'#00b393')}
 c.restore()
 }
}
return {bones,pieces,rest,drawPart,pose,paint,solve,loop}
}
