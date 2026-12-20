import {read,probe,run,save,episodePath,safe} from './common.mjs'
const ep=read(episodePath)
if(!safe.test(ep.id))throw Error('ID episode')
const base='out/'+ep.id,mp4=base+'.mp4',meta=probe(mp4)
const video=meta.streams.find(s=>s.codec_type==='video'),audio=meta.streams.find(s=>s.codec_type==='audio')
if(video?.codec_name!=='h264'||audio?.codec_name!=='aac'||video.width!==ep.width||video.height!==ep.height||Number(video.nb_frames)!==ep.fps*ep.duration||Math.abs(+meta.format.duration-ep.duration)>.08)throw Error(JSON.stringify(meta))
run('ffmpeg',['-v','error','-xerror','-i',mp4,'-f','null','-'])
const stats=run('ffmpeg',['-v','error','-i',mp4,'-vn','-af','astats=metadata=1:reset=0,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-','-f','null','-'])
const rms=Number(stats.trim().split('=').at(-1))
if(!(rms>-65))throw Error('Audio senyap '+rms)
run('ffmpeg',['-v','error','-y','-i',mp4,'-vf','fps=1,scale=480:-2,tile=2x5','-frames:v','1',base+'-kontak.png'])
const report={...meta,decoded:true,rmsDb:rms}
save(base+'-qa.json',report)
console.log(JSON.stringify(report))
