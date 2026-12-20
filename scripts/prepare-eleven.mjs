import {run,probe,save,read} from './common.mjs'
import fs from 'node:fs'
fs.mkdirSync('assets/audio/dialog',{recursive:true})
const aligned={}
for(const [id,line] of Object.entries(read('data/eleven-takes.json'))){
 const {source,speed,words,cut}=line
 const original='private/eleven/'+source,output='assets/audio/dialog/el-'+id+'.wav'
 const duration=Number(probe(original).format.duration)
 const parts=[0,...cut.map(p=>p[1])].map((a,i)=>[a,cut[i]?.[0]??duration])
 const time=t=>+(parts.reduce((n,[a,b])=>n+Math.max(0,Math.min(t,b)-a),0)/speed).toFixed(4)
 const clips=parts.map(([a,b],i)=>'[0:a]atrim=start='+a+':end='+b+',asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st='+(b-a-.009)+':d=0.009[a'+i+']')
 const filter=clips.join(';')+';'+clips.map((_,i)=>'[a'+i+']').join('')+'concat=n='+clips.length+':v=0:a=1,atempo='+speed+',highpass=f=70,loudnorm=I=-17:TP=-2:LRA=8,aresample=48000'
 run('ffmpeg',['-y','-v','error','-i',original,'-filter_complex',filter,'-ac','1','-c:a','pcm_s16le',output])
 const seconds=Number(probe(output).format.duration)
 aligned[id]=words.map(({text,start,end})=>({text,start:time(start),end:Math.min(seconds,time(end))}))
 console.log(id,seconds,aligned[id])
}
save('data/eleven-words.json',aligned)
