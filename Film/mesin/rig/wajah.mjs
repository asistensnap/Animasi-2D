// Bagian wajah yang dipakai bersama.
import {kit} from './kuas.mjs'
import {glow} from '../../../scripts/bidik/world.mjs'
export function pipiMerah(c,x,y,jarak,yaw,kuat){
 for(const k of [-1,1]){
  c.save();c.translate(x+k*jarak+yaw*8,y);c.scale(1,.59)
  c.globalAlpha=kuat*(k*yaw>.3?.56:1);glow(c,0,0,10,'#df4652a6')
  for(const a of [-4,0,4])kit(c).line('M'+a+' -3l-1.4 5','#b6414885',.76)
  c.restore()
 }
}
