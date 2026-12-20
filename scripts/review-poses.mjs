import {run,read} from './common.mjs'
const ep=read('data/episodes/test-episode.json')
const movie='out/'+ep.id+'.mp4'
function strip(name,seconds,chain,cols,rows){
 const select=seconds.map(t=>'eq(n,'+Math.round(t*ep.fps)+')').join('+')
 run('ffmpeg',['-v','error','-y','-i',movie,'-vf',"select='"+select+"',"+chain+',tile='+cols+'x'+rows,'-frames:v','1','out/'+name+'.png'])
}
strip('pose-final',[0,1.57,3.99,5.41,7.95,9.39],'scale=600:-2',2,3)
strip('hitung',[8.04,8.78,9.37],'crop=250:238:275:163,scale=384:-2',3,1)
strip('vokal',[1.52,2.04,2.56,3.02,3.48],'crop=244:240:506:65,scale=210:-2',5,1)
strip('bibir',[5.02,5.24,5.64,5.86,6.22,6.42],'crop=284:258:504:74,scale=228:-2',3,2)
