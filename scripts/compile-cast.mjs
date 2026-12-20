import fs from 'node:fs'
import {build} from 'esbuild'
import './common.mjs'
const dir='.'
fs.copyFileSync(dir+'/src/adit-v3.png','assets/characters/karakter_a/atlas-adit.png')
await build({stdin:{contents:`export {makeAdit} from './adit.js'
export {makeNara} from './nara.js'
export {lips,mix} from './speech.js'`,resolveDir:process.cwd()+'/'+dir+'/cast'},outfile:'src/cast-browser.js',bundle:true,format:'esm',minify:true,external:['three'],plugins:[{name:'browser-path',setup(b){
 b.onResolve({filter:/^@napi-rs\/canvas$/},()=>({path:'path',namespace:'browser'}))
 b.onLoad({filter:/.*/,namespace:'browser'},()=>({contents:'export const Path2D=globalThis.Path2D'}))
}}]})
