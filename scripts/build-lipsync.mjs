import {align} from './align-eleven.mjs'
import {read,save,run,probe,episodePath,assetPath,safe} from './common.mjs'
import fs from 'node:fs'
// Rhubarb sometimes merges vowels separated by short pauses. For a spoken list
// only, resolve the final isolated sounds from measured energy and spelling.
function syllableList(text,file,cues,seconds){
 const list=text.match(/(?:\b[mbp]?[aiueo]\s*,\s*){2,}[mbp]?[aiueo][.!?]?\s*$/i)
 if(!list)return cues
 const vowels=list[0].toUpperCase().match(/[MBP]?[AIUEO]/g)
 const pcm=fs.readFileSync(file),data=pcm.indexOf(Buffer.from('data'))+8
 const spans=[]
 for(let i=data;i+960<=pcm.length;i+=960){
  let sum=0
  for(let j=i;j<i+960;j+=2)sum+=pcm.readInt16LE(j)**2
  if(sum/480<350**2)continue
  const t=(i-data)/96000,last=spans.at(-1)
  if(!last||t-last.end>.085)spans.push({start:t,end:t+.01})
  else last.end=t+.01
 }
 const tail=spans.filter(s=>s.end-s.start>.075).slice(-vowels.length)
 if(tail.length!==vowels.length||tail.some(s=>s.end-s.start>.55))return cues
 const corrected=cues.filter(c=>c.start<tail[0].start).map(c=>({...c,end:Math.min(c.end,tail[0].start)}))
 for(const [i,span] of tail.entries()){
  const start=corrected.at(-1)?.end||0
  if(start<span.start)corrected.push({start,end:span.start,value:'X'})
  const syllable=vowels[i]
  const onset=syllable.length>1?Math.min(.095,(span.end-span.start)*.35):0
  if(onset)corrected.push({start:span.start,end:span.start+onset,value:'A'})
  corrected.push({...span,start:span.start+onset,value:({A:'D',I:'C',U:'F',E:'C',O:'E'})[syllable.at(-1)]})
 }
 if(corrected.at(-1).end<seconds-.005)corrected.push({start:corrected.at(-1).end,end:seconds,value:'X'})
 return corrected.map(c=>({...c,start:+c.start.toFixed(4),end:+c.end.toFixed(4)}))
}
const ep=read(episodePath),tracks={}
if(!safe.test(ep.id))throw Error('ID episode')
fs.mkdirSync('data/lipsync',{recursive:true})
fs.mkdirSync('assets/audio/ready',{recursive:true})
for(const d of ep.dialog){
 if(!safe.test(d.id)||Object.hasOwn(tracks,d.id))throw Error('ID dialog harus unik')
 const input=assetPath('audio/'+d.audio),key=ep.id+'-'+d.id
 const wav='audio/ready/'+key+'.wav',file=assetPath(wav)
 const json='data/lipsync/'+key+'.json'
 if(!fs.existsSync(input)&&ep.id==='test-episode'&&d.audio==='dialog/el-'+d.id+'.wav'){
  const seconds=read('data/demo-duration.json')[d.id]
  const take=align(d,seconds)
  if(!take)throw Error('Waktu demo tidak cocok dengan teks. Tambahkan audio untuk '+d.id)
  save(json,{metadata:{duration:seconds,source:'demo'},mouthCues:take.cues})
  tracks[d.id]={audio:'',seconds,...take,json,actor:d.actor}
  console.log(key,'demo tanpa suara dialog',take.cues.length,'cues')
  continue
 }
 run('ffmpeg',['-nostdin','-loglevel','error','-y','-i',input,'-vn','-ac','1','-ar','48000','-af','highpass=f=65,alimiter=limit=0.92:level=0:latency=1','-c:a','pcm_s16le',file])
 const seconds=Number(probe(file).format.duration)
 if(!(seconds>0&&seconds+d.start<=ep.duration+.001))throw Error('Audio di luar durasi '+key)
 run('rhubarb',['-r','phonetic','--extendedShapes','GHX','--threads','2','-f','json','-o',json,file])
 const result=read(json)
 const sync=align(d,seconds)
 const cues=sync?.cues??syllableList(d.text,file,result.mouthCues,seconds)
 if(cues!==result.mouthCues){result.rawCues=result.mouthCues;result.mouthCues=cues}
 if(!cues?.length||cues.some((c,i)=>!Number.isFinite(c.start)||!(c.end>c.start)||c.start<(cues[i-1]?.end||0)-.002||c.end>seconds+.03||!['A','B','C','D','E','F','G','H','X'].includes(c.value)))throw Error('Cue tidak valid '+key)
 result.metadata.soundFile=wav
 save(json,result)
 tracks[d.id]={audio:wav,seconds,cues,json,actor:d.actor,...(sync?{words:sync.words}:{} )}
 console.log(key,seconds.toFixed(2)+'s',cues.length+' cues',cues.map(c=>c.value).join(''))
}
const recognizer=Object.values(tracks).every(t=>!t.audio)?'demo':'phonetic'
save('data/lipsync/manifest.json',{episode:ep.id,recognizer,tracks})
