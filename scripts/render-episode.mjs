import fs from 'node:fs'
import path from 'node:path'
import {bundle} from '@remotion/bundler'
import {renderMedia,renderStill,selectComposition} from '@remotion/renderer'
import {read,run,episodePath} from './common.mjs'
const ep=read(episodePath),stills=process.argv.includes('--stills')
fs.mkdirSync('out',{recursive:true})
for(const step of ['compile-cast','build-lipsync','validate-assets'])console.log(run('node',['scripts/'+step+'.mjs',episodePath]))
console.log(run('node',['node_modules/typescript/bin/tsc','--noEmit']))
const serveUrl=await bundle({entryPoint:path.resolve('src/index.tsx'),publicDir:path.resolve('assets')})
const composition=await selectComposition({serveUrl,id:'TestEpisode'})
const base='out/'+ep.id
if(stills){
 for(const f of [0,46,117,163,219,266].filter(n=>n<composition.durationInFrames)){
  await renderStill({composition,serveUrl,frame:f,output:base+'-'+f+'.png'})
  console.log('Frame',f)
 }
 const cal=await selectComposition({serveUrl,id:'RigCalibrator'})
 await renderStill({composition:cal,serveUrl,output:'out/calibrator.png'})
}else{
 let prev=-1
 await renderMedia({composition,serveUrl,codec:'h264',audioCodec:'aac',pixelFormat:'yuv420p',crf:16,imageFormat:'png',outputLocation:base+'.mp4',concurrency:3,
 onProgress:({progress})=>{const n=Math.floor(progress*10);if(n!==prev){console.log(n*10+'%');prev=n}}})
 console.log(run('node',['scripts/verify.mjs',episodePath]))
}
