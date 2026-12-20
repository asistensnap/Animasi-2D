import {z} from 'zod'
import fs from 'node:fs'
import {read,save,assetPath,episodePath,safe,probe} from './common.mjs'
const id=z.string().regex(safe),num=z.number(),pos=num.positive(),time=num.nonnegative()
const eyes=['open','blink','happy','shock','angry','side'],mouth=[...'ABCDEFGHX'],poses=['idle','talk','point']
const audio=z.string().regex(/^[\w /-]+\.(wav|mp3|m4a)$/i)
const schema=z.strictObject({
 id,width:z.int().positive().multipleOf(2),height:z.int().positive().multipleOf(2),fps:z.int().positive(),duration:pos,background:id,
 actors:z.array(z.strictObject({id,name:z.string().min(1),x:num,y:num,scale:pos})).nonempty(),
 dialog:z.array(z.strictObject({id,actor:id,start:time,audio,text:z.string().min(1),pose:z.enum(poses),eyes:z.enum(eyes)})).nonempty(),
 camera:z.array(z.strictObject({t:time,x:num,y:num,zoom:pos,blur:time})).min(2),
 effects:z.array(z.strictObject({fx:z.enum(['sweat','anger','shock','bubble_laugh']),start:time,actor:id,duration:pos,sfx:audio.optional()})),
 music:audio.optional()
})
const xy=z.tuple([num,num]),arms={arm_left:xy,arm_right:xy}
const rigSchema=z.object({id,width:z.int().positive(),height:z.int().positive(),pivots:z.object({root:xy,neck:xy,...arms}),offsets:z.object({eyes:xy,mouth:xy,head:xy,...arms}),layers:z.record(id,z.string().regex(/^[\w-]+\.(png|svg)$/i))})
save('data/episodes/episode.schema.json',z.toJSONSchema(schema))
save('data/rig.schema.json',z.toJSONSchema(rigSchema))
const episode=schema.parse(read(episodePath)),manifest=read('data/lipsync/manifest.json'),{tracks}=manifest
const rigs=Object.create(null)
function check(ok,msg){if(!ok)throw Error(msg)}
function file(p){
 const f=assetPath(p)
 check(fs.statSync(f).size>0,'Kosong '+p)
 if(/\.(m4a|mp3|wav)$/i.test(f))check(probe(f).streams.some(x=>x.codec_type==='audio'),p)
 return f
}
check(episode.id===manifest.episode,'Jalankan sync untuk episode ini')
check(Number.isInteger(episode.duration*episode.fps),'Durasi bukan kelipatan satu frame')
for(const a of episode.actors){
 const dir='characters/'+a.id+'/',rig=rigSchema.parse(read(file(dir+'rig.json')))
 check(a.id===rig.id&&!rigs[a.id],a.id)
 for(const k of ['head_base',...Object.keys(arms),...poses.map(x=>'body_'+x),...eyes.map(x=>'eyes_'+x),...mouth.map(x=>'mouth_'+x)])check(rig.layers[k],'Layer hilang '+a.id+'/'+k)
 for(const [key,src] of Object.entries(rig.layers)){
  const png=src.replace(/\.svg$/i,'.png')
  const resolved=fs.existsSync(assetPath(dir+png))?png:src
  const data=fs.readFileSync(file(dir+resolved))
  if(/\.png$/i.test(resolved))check(data.toString('ascii',1,4)==='PNG'&&data.readUInt32BE(16)*rig.height===data.readUInt32BE(20)*rig.width,'Rasio PNG '+resolved)
  else check(/<svg\b/.test(data.toString())&&data.includes('</svg>'),'SVG '+src)
  rig.layers[key]=resolved
 }
 rigs[a.id]=rig
}
for(const k of ['far','mid','parallax','front'])file('backgrounds/'+episode.background+'/bg_'+k+'.svg')
if(episode.music)file('audio/'+episode.music)
episode.camera.forEach(({t},i)=>check((i?t>episode.camera[i-1].t:t===0)&&t<=episode.duration,'Waktu kamera '+t))
const seen=new Set()
for(const d of episode.dialog){
 const tr=tracks[d.id]
 check(!seen.has(d.id)&&rigs[d.actor]&&tr?.actor===d.actor&&tr.seconds>0&&d.start+tr.seconds<=episode.duration+.001,'Dialog '+d.id)
 seen.add(d.id)
 if(tr.audio){file('audio/'+d.audio);file(tr.audio)}
 else check(episode.id==='test-episode'&&d.audio==='dialog/el-'+d.id+'.wav'&&tr.words?.length,'Audio hilang '+d.id)
 const cues=read('data/lipsync/'+episode.id+'-'+d.id+'.json').mouthCues
 check(cues.length&&cues.every((c,i)=>mouth.includes(c.value)&&c.start>=(cues[i-1]?.end||0)-.001&&c.end>c.start&&c.end<=tr.seconds+.03),'Cue '+d.id)
 tr.cues=cues
}
for(const e of episode.effects){
 check(rigs[e.actor]&&e.start+e.duration<=episode.duration,e.fx)
 file('props/fx_'+e.fx+'.svg')
 if(e.sfx)file('audio/'+e.sfx)
}
save('src/generated.json',{episode,rigs,tracks})
console.log(episode.id, Object.keys(rigs).length,'rigs OK,',seen.size,'dialog OK')
