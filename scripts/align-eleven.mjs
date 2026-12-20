import {read} from './common.mjs'
// Articulation landmarks in the three studio takes, relative to the word clock.
// Negative offsets anticipate the sound. A stop closes before its release.
const timing={
 vokal:[
 '0 U .076 S .145 I .245 rest',
 '-.04 F .021 O .12 S .205 A .33 L .442 rest',
 '-.005 A .395 rest','-.05 I .33 rest','-.046 U .345 rest','-.06 E .31 rest','-.056 O .316 rest'],
 bibir:[
 '0 M .05 I .134 M .20 I .309 S',
 '-.085 M .003 E .075 L .116 U .21 S .294 U .373 M .465 rest',
 '-.128 M .018 A .384 rest','-.18 M -.056 A .32 rest','-.105 M .009 A .332 rest'],
 gerak:[
 '0 S .046 E .147 S',
 '-.062 S -.02 E .055 L .106 A .218 S .322 rest',
 '-.075 S .052 A .207 S .259 U .529 rest',
 '-.127 S -.084 U -.002 A .322 rest',
 '-.074 S -.018 I .099 S .15 A .35 rest']
}
const viseme={M:'A',S:'B',E:'C',I:'C',A:'D',O:'E',U:'F',F:'G',L:'H',rest:'X'}
export function align(d,seconds){
 if(!Object.hasOwn(timing,d.id)||d.audio!=='dialog/el-'+d.id+'.wav')return
 const words=read('data/eleven-words.json')[d.id]
 const normalize=t=>t.toLowerCase().replace(/[^a-z]/g,'')
 if(normalize(words.map(w=>w.text).join(''))!==normalize(d.text)||Math.abs(seconds-words.at(-1).end)>.08)return
 const frames=words.flatMap((word,i)=>{
  const tokens=timing[d.id][i].split(' ')
  return tokens.flatMap((form,j)=>j%2?[{start:+(word.start+Number(tokens[j-1])).toFixed(4),value:viseme[form],form}]:[])
 })
 return {words,cues:frames.map((c,i)=>({...c,end:frames[i+1]?.start??seconds}))}
}
