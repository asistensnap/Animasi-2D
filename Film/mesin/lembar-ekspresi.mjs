// Lembar semua emosi untuk semua tokoh. node Film/mesin/lembar-ekspresi.mjs
import '../../scripts/local-env.mjs'
import fs from 'node:fs'
import {urai,EMOSI,NAMA} from './naskah.mjs'
import {susun} from './sutradara.mjs'
import {waktuTaksiran} from './akting.mjs'
import {pelukis,canvas} from './panggung.mjs'
const w=384,t=216,label=30,kolom=8,baris=Math.ceil(EMOSI.length/kolom)
const papan=canvas(kolom*w,baris*NAMA.length*(t+label))
papan.fillStyle='#17161b';papan.fillRect(0,0,papan.canvas.width,papan.canvas.height)
for(const i of NAMA.keys())EMOSI.forEach((e,k)=>{
 const film=urai('SUBTITLE: tidak\nLOKASI: gang\n'+NAMA[i]+' ['+e+', wajah]: Ayo bareng')
 film.butir.forEach(b=>b.jenis==='dialog'&&Object.assign(b,waktuTaksiran(b.teks)))
 const r=susun(film),c=canvas(768,432);c.scale(.6,.6)
 pelukis(film,r)(c,r.shot[1].a+Math.round(.55*60))
 const x=k%kolom*w,y=(Math.floor(k/kolom)+i*baris)*(t+label)
 papan.drawImage(c.canvas,x,y,w-3,t)
 papan.fillStyle='#fff';papan.font='600 17px Bahnschrift, Arial';papan.fillText(NAMA[i]+' '+e,x+8,y+t+20)
})
fs.writeFileSync('Film/lembar-ekspresi.jpg',papan.canvas.toBuffer('image/jpeg',90))
console.log('Film/lembar-ekspresi.jpg')
