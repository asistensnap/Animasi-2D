import {read,save,binary} from './common.mjs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const {episode,tracks}=read('src/generated.json')
const movie='out/'+episode.id+'.mp4'
if(episode.dialog.some(d=>!tracks[d.id].audio))throw Error('QA dubbing memerlukan audio lokal untuk setiap baris. Demo publik hanya berisi musik dan efek.')
function decode(filename){
 const p=spawnSync(binary('ffmpeg'),['-loglevel','error','-i',filename,'-vn','-ac','1','-ar','8000','-f','s16le','-'],{windowsHide:true,maxBuffer:20000000})
 if(p.status!==0)throw Error(p.stderr.toString())
 return new Int16Array(p.stdout.buffer,p.stdout.byteOffset,p.stdout.length/2)
}
const mix=decode(movie)
const result=[]
for(const d of episode.dialog){
 const track=tracks[d.id],clip=decode('assets/'+track.audio)
 const nominal=Math.round(Math.round(d.start*episode.fps)*8000/episode.fps)
 let best=-1,delta=0
 for(let shift=-800;shift<=800;shift++){
  let xy=0,xx=0,yy=0
  for(let i=0;i<clip.length;i+=3){
   const x=clip[i],y=mix[nominal+i+shift]||0
   xy+=x*y;xx+=x*x;yy+=y*y
  }
  const corr=xy/Math.sqrt(xx*yy)
  if(corr>best){best=corr;delta=shift}
 }
 result.push({line:d.id,audioOffsetMs:delta/8,correlation:+best.toFixed(3),frames:Math.round(track.seconds*episode.fps),words:track.words?.length,cues:track.cues.length})
}
console.table(result)
save('out/dubbing-qa.json',result)
for(const line of result){
 assert.ok(line.correlation>.72,line.line+' audio mismatch')
 assert.ok(Math.abs(line.audioOffsetMs)<1000/episode.fps,line.line+' audio delay')
}
