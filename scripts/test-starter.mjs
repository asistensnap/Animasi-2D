import {read,run,probe} from './common.mjs'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
const {episode:ep,rigs,tracks}=read('src/generated.json')
assert.equal(ep.id,'test-episode')
assert.equal(ep.fps*ep.duration,300)
assert.equal(Object.keys(rigs).length,2)
assert.deepEqual(new Set(ep.effects.map(e=>e.fx)),new Set(['shock','anger','sweat','bubble_laugh']))
for(const [id,rig] of Object.entries(rigs)){
 for(const type of ['eyes','mouth','arm_left_raise']){
  const files=Object.keys(rig.layers).filter(k=>k.startsWith(type+'_'))
  const contents=files.map(k=>fs.readFileSync('assets/characters/'+id+'/'+rig.layers[k]).toString('base64'))
  assert.equal(new Set(contents).size,({eyes:6,mouth:9,arm_left_raise:7})[type],id+' '+type)
 }
}
for(const [id,shape] of [['vokal','DCFCE'],['bibir','ADADAD']]){
 const trace=tracks[id].cues.map(c=>c.value).filter(c=>c!=='X').join('')
 assert.ok(trace.endsWith(shape),id+' '+trace)
}
const movie='out/test-episode.mp4'
assert.equal(probe(movie).streams[0].nb_frames,'300')
const pictures=run('ffmpeg',['-loglevel','error','-i',movie,'-vf','scale=128:72','-an','-f','framemd5','-'])
const unique=new Set(pictures.split('\n').filter(line=>/^0,/.test(line)).map(line=>line.split(',').at(-1).trim()))
assert.ok(unique.size>=290)
console.log('Rig & cue checks OK.',unique.size,'distinct frames')
