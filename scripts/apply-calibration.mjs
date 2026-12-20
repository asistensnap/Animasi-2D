import {read,save,safe,assetPath} from './common.mjs'
const patch=read(process.argv[2])
if(!safe.test(patch.id))throw Error('ID rig')
const file=assetPath('characters/'+patch.id+'/rig.json'),rig=read(file)
for(const group of ['pivots','offsets']){
 for(const key of Object.keys(rig[group])){
  const pair=patch[group]?.[key]
  if(!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isFinite))throw Error(group+'.'+key)
  rig[group][key]=pair
 }
}
save('out/'+patch.id+'-'+Date.now()+'-backup.json',read(file))
save(file,rig)
console.log(file)
