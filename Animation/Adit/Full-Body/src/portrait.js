// The skull is attached to a fixed point behind the jaw. Everything in this file
// uses the native 173,834 portrait pivot and the V1 drawing scale.
const ink='#251d20', S=.382, maxAngle=35*Math.PI/180
function brush(c,Path){
 c.lineJoin=c.lineCap='round'
 const shape=(d,color,stroke,w=1)=>{
  let a=new Path(d)
  if(color){c.fillStyle=color;c.fill(a)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(a)}
 }
 return {shape,line:(d,w=.85,col=ink)=>shape(d,null,col,w),
  clip:(d,fn)=>{c.save();c.clip(new Path(d));fn();c.restore()}}
}
function swivel(u){
 const a=maxAngle*u, sn=Math.sin(a),cs=Math.cos(a)
 return {s:sn/Math.sin(maxAngle),b:(1-cs)/(1-Math.cos(maxAngle)),
  x:(x,depth)=>173+(x-173)*cs+depth*sn}
}
// Hair roots share the yaw and horizontal projection of the forehead.
// The rear locks turn closer to the skull axis than the front locks.
export function hairFrame(yaw){
 const {x,s,b}=swivel(yaw)
 const width=Math.cos(yaw*maxAngle)
 return {front:x(173,62),width,rear:x(173,11),rearTilt:-.088*s,
  temple:x(111,10),b,s}
}
export function neck(c,Path,pose){
 const {s,b}=swivel(pose.yaw),{shape,line,clip}=brush(c,Path)
 // Leave both points inside the collar. Only the tendons, upper outline
 // and the occlusion from the mandible rotate above them.
 const top=310-1.1*s,far=343+.5*b
 const outline='M'+top+' 74 Q'+(top+1*s)+' 97 311 105 L306 125 L329 155 L346 120 L342 102 Q'+(343+1.5*s)+' 95 '+far+' 72Z'
 shape(outline,'#e6a06d')
 clip(outline,()=>{
  const chin=326+10.6*s
  const low=112-3.2*s+pose.nod
  const side=101-10.8*s
  const shade='M303 74 L303 '+(side-3)+' L311 '+side+' Q'+(chin-4)+' '+(low-.6)+' '+chin+' '+low+' Q'+(chin+3)+' '+low+' 348 '+(90+8*s)+' L350 69Z'
  shape(shade,'#a56144')
  c.save();c.globalAlpha=s*.83
  shape('M304 75 L304 83 Q318 '+(95+pose.nod)+' '+(chin-3)+' '+(low-3)+' Q'+(chin+2)+' '+(low+.3)+' 345 98 L350 70Z','#442922')
  c.restore()
  line('M'+(313+4*s)+' '+(117-3*s)+' l'+(6+1.5*s)+' '+(11+2*s)+' M'+(339+2*s)+' '+(111-1*s)+' l-'+(4-.5*s)+' '+(14+4*s)+' M334 130 l4 -3',.7,'#985539')
 })
 line(outline,.91)
}
export function portrait(c,Path,part,pose,draw,ear){
 const {shape,line,clip}=brush(c,Path),{x,s,b}=swivel(pose.yaw)
 const id=parseInt(part.name),near=part.name.endsWith('R')
 c.translate(326,91);c.scale(S,S);c.translate(-173,-834)
 const mix=(a,b,u=s)=>a+(b-a)*u
 function key(a,d,u=s){
  const re=/-?\d+(?:\.\d+)?/g,nums=d.match(re);let i=0
  return a.replace(re,n=>mix(+n,+nums[i++],u)+' ')
 }
 function original(ox,oy,X,Y,w=1,h=1,angle=0,func=draw){
  c.save();c.translate(X,Y);c.rotate(angle);c.scale(w,h);c.translate(-ox,-oy)
  c.translate(173,834);c.scale(1/S,1/S);c.translate(-326,-91);func();c.restore()
 }
 const earX=x(111,10),earY=796+2*s
 const eye0=x(143,59),eye1=x(203,59),bridge=x(173,67)
 const jawX=x(173,59)
 const hair=hairFrame(pose.yaw)
 if(id===16){
  // A rear tuft continues down the occiput. It always sits behind the ear.
  c.save();c.globalAlpha=Math.min(1,3*s)
  shape(key('M101 753 Q100 776 111 800 L120 754Z','M96 728 Q88 757 103 790 L139 727Z'),'#2b2423')
  shape(key('M102 752 Q100 771 111 777 L118 747Z','M99 729 Q90 767 107 790 L128 740Z'),'#262021')
  shape(key('M107 755 Q108 783 111 805 Q119 812 120 825 L122 820 Q126 824 131 832 L136 808 L150 734Z',
  'M99 743 Q90 770 109 797 Q109 801 105 803 L112 803 Q124 820 134 825 L151 806 L155 724Z'),'#282122')
  shape(key('M102 762 Q114 798 121 813 L118 805 Q122 821 131 827 L134 780Z','M98 758 Q99 791 108 796 L108 790 Q112 816 139 823 L137 757Z'),'#211b1c')
  shape(key('M118 805 Q125 817 125 824 L127 822 Q130 828 131 833 L135 818Z','M112 801 Q120 813 118 818 L122 815 Q127 824 136 829 L142 814Z'),'#231d1d')
  c.restore()
  clip('M197 740 H275 V836 H197Z',()=>original(237,796,x(237,-9),796,1-.31*s,1,0,ear))
  const g=c.createLinearGradient(0,687,0,856)
  g.addColorStop(0,'#dc925e');g.addColorStop(1,'#e7a06e')
  const jaw=key('M110 698 Q116 664 179 673 Q243 669 238 736 L222 813 Q221 831 192 853 Q187 858 179 857 L167 857 Q162 857 142 839 L132 830 Q126 826 121 799 L111 759Z',
  'M115 698 Q137 664 187 673 Q246 667 246 736 L243 809 Q241 823 225 851 Q223 855 216 856 L202 857 Q195 857 162 838 L146 827 Q139 822 132 799 L118 762Z')
  shape(jaw,g,ink,2.35)
  clip(jaw,()=>{
   shape(key('M117 726 L126 748 L142 730 Q160 713 177 713 L206 708 L226 748 L232 735 L207 680 L130 695Z','M137 725 L151 752 L166 730 Q178 715 199 709 L225 705 L241 745 L251 729 L223 676 L144 688Z'),'#be754c')
   shape(key('M121 799 Q129 828 145 836 L164 854 L154 849 L131 828Z','M132 799 Q148 824 173 839 L203 857 L186 853 L141 831Z'),'#c67e52')
  })
  const ridge=x(166,73),tip=x(174,86),nostril=x(166,69)
  line('M'+ridge+' 769 Q'+(ridge+5)+' 781 '+(tip-6+6*s)+' 794',1.35,'#663720')
  line('M'+nostril+' 805 q2 -4 5 0',1.35,'#663720')
  c.save();c.globalAlpha=1-s
  line('M'+x(178,69)+' 805 q3 -4 5 0',1.35,'#663720');c.restore()
  c.save();c.globalAlpha=Math.min(1,s*1.9)
  line('M'+(tip-6+6*s)+' 794 q'+(5*s)+' 7 '+(-1-2*s)+' 10',1.35,'#663720')
  c.restore()
  c.save();c.translate(31*s,0);line('M178 789 L181 794 M177 792 L178 794',1.15,'#c8804e');c.restore()
 }else if(id===17){
  clip('M69 744 H167 V838 H69Z',()=>original(111,796,earX,earY,1+.18*s,1-.045*s,-.115*s))
 }else if(id>=18&&id<=21){
  if(near)original(143,771,eye0,771+.6*s,1-.036*b,1,-.04*s)
  else original(203,769,eye1,769-1.5*s,1-.29*b,1,-.018*s)
 }else if(id===22){
  original(175,827,jawX+2,827-1.4*s,1-.13*b,1,-.055*s)
 }else if(id===23){
  // Each lens has its own perspective. The arms stay pinned to the ears.
  const left=eye0+1.6*s,right=eye1+.85*s,L=1-.044*b,R=1-.35*b
  c.save();c.translate(left,771+.6*s);c.rotate(-.04*s);c.scale(L,1);c.translate(-143,-771)
  shape('M118 765 Q117 761 125 760 Q141 758 159 759 Q166 759 165 765 L164 780 Q163 787 158 787 L128 788 Q123 788 122 782Z','#fbeada0b','#2f2121',2.3)
  line('M128 764 l4 -3',1.3,'#ffeccb60');c.restore()
  c.save();c.translate(right,769-1.5*s);c.rotate(-.018*s);c.scale(R,1);c.translate(-203,-769)
  shape('M181 764 Q180 759 186 758 Q200 756 220 758 Q227 758 226 764 L224 780 Q223 786 219 786 L190 786 Q184 786 184 781Z','#fbeada0b','#2f2121',2.3+.32*s)
  line('M191 763 l4 -3',1.3,'#ffeccb60');c.restore()
  line('M'+(left+22*L)+' 766 Q'+bridge+' '+(763-s)+' '+(right-21.5*R)+' '+(766-1.5*s),3.2)
  line('M'+(left-25*L)+' '+(765+1.6*s)+' L'+(earX-3*s)+' '+(768+9*s),3.35)
  line('M'+(left-27*L)+' '+(766+1.6*s)+' L'+(earX-3*s)+' '+(768+9*s),1.12,'#86583c')
  if(s<.47){c.save();c.globalAlpha=1-s/.47;line('M'+(right+23*R)+' 764 l5 1',3.3);c.restore()}
 }else if(id===24){
  // The rear silhouette ends at the parting. The bangs and crown in front
  // move together. The hair above the temple fills the newly visible side.
  function section(center,w,roll,border){
   c.save();c.translate(center,754);c.rotate(roll);c.scale(w,1);c.translate(-173,-754)
   clip(border,()=>original(173,754,173,754));c.restore()
  }
  const cover=Math.min(1,6*s)
  c.save();c.globalAlpha*=cover
  shape(key('M96 694 Q115 661 171 682 L165 721 L118 744Z',
   'M91 707 Q108 642 183 677 L185 715 L121 748Z'),'#382f2d','#241e20',1.05)
  shape(key('M221 719 Q235 731 229 762 Q245 752 248 729Z','M230 710 Q243 744 244 758 Q262 760 271 722Z'),'#272120')
  c.restore()
  section(hair.rear,1,hair.rearTilt,
   key('M40 614 H84 L85 666 Q96 682 121 670 L146 676 L153 725 L116 745 L113 774 L87 784 L40 790Z',
    'M40 614 H86 L85 666 Q96 682 121 670 L165 671 L148 711 L123 745 L105 770 L86 787 L40 790Z'))
  c.save();c.globalAlpha*=cover
  shape(key('M98 748 Q115 747 117 740 Q115 768 121 799 L113 779 Q105 770 98 781 L94 770Z',
   'M98 748 Q128 736 167 714 Q139 742 143 794 L132 781 Q117 766 109 785 L98 769Z'),'#251f1f')
  shape(key('M108 750 Q119 741 124 735 Q118 747 108 750Z',
   'M105 749 Q131 737 158 717 Q142 742 105 749Z'),'#312929')
  shape(key('M112 750 Q119 742 124 736 Q120 746 112 750Z',
   'M121 746 Q135 736 150 730 Q132 743 121 746Z'),'#3c3330')
  shape(key('M111 741 Q115 736 123 735 Q117 744 117 764 L113 768Z',
   'M110 752 Q151 720 179 703 Q152 738 144 767 L124 774Z'),'#251f1f')
  shape(key('M112 736 Q126 727 131 711 Q128 728 112 736Z',
   'M114 744 Q155 720 169 695 Q162 724 114 744Z'),'#342c2b')
  c.restore()
  shape(key('M106 683 Q114 676 122 677 Q116 678 106 683Z',
   'M101 685 Q131 654 161 677 Q133 666 101 685Z'),'#382f2d')
  shape(key('M114 679 Q119 673 124 676 Q119 676 114 679Z',
   'M122 675 Q141 657 158 672 Q143 665 122 675Z'),'#2a2322')
  c.save();c.globalAlpha*=cover
  shape(key('M108 747 Q117 739 120 734 Q117 740 108 747Z',
   'M114 747 Q161 725 173 700 Q169 729 114 747Z'),'#352c2a')
  shape(key('M111 748 Q117 745 119 739 Q118 745 111 748Z',
   'M124 747 Q149 737 165 719 Q158 740 124 747Z'),'#201c1d')
  shape(key('M226 723 L232 737 Q238 749 232 759 L237 751 Q239 748 241 735Z',
   'M233 711 L241 738 Q252 755 245 762 L257 754 Q265 747 260 731Z'),'#241e1e')
  shape(key('M224 733 Q236 748 229 763 L236 754 Q240 760 236 771 Q252 764 254 736Z',
    'M235 732 Q247 744 245 760 L250 755 Q251 760 249 764 Q274 754 269 732Z'),'#241e1e')
  shape(key('M106 770 Q114 765 119 774 L112 779 L105 775Z',
    'M108 764 Q121 756 143 769 L134 783 L117 775Z'),'#251f1f')
  shape(key('M114 756 Q126 741 130 736 Q118 750 114 756Z',
    'M146 748 Q163 735 180 715 Q167 740 146 748Z'),'#261f20')
  c.restore()
  c.save();c.globalAlpha*=cover
  shape(key('M229 747 Q229 760 229 768 Q236 766 240 745Z',
   'M242 742 Q248 752 246 763 Q257 757 261 743Z'),'#241e1e')
  c.restore()
  section(hair.front,hair.width,0,
   key('M78 611 H300 V770 Q278 780 257 788 L253 780 Q243 796 225 803 L220 749 L130 750 Q118 751 119 778 L114 753 Q118 742 108 727 Q122 718 114 686 L89 677Z',
    'M78 611 H300 V705 Q267 720 255 737 L253 731 Q246 744 228 755 L210 741 L132 751 Q124 742 117 744 L112 740 Q117 731 114 715 Q124 696 105 691 L88 677Z'))
 }else{
  c.translate(hair.front,704)
  c.rotate((pose.hairSwing||0)*Math.PI/180)
  c.translate(-hair.front,-704)
  original(173,754,hair.front,754,hair.width,1)
 }
}
