import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
export const root=fileURLToPath(new URL('../',import.meta.url))
process.chdir(root)
export const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
export function save(p,o){fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(o,null,2)+'\n')}
export function binary(name){
 const exe=name+(process.platform==='win32'?'.exe':'')
 const dir='tools/'+(name==='rhubarb'?'rhubarb':'ffmpeg')
 for(const sub of ['','bin']){const p=path.resolve(dir,sub,exe);if(fs.existsSync(p))return p}
 return exe
}
export function run(tool,args){
 const ret=spawnSync(binary(tool),args,{encoding:'utf8',windowsHide:true,maxBuffer:8e6})
 if(ret.error)throw ret.error
 if(ret.status)throw Error(tool+' '+ret.status+' '+(ret.stdout+ret.stderr).slice(-2400))
 return ret.stdout
}
export const probe=p=>JSON.parse(run('ffprobe',['-v','error','-show_entries','format=duration:stream=codec_type,codec_name,width,height,nb_frames','-of','json',p]))
export const episodePath=process.argv[2]||'data/episodes/test-episode.json'
export const safe=/^[a-z0-9_-]+$/i
export function assetPath(file){
 if(typeof file!=='string'||!file||file.includes('..')||!/^[-a-zA-Z0-9_/ .]+$/.test(file)||file.startsWith('/'))throw Error('Jalur aset tidak valid '+file)
 return path.join('assets',file)
}
