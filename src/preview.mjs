import {readFileSync,existsSync,writeFileSync} from 'node:fs'
import http from 'node:http'
const voiced=existsSync('out/Adit-Kantin.mp4')
const name=voiced?'Adit-Kantin':'Adit-Kantin-visual'
const media=readFileSync('out/'+name+'.mp4')
const page=`<!doctype html><html lang="id"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Adit di Kantin • V4</title>
<style>
*{box-sizing:border-box}body{background:#101e20;color:#fcf5e4;font:16px/1.45 system-ui;margin:0;display:grid;min-height:100svh;place-items:center}
main{width:min(94vw,1260px,calc((100svh - 154px)*1.7778));min-width:min(94vw,560px);padding:16px 0}
header,footer,section{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
h1{font:normal clamp(23px,3vw,36px) Georgia;margin:0}
figure{position:relative;overflow:hidden;margin:16px 0;border-radius:10px;background:black;aspect-ratio:16/9}
video{display:block;width:100%;aspect-ratio:16/9}
figure.detail video{transform-origin:49% 35%;transform:scale(2.02)}
small{color:#aeccc2;font-size:13px}button,a{color:#fff0ca;background:#284143;border:0;border-radius:8px;text-decoration:none;font:600 14px system-ui;cursor:pointer;padding:10px 15px}button:hover,a:hover{background:#3e5d5b}
#start{background:#f6bc6a;color:#172c2a}#start:hover{background:#ffda98}
</style><main>
<header><h1>Adit di Kantin</h1><small>ANIMASI 2D &nbsp; / &nbsp; V4 &nbsp; · &nbsp; 1080p &nbsp; · &nbsp; 8 detik</small></header>
<figure><video controls playsinline preload="auto" src="data:video/mp4;base64,${media.toString('base64')}"></video></figure>
<footer><section><button id="start">Putar dari awal</button><button id="detail">Detail tangan</button><button id="slow">Gerak lambat</button><a download="${name}.mp4">Simpan MP4</a></section>
<small>${voiced?'Suara sintetis oleh ElevenLabs · Angkasa · Uji nonkomersial':'Uji gerak tanpa dialog'}</small></footer>
</main><script>
const v=document.querySelector('video'), slow=document.querySelector('#slow')
document.querySelector('a').href=v.src
const box=document.querySelector('figure'),detail=document.querySelector('#detail')
function view(close){
 box.classList.toggle('detail',close)
 v.controls=!close
 v.playbackRate=close?.5:1
 slow.textContent=close?'Kecepatan normal':'Gerak lambat'
 detail.textContent=close?'Seluruh badan':'Detail tangan'
}
document.querySelector('#start').onclick=()=>{view(false);v.currentTime=0;v.play()}
detail.onclick=()=>{const close=!box.classList.contains('detail');view(close);if(close)v.currentTime=4.74;v.play()}
v.onended=()=>view(false)
slow.onclick=()=>{v.playbackRate=v.playbackRate===1?.5:1;slow.textContent=v.playbackRate===1?'Gerak lambat':'Kecepatan normal';v.play()}
</script></html>`
writeFileSync('out/'+name+'.html',page)
if(process.argv.includes('--offline'))process.exit(0)
const port=Number(process.env.ADIT_PORT||47832)
const server=http.createServer((req,res)=>{
 if(req.url!=='/'||!['GET','HEAD'].includes(req.method)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
 res.end(page)
})
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
setTimeout(()=>server.close(),10800000).unref()
