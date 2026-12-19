// Original background in the 1280 × 720 layout grid. Static paint is cached once.
export function courtyard(c,Path){
 let seed=127
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const oval=(x,y,w,h,col,a=0)=>{c.beginPath();c.ellipse(x,y,w,h,a,0,6.284);c.fillStyle=col;c.fill()}
 const path=(d,col,ink,w=1)=>{let p=new Path(d);if(col){c.fillStyle=col;c.fill(p)}if(ink){c.strokeStyle=ink;c.lineWidth=w;c.stroke(p)}}
 const line=(x,y,u,v,col,w=1)=>path('M'+x+' '+y+'L'+u+' '+v,null,col,w)
 const label=(s,x,y,size,col,font='Arial')=>{c.fillStyle=col;c.textAlign='center';c.font='bold '+size+'px '+font;c.fillText(s,x,y)}
 const grad=(y,end,...cols)=>{let g=c.createLinearGradient(0,y,0,end);cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g}
 const wood='#764632',ink='#413739',cream='#fff3ce', jade='#245450'
 c.lineJoin=c.lineCap='round'
 rect(0,0,1280,720,grad(0,300,'#89cbd5','#cbe7da','#ffe9b3'))
 for(let [x,y] of [[260,135],[695,127],[865,47],[447,177]]){
  for(let i=0;i<20;i++){
   let u=rnd()*163
   oval(x+u,y-rnd()*18,9+rnd()*35,4+rnd()*30*Math.sin(u/53),'#fffbe4bb')
  }rect(x-20,y,190,4,'#fffce8')
 }
 function foliage(x,y,r,colors){
  for(let j=0;j<4;j++)for(let i=0;i<33;i++){
   let a=rnd()*6.28,l=Math.sqrt(rnd())*r*(1-j*.11),u=x+l*Math.cos(a)-j*r*.084,v=y+l*Math.sin(a)*.71-j*r*.125
   oval(u,v,r*(.06+rnd()*.22),r*(.038+rnd()*.115),colors[j],rnd()-.45)
   for(let k=0;k<5;k++)oval(u+(rnd()-.5)*r*.56,v+(rnd()-.5)*r*.38,r*.064,r*.022,colors[j],rnd()*2-1)
  }
 }
 const far=['#8aa994','#aebe89','#ccd88c','#dae292'],near=['#264944','#386550','#6b8b49','#a2af55']
 for(let i=0;i<15;i++)foliage(i*65,217+rnd()*43,53+rnd()*39,far)
 // School across the courtyard
 rect(138,228,844,169,grad(225,397,'#bdac87','#ffe7ae','#fbe8b9'))
 path('M110 237L227 173H853L969 237Z','#bc6451')
 path('M110 237L227 173H853L824 181H228Z','#ed9966')
 for(let i=0;i<8;i++)line(212-i*12,184+i*7,868+i*12,184+i*7,'#8b474239',2)
 for(let i=238;i<851;i+=12)line(i,180,i+(i-551)*.21,236,'#fcc28a80',1.6)
 rect(141,234,836,8,'#8b5142')
 rect(141,243,836,4,'#fff2bd')
 rect(146,247,836,12,'#66413752')
 for(let i=170;i<960;i+=123){
  rect(i,261,94,48,'#f8e5b7');rect(i+1,263,91,43,'#637a71')
  for(let j=0;j<4;j++){
   const u=i+4+22*j
   rect(u,265,19,37,grad(265,302,'#658b86','#b2cbc0'))
   rect(u,274,20,3,'#586c5c')
   line(u+4,298,u+16,278,'#ecffdf55',4)
  }
  rect(i,305,94,4,'#fff4c9');rect(i+2,333,94,49,'#809988')
  rect(i-18,250,9,139,'#fff3c5');rect(i-9,250,5,139,'#ceae85')
 }
 rect(155,313,833,5,'#8b6952');rect(155,318,833,7,'#fff5cd')
 rect(155,325,833,8,'#70584f77')
 for(let i=0;i<14;i++)foliage(i*76,375,35+rnd()*13,['#688669','#849e55','#b1be54','#d2cf65'])
 rect(0,391,965,19,'#b6a582');rect(0,389,965,4,cream)
 line(707,131,707,396,'#91785c',3);oval(707,130,3,3,'#fbcb6c')
 path('M708 136 C733 128 744 146 771 134L770 167 Q758 177 738 169 Q724 164 708 169Z','#fffdf0')
 path('M708 136 C733 128 744 146 771 134L771 150 C748 162 730 144 708 153Z','#db4e3b')
 path('M0 0 Q489 191 917 31 M0 9 Q520 207 981 14',null,'#49393491',1.4)
 // Sunlit pavement, one vanishing point
 rect(0,403,1280,317,grad(403,720,'#f6d99d','#f4d9ac','#c59776'))
 for(let i=-15;i<=15;i++){
  const x=550+148*i
  line(550+(x-550)*.25,403,x,721,'#86665152',1.4)
  line(551+(x-550)*.25,403,x+3,721,'#fff1bc74',1)
 }
 for(let y of [408,418,431,447,469,501,547,619,718]){
  rect(0,y,1280,1.2,'#8e6e5b66');rect(0,y+1.4,1280,1.5,'#ffeeae7a')
 }
 for(let i=0;i<300;i++){let x=rnd()*1280,y=404+rnd()*316;oval(x,y,1+rnd()*5,.4+rnd()*.7,rnd()<.6?'#ac80653b':'#fff2ce68')}
 path('M0 470L513 419 661 419 0 584Z M1280 446L880 458 568 557 835 526 391 720H1280Z','#67576c47')
 path('M0 618L187 605 304 586 91 663 0 681Z M637 720L1097 570 1280 572 1280 720Z','#53546b37')
 for(let i=0;i<150;i++){
  let x=rnd()*470,y=516+rnd()*205-x*.17
  oval(x,y,4+rnd()*38,1+rnd()*6,'#78616a22',-.17)
 }
 // Left arcade
 path('M-6 74L352 244V415L0 526Z','#99785a')
 path('M0 141L347 262V403L0 481Z','#f1cb90')
 path('M0 235L330 290V365L0 395Z','#426464')
 for(let i=0;i<14;i++){let a=1-.061*i,x=334*(1-a*a)
  rect(x,234+x*.17,3+a*5,162-x*.26,'#ac926a')
  path('M'+x+' '+(243+x*.17)+'l'+a*19+' 4 -2 '+(114*a)+' -17 4Z','#a0cab039')
 }
 line(0,281,334,313,'#c3ad86',5)
 path('M0 420L350 376V410L0 510Z','#467967')
 path('M0 393L350 363V371L0 409Z','#fff0b5')
 path('M0 62L376 243V263L0 157Z','#754e3a')
 path('M0 82L376 247V253L0 98Z','#ec945a')
 for(let [x,w] of [[308,13],[232,23],[87,35]]){
  const y=156+x*.29,b=506-x*.26
  rect(x,y,w,b-y,'#d8ac78');rect(x,y,w*.71,b-y,'#ffe5a2')
  rect(x,y,w,w*1.3,'#8860476e');rect(x-3,b-w*2,w+7,w*2,'#366356')
  rect(x-3,b-w*2,w+7,6,'#83a26b')
 }
 // Tree and low planter
 path('M124 488 Q183 392 141 208L0 76V46L154 159 125 0 190 0 204 156 Q248 131 329 37L355 24 Q301 153 214 194 Q192 374 227 487Z','#584334')
 path('M125 484 Q189 413 150 203L0 75 166 190 Q195 350 163 439L191 410 161 481Z','#ae7449')
 path('M190 231L204 201 Q186 380 213 447L192 409 174 439Z','#352f30')
 for(let [x,y,r] of [[75,125,161],[239,96,125],[312,33,95],[401,8,77],[23,215,86],[229,165,65],[15,67,145],[181,5,140]])foliage(x,y,r,near)
 for(let i=0;i<8;i++)foliage(25+i*41,463-i*4,42,near)
 path('M0 492L316 445 348 459 0 541Z','#e4b077')
 path('M0 531L348 453V484L0 587Z','#96644b')
 line(0,540,345,459,'#693d36',3)
 // Stall wall and dark service window
 oval(1149,557,294,36,'#51313362')
 path('M871 54H1300V613L871 512Z',grad(269,588,'#28504a','#348376','#25544f'),ink,3)
 path('M881 88H1290V184L881 217Z','#133835')
 path('M897 189L1291 158V389L897 368Z',grad(167,382,'#3b2829','#714234','#8e6040'),ink,3)
 for(let i=0;i<18;i++)line(901+i*24,191-i,901+i*24,368+i,'#361f2455',2)
 line(892,287,1280,279,'#42292c',14);line(892,283,1280,275,'#bb794b',5)
 for(let i=0;i<7;i++){
  let x=1087+i*25,y=273-i*.55
  rect(x,y-29,19,30,['#c68139','#8b392c','#4e7e69'][i%3])
  rect(x+4,y-40,11,15,'#ccb791');rect(x+3,y-41,13,5,'#edba68')
  rect(x,y-24,19,16,'#fff2bc');oval(x+9,y-16,5,6,'#a95b39')
 }
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){
  let x=913+32*j,y=175+i*33
  c.save();c.translate(x,y);c.rotate(j*.08-.09)
  rect(2,5,29,42,'#37242760');rect(0,0,29,42,['#d45431','#ebb539','#468f84'][j])
  rect(0,3,29,2,'#fff0b2');oval(14,20,11,8,'#fff5c7',-.25);oval(14,26,7,4,'#ae5433')
  rect(2,37,25,2,'#50282784');c.restore()
 }
 // Warm pendant light
 line(1045,140,1045,221,ink,3);oval(1045,225,11,12,'#ffeba3')
 path('M1017 224L1039 207H1051L1073 224Z','#3e6156',ink,2)
 let glow=c.createRadialGradient(1045,225,8,1045,225,85)
 glow.addColorStop(0,'#ffdb7566');glow.addColorStop(1,'#ffce6800');rect(960,140,170,170,glow)
 for(let j=0;j<3;j++){
  let x=914+j*54,y=368+j*3,h=54+j*5
  c.save();c.translate(x,y)
  path('M0 -4V-49Q0 -57 6 -57H39Q45 -57 45 -48V-5Q45 0 40 0H5Z','#b8e4ce74','#f4d9a0',1.4)
  for(let k=0;k<27;k++)oval(7+rnd()*31,-6-rnd()*38,5,3,[cream,'#f3b449','#df8148'][j],rnd()*3)
  rect(4,-60,37,6,'#ee6941');rect(5,-49,4,33,'#fffadc98');rect(0,-24,45,13,cream)
  label(['SUSU','KUE','KERIPIK'][j],23,-15,8,wood)
  c.restore()
 }
 for(let j=0;j<7;j++)path('M1086 '+(355-j*6)+'q29 3 65 0l-10 17h-44Z','#ffebc4','#9c6646',1.4)
 for(let i=0;i<4;i++){let x=1170+i*30
  rect(x,316,24,67,['#ab412f','#d3a139','#673531','#8c9838'][i])
  rect(x+6,300,12,17,'#ffedae');rect(x+5,300,14,5,'#db6331');rect(x,340,24,21,cream);rect(x+4,322,3,30,'#ffffdb71')
 }
 for(let i=0;i<20;i++){let x=882+i*25
  line(x,382+i*1.5,x,513+i*6.12,'#153d38',2);line(x+3,392+i*1.5,x+3,510+i*6.12,'#63b19b65',2)
 }
 path('M855 372L1300 389V424L855 392Z','#653d2f',ink,2)
 path('M855 372L897 365 1290 383 1300 396Z','#ebaa60',wood,2)
 line(860,376,1284,399,'#ffcf87',3)
 path('M872 395L1280 425V462L875 410Z','#122d305c')
 rect(871,140,26,230,wood);rect(870,140,9,230,'#c78a4e')
 // Hand-painted shop sign
 c.save();c.translate(1077,124);c.rotate(-.084)
 rect(-159,-40,318,86,ink);rect(-155,-39,310,79,'#9c462c');rect(-150,-34,300,69,'#f6c576')
 rect(-147,-31,294,63,'#793529');label('KANTIN',0,17,47,'#ffedb2','Georgia')
 for(let x of [-117,117]){oval(x,0,6,6,'#ffca6b');rect(x-15,-1,30,2,'#ffca6b')}
 c.restore()
 // Scalloped awning
 for(let i=0;i<10;i++){
  let x=813+i*54,y=94-i*5
  path('M'+x+' '+y+'l87 -178h48l-81 173v15q-26 32 -54 4Z',i%2?'#ffdf9d':'#d45138','#8c4634',1.5)
  path('M'+x+' '+y+'l54 -5v15q-26 32 -54 4Z','#722c2945')
  line(x,y,x+54,y-5,'#ffefa264',3)
 }
 // Chalkboard and bench
 c.save();c.translate(1153,483);c.transform(1,.14,0,1,0,0)
 rect(-102,-51,211,105,'#162e2b85');rect(-108,-57,211,105,'#c48147')
 rect(-102,-51,199,93,'#24413c')
 label('Es Teh    3k',-3,-13,25,cream,'Georgia');label('Bakso    8k',-2,22,24,'#f9d488','Georgia')
 c.restore()
 oval(937,595,159,20,'#4931314a',.13)
 for(let [x,y] of [[817,498],[978,522],[1023,510]]){
  rect(x,y,17,83,'#5d382e');rect(x,y,7,83,'#b17346')
 }
 path('M800 495L849 475 1059 500 1002 525Z','#e9ab68',wood,2)
 path('M800 495L1002 525 1059 500V519L1002 546 800 513Z','#875039',ink,2)
 line(817,488,1022,516,wood,2);line(829,482,1040,509,wood,2)
 // Broad tropical foliage in earthen pots
 function plant(x,y,z){
  c.save();c.translate(x,y);c.scale(z,z)
  oval(6,0,54,10,'#56363662')
  path('M-43 -62L-31 -3Q0 7 31 -3L43 -62Z','#b45436','#663c30',2)
  path('M-34 -50L-23 -6 -6 -5 -10 -51Z','#eb874b')
  rect(-47,-67,94,16,'#f09e5e');rect(-44,-53,87,6,'#70312a')
  oval(0,-66,46,7,wood)
  for(let i=0;i<13;i++){
   c.save();c.translate(0,-64);c.rotate((i-6)*.22);let s=.6+.55*rnd();c.scale(s,s)
   path('M0 0Q-37 -58 -7 -113Q32 -83 0 0Z',['#264835','#4b763b','#709941','#91aa3e'][i%4],'#284f38',1.4)
   path('M0 0Q4 -64 -7 -108',null,'#e9db815e',2)
   c.restore()
  }c.restore()
 }
 plant(853,485,.66);plant(1248,676,1.39);plant(1148,650,.85);plant(43,650,1.47)
 let haze=c.createRadialGradient(469,184,9,469,184,440)
 haze.addColorStop(0,'#fff3b84d');haze.addColorStop(1,'#ffdb9300')
 rect(0,0,1000,710,haze)
}
export function breeze(c,t){
 for(let i=0;i<34;i++){
  let x=(i*281+18*t)%1340-30,y=(i*113+20*t)%530+14*Math.sin(i+2*t)
  c.fillStyle='rgba(255,251,194,'+(.28+.25*Math.cos(i+t*3))+')'
  c.beginPath();c.arc(x,y,.6+i%3*.6,0,6.29);c.fill()
 }
 for(let i=0;i<4;i++){
  c.save();c.translate(81+i*62+23*t+45*Math.sin(t*1.9+i),-255+i*121+t*70)
  c.rotate(t*3+i*4);c.scale(1,.3+.68*Math.sin(i+t*5))
  c.fillStyle=i%2?'#ae8a39':'#bdb849';c.beginPath();c.ellipse(0,0,7,3,0,0,6.29);c.fill()
  c.restore()
 }
}
