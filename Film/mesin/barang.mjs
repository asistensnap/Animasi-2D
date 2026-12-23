// Barang yang bisa dipegang. Digambar di antara dada dan tangan, jadi tangan benar benar menggenggam.
import {camera,bow} from './tokoh.mjs'
import {kit,rect} from '../../scripts/bidik/world.mjs'
export const barang={
 kado:{lebar:44,turun:36,maju:44,gambar(c){
  const {grad}=kit(c);rect(c,-44,-30,88,62,grad(-30,32,'#f8dba6','#eec689'),3,'#402630',.95);rect(c,-46,-33,92,14,'#ffe7b4',1.5,'#402630',.95)
  rect(c,-6.5,-33,13,65,'#c23d47');bow(c,0,-34,.5)}},
 foto:{lebar:38,turun:28,maju:52,gambar(c){
  const {line,flat,dot}=kit(c);rect(c,-38,-42,76,80,'#fffaf0',1.5,'#402630',.85);rect(c,-33,-37,66,60,'#f2b48a');flat('M-33 4L-12 -12L6 2L20 -7L33 5V23H-33Z','#7f8fae');dot(12,-22,7,7,'#fff0b8');line('M-24 31H-6','#cda483',.9)}},
 kamera:{lebar:42,turun:30,maju:46,gambar(c){camera(c,0)}}
}
export function gambarBarang(c,R,nama){
 const b=barang[nama],K=R.K,o=R.arahD([0,K.bahuY+b.turun-K.dada,(K.tebal||26)+b.maju*.55]),q=R.proj([R.Cc[0]+o[0],R.Cc[1]+o[1],R.Cc[2]+o[2]])
 c.save();c.translate(q[0],q[1]);c.rotate(R.p.croll||0);c.scale(q[2]*Math.max(.7,Math.cos(R.p.cyaw||0)),q[2]);b.gambar(c);c.restore()
}
// Letak pergelangan supaya telapak tepat di sisi barang.
export function tanganBarang(K,nama){
 const b=barang[nama],L=K.lengan+K.hasta
 return {x:(b.lebar+13-K.bahuX)/L,y:(b.turun+17)/L,z:((K.tebal||26)+b.maju*.62)/L,siku:.30,tangan:{h:.86,lipat:[.42,.46,.5,.56],jempol:.55,rentang:.16,tekuk:nama==='kamera'?-.15:-.1,lipatJempol:.05}}
}
