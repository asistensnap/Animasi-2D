// Rangka tubuh 3D sederhana untuk tokoh 2D. x ke kanan layar, y ke bawah, z ke arah penonton.
// Sisi 0 = kiri layar, sisi 1 = kanan layar. Gambar baju dilengkungkan mengikuti rangka ini.
import {kit,lentur,sat,halus,lerp,ink} from './kuas.mjs'
const {sin,cos,hypot,atan2,PI,sqrt,max,min,abs}=Math
export const putarY=([x,y,z],a)=>[x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)]
export const putarZ=([x,y,z],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z]
export const putarX=([x,y,z],a)=>[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)]
const tambah=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],kurang=(a,b)=>tambah(a,b,-1)
const titik=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],panjang=a=>sqrt(titik(a,a)),satuan=a=>{const l=panjang(a)||1;return a.map(v=>v/l)}
const TENGAH=326,LANTAI=620

// Dua ruas dengan sendi di tengah. kutub = arah sendi menekuk.
function dua(a,b,L1,L2,kutub){
 let v=kurang(b,a),d=panjang(v)
 const D=min((L1+L2)*.999,max(abs(L1-L2)+4,d)),u=satuan(v)
 const p=(D*D+L1*L1-L2*L2)/(2*D),h=sqrt(max(0,L1*L1-p*p))
 const q=satuan(tambah(kutub,u,-titik(kutub,u)))
 return {sendi:tambah(tambah(a,u,p),q,h),ujung:tambah(a,u,D)}
}

export function rangka(K,p){
 const kam=p.kam||{},Zr=kam.jarak||1700,yc=LANTAI-(kam.tinggi||400),gs=kam.geser||0
 const proj=([x,y,z])=>{const k=Zr/max(200,Zr-z);return [TENGAH+x*k+gs*(k-1),yc+(y-yc)*k,k]}
 const arahP=v=>putarY(putarZ(v,p.prol||0),p.pyaw||0)
 const arahD=v=>putarY(putarX(putarZ(v,p.croll||0),-(p.bungkuk||0)),p.cyaw||0)
 // Telapak kaki lebih dulu, karena kaki yang menapak menentukan tinggi panggul.
 const A=[],kaki=[]
 for(const j of [0,1]){
  const f={x:(j?1:-1)*K.kakiX,z:0,y:0,yaw:0,pitch:0,...(j?p.kaki1:p.kaki0)},t=LANTAI-K.mata
  const arah=(z,y,a)=>putarY(putarX([0,y,z],a),f.yaw)
  // Tumit terangkat berputar di bola kaki, jari terangkat berputar di tumit.
  const poros=f.pitch<0?K.bola:-K.tumit,dasar=tambah([f.x,LANTAI-f.y,f.z],putarY([0,0,poros],f.yaw))
  A[j]=tambah(dasar,arah(-poros,-t,f.pitch));kaki[j]=f
 }
 let Pp=[p.px||0,K.pel+(p.py||0),p.pz||0]
 const pinggul=j=>tambah(Pp,arahP([(j?1:-1)*K.hipX,K.hipY-K.pel,0]))
 const Lk=K.paha+K.betis
 let turun=0
 for(const j of [0,1]){
  const h=pinggul(j),dx=A[j][0]-h[0],dz=A[j][2]-h[2],boleh=sqrt(max(100,(Lk*.996)**2-dx*dx-dz*dz)),lebih=A[j][1]-h[1]-boleh
  if(lebih>0)turun=max(turun,lebih)
 }
 Pp=tambah(Pp,[0,turun,0])
 const H=[pinggul(0),pinggul(1)],N=[]
 for(const j of [0,1]){
  const r=dua(H[j],A[j],K.paha,K.betis,putarY([(j?1:-1)*.10,0,1],kaki[j].yaw*.6+(p.pyaw||0)*.4))
  N[j]=r.sendi;A[j]=r.ujung
 }
 const Lp=K.pel-K.dada
 const tegak=putarY(putarX(putarZ([0,-Lp,0],.6*(p.croll||0)+.4*(p.prol||0)),-(p.bungkuk||0)*.8),p.cyaw||0)
 const Cc=tambah(Pp,tegak)
 const S=[],E=[],W=[]
 for(const j of [0,1]){
  const s=j?1:-1,a=(j?p.lengan1:p.lengan0)||{x:.1,y:.98,z:.06}
  S[j]=tambah(Cc,arahD([s*(K.bahuX-.35*abs(a.naik||0)),K.bahuY-K.dada-(a.naik||0),a.maju||0]))
  const L=K.lengan+K.hasta,t=putarY([s*a.x*L,a.y*L,a.z*L],(p.cyaw||0)*(a.ikut??1))
  const r=dua(S[j],tambah(S[j],t),K.lengan,K.hasta,putarY([s*(.55+(a.siku||0)),.62,-.62],p.cyaw||0))
  E[j]=r.sendi;W[j]=r.ujung
 }
 const pangkal=tambah(Cc,arahD([0,K.leherY-K.dada,0]))
 const poros=tambah(pangkal,arahD([(p.kdx||0),-(K.leherY-K.kepalaY)+(p.kdy||0),3+(p.kdz||0)]))
 const R={K,p,proj,Pp,Cc,S,E,W,H,N,A,kaki,turun,arahP,arahD,pangkal,poros}
 for(const n of ['S','E','W','H','N','A'])R[n+'2']=R[n].map(proj)
 R.kepala={titik:proj(poros),miring:(p.miring||0)+.45*(p.croll||0)}
 R.badan=lengkungBadan(R)
 return R
}
// Baju mengikuti lengkung tulang belakang dan berputar seperti tabung saat badan menoleh.
function lengkungBadan(R){
 const {K,p,proj,Pp,Cc,arahP,arahD}=R,a=proj(Pp),b=proj(Cc)
 const up=(o,f)=>{const q=proj(tambah(o,f([0,-10,0])));const o2=proj(o);return [(q[0]-o2[0])/10,(q[1]-o2[1])/10]}
 const ua=up(Pp,arahP),ub=up(Cc,arahD),Lr=K.pel-K.dada,L=hypot(b[0]-a[0],b[1]-a[1])
 const napas=p.napas||0,kain=p.kain||0
 return (X,Y)=>{
  const s=(K.pel-Y)/Lr,t=halus(0,1,s)
  let x,y
  if(s<=0){x=a[0]+ua[0]*s*Lr;y=a[1]+ua[1]*s*Lr}
  else if(s>=1){x=b[0]+ub[0]*(s-1)*Lr;y=b[1]+ub[1]*(s-1)*Lr}
  else{
   const s2=s*s,s3=s2*s,h0=2*s3-3*s2+1,h1=s3-2*s2+s,h2=3*s2-2*s3,h3=s3-s2
   x=h0*a[0]+h1*ua[0]*L+h2*b[0]+h3*ub[0]*L;y=h0*a[1]+h1*ua[1]*L+h2*b[1]+h3*ub[1]*L
  }
  const psi=lerp(p.pyaw||0,p.cyaw||0,t),phi=lerp(p.prol||0,p.croll||0,t),k=lerp(a[2],b[2],t)
  // Badan dianggap tabung lonjong. Saat berputar bagian depan bergeser, tetapi tepinya tetap menjadi tepi.
  const u=X-TENGAH,rr=K.lebarBadan?K.lebarBadan(Y):58,f=max(-1,min(1,u/rr)),sn=sin(psi),cs=cos(psi),E=sqrt(rr*rr*cs*cs+K.tebal*K.tebal*sn*sn)
  const sudut=Math.asin(f)+atan2(K.tebal*sn,rr*cs)*sqrt(1-f*f)
  let v=E*sin(max(-PI/2,min(PI/2,sudut)))+(u-f*rr)
  v*=(1+.014*napas*t)*k
  const ayun=kain*halus(K.ujungBaju-75,K.ujungBaju,Y)
  return [x+v*cos(phi)+ayun,y+v*sin(phi)-1.5*napas*t]
 }
}
// Lengan baju: pangkalnya ikut badan, ujungnya ikut lengan atas.
export function lengkungLengan(R,j){
 const {K}=R,s=j?1:-1,sr=[TENGAH+s*K.bahuX,K.bahuY],er=[TENGAH+s*K.sikuR[0],K.sikuR[1]]
 const lr=hypot(er[0]-sr[0],er[1]-sr[1]),dr=[(er[0]-sr[0])/lr,(er[1]-sr[1])/lr]
 const S=R.S2[j],E=R.E2[j],l=hypot(E[0]-S[0],E[1]-S[1])||1
 const arah=atan2(E[0]-S[0],E[1]-S[1]),awal=atan2(dr[0],dr[1]),pj=max(.74,l/lr)
 // Yang dicampur adalah sudutnya, bukan letaknya, supaya kain bahu tidak terlipat saat lengan naik.
 return (X,Y)=>{
  const a=(X-sr[0])*dr[0]+(Y-sr[1])*dr[1],b=(X-sr[0])*-dr[1]+(Y-sr[1])*dr[0]
  const w=halus(K.sambung?.[0]??-16,K.sambung?.[1]??24,a),q=R.badan(X,Y),t=awal+(arah-awal)*w,d=[sin(t),cos(t)]
  const A=a>0?a*lerp(1,pj,w):a,k=S[2],m=[S[0]+d[0]*A-d[1]*b*k,S[1]+d[1]*A+d[0]*b*k],v=halus(-24,0,a)
  return [lerp(q[0],m[0],v),lerp(q[1],m[1],v)]
 }
}
// Celana: panggul, paha dan betis bercampur halus di sendi.
export function lengkungKaki(R,j){
 const {K}=R,s=j?1:-1,hr=[TENGAH+s*K.hipX,K.hipY],nr=[TENGAH+s*K.lututR[0],K.lututR[1]],ar=[TENGAH+s*K.mataR[0],K.mataR[1]]
 const ruas=(a,b,P,Q)=>{
  const lr=hypot(b[0]-a[0],b[1]-a[1]),dr=[(b[0]-a[0])/lr,(b[1]-a[1])/lr],l=hypot(Q[0]-P[0],Q[1]-P[1])||1,d=[(Q[0]-P[0])/l,(Q[1]-P[1])/l]
  return (X,Y)=>{const u=((X-a[0])*dr[0]+(Y-a[1])*dr[1])/lr,v=(X-a[0])*-dr[1]+(Y-a[1])*dr[0],k=lerp(P[2],Q[2],sat(u));return [P[0]+d[0]*u*l-d[1]*v*k,P[1]+d[1]*u*l+d[0]*v*k]}
 }
 const paha=ruas(hr,nr,R.H2[j],R.N2[j]),betis=ruas(nr,ar,R.N2[j],R.A2[j]),kain=(R.p.kainKaki||0)
 return (X,Y)=>{
  const q=R.badan(X,Y),a=paha(X,Y),b=betis(X,Y)
  const t1=halus(hr[1]-14,hr[1]+58,Y),t2=halus(nr[1]-42,nr[1]+42,Y)
  return [lerp(lerp(q[0],a[0],t1),b[0],t2)+kain*halus(nr[1],ar[1],Y),lerp(lerp(q[1],a[1],t1),b[1],t2)]
 }
}

const poli=(c,pts)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()}
const isi=(c,pts,w)=>{poli(c,pts);c.fillStyle=w;c.fill()}
const garisi=(c,pts,w,t)=>{poli(c,pts);c.strokeStyle=w;c.lineWidth=t;c.stroke()}
const goresan=(c,pts,w,t)=>{
 c.beginPath();c.moveTo(pts[0][0],pts[0][1])
 if(pts.length===2)c.lineTo(pts[1][0],pts[1][1])
 else{for(let i=1;i<pts.length-1;i++){const a=pts[i],b=i===pts.length-2?pts[i+1]:[(a[0]+pts[i+1][0])/2,(a[1]+pts[i+1][1])/2];c.quadraticCurveTo(a[0],a[1],b[0],b[1])}}
 c.strokeStyle=w;c.lineWidth=t;c.stroke()
}
// Tabung mulus di sepanjang garis tengah. Mengembalikan tepi kiri dan kanannya untuk bayangan.
function tabung(pts,jari){
 const n=pts.length,kiri=[],kanan=[],nor=[]
 for(let i=0;i<n;i++){
  const a=pts[max(0,i-1)],b=pts[min(n-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,r=jari[i]
  nor.push([nx,ny]);kiri.push([pts[i][0]+nx*r,pts[i][1]+ny*r]);kanan.push([pts[i][0]-nx*r,pts[i][1]-ny*r])
 }
 return {kiri,kanan,nor,pts,jari,bentuk:[...kiri,...kanan.slice().reverse()]}
}
// Cahaya datang dari kanan atas. Sisi yang membelakangi diberi pita bayangan.
const CAHAYA=[.88,-.47]
function pitaGelap(t,dari=0,ke=t.pts.length-1,lebar=.62){
 const luar=[],dalam=[]
 for(let i=dari;i<=ke;i++){
  const [nx,ny]=t.nor[i],s=nx*CAHAYA[0]+ny*CAHAYA[1],arah=s>0?-1:1,r=t.jari[i],m=min(1,abs(s)*1.5)
  luar.push([t.pts[i][0]+nx*r*arah,t.pts[i][1]+ny*r*arah]);dalam.push([t.pts[i][0]+nx*r*arah*(1-lebar*m),t.pts[i][1]+ny*r*arah*(1-lebar*m)])
 }
 return [...luar,...dalam.reverse()]
}
const LEMAS={h:.35,lipat:[.2,.28,.34,.4],jempol:.35,rentang:.12,tekuk:0,lipatJempol:.1}

// Lengan dan tangan digambar sebagai satu bentuk. Garis tepi dulu, lalu kulit di atasnya,
// jadi siku dan pergelangan tidak punya sambungan.
export function lengan(c,R,j,w,{mulai=0,teduh=0}={}){
 const {K}=R,S=R.S2[j],E=R.E2[j],W=R.W2[j],T={...LEMAS,...(j?R.p.tangan1:R.p.tangan0)},g=K.gemuk||1,uk=(K.tangan||1)*W[2]
 const dalam=j?-1:1,tebal=.9
 const dx=W[0]-E[0],dy=W[1]-E[1],l=hypot(dx,dy)||1,ruas=sat(l/(K.hasta*.55))
 let th=atan2(-dx,dy)
 // Saat lengan mengarah ke penonton arahnya di layar tidak jelas, jadi dicampur ke arah bawaan.
 if(T.arah!==undefined)th+=(((T.arah-th+PI*3)%(2*PI))-PI)*(1-ruas)
 // tegak = seberapa kuat telapak diarahkan ke atas, misalnya saat menolak atau menunjuk ke atas.
 let kePuncak=th+(T.tekuk||0);if(T.tegak){const a=((kePuncak%(2*PI))+2*PI)%(2*PI);kePuncak=a+(PI-a)*T.tegak}
 const thH=kePuncak
 const pendek=lerp(.55,1,sat(l/(K.hasta*.8)))
 const ax=[cos(thH),sin(thH)],ay=[-sin(thH),cos(thH)]
 const lok=(x,y)=>[W[0]+(ax[0]*x+ay[0]*y)*uk,W[1]+(ax[1]*x+ay[1]*y)*uk]
 // garis tengah
 const pts=[],r=[],B=K.jariLengan||[13.4,12.4,11.6,12.6,9.4,7.2]
 const A0=(p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)],a=A0(S,E,.70),b=A0(E,W,.30)
 for(let i=0;i<=5;i++){const t=i/5;pts.push(A0(S,a,t));r.push(lerp(B[0],B[1],t)*S[2])}
 for(let i=1;i<=9;i++){const t=i/9,u=1-t;pts.push([u*u*a[0]+2*u*t*E[0]+t*t*b[0],u*u*a[1]+2*u*t*E[1]+t*t*b[1]]);r.push((t<.5?lerp(B[1],B[2],t*2):lerp(B[2],B[3],t*2-1))*E[2])}
 const y1=9*pendek,w1=A0(b,W,.80),ujung=lok(0,y1)
 const hw=(K.telapak||10)*(.62+.38*abs(T.h))
 for(let i=1;i<=6;i++){const t=i/6;pts.push(A0(b,w1,t));r.push(lerp(B[3],B[4],Math.pow(t,1.15))*W[2])}
 for(let i=1;i<=7;i++){const t=i/7,u=1-t,q=t*t*(3-2*t);pts.push([u*u*w1[0]+2*u*t*W[0]+t*t*ujung[0],u*u*w1[1]+2*u*t*W[1]+t*t*ujung[1]]);r.push(t<.5?lerp(B[4],B[5],t*2)*W[2]:lerp(B[5]*W[2],hw*.94*uk,halus(0,1,t*2-1)))}
 const tb=tabung(pts.slice(mulai),r.slice(mulai))
 // telapak
 const h=T.h,sisi=dalam*h,lat=dalam*cos(thH)*sqrt(max(0,1-h*h)),y2=21*pendek
 const telapak=[lok(-hw*.93,y1-3),lok(-hw*1.02,y1+3),lok(-hw,y2-3),lok(-hw*.8,y2+.6),lok(0,y2+1.8),lok(hw*.8,y2+.6),lok(hw,y2-3),lok(hw*1.02,y1+3),lok(hw*.93,y1-3)]
 // jari
 const X=[7.2,2.5,-2.3,-6.8],Yk=[20,21.4,20.6,17.8],Lj=[19.5,21.8,20.2,15.6],Rj=[2.95,3.05,2.9,2.5].map(v=>v*(K.tebalJari||1)),sebar=[.17,.035,-.10,-.26]
 const jari=[0,1,2,3].map(i=>{
  const f=T.lipat[i],a0=sebar[i]*T.rentang*1.25,P=[]
  let x=X[i]*sisi*(hw/10),y=(Yk[i]-3)*pendek
  P.push(lok(x,y));y=Yk[i]*pendek;P.push(lok(x,y))
  const LL=Lj[i]*(K.panjangJari||1)
  ;[[.45,1.3],[.32,2.45],[.23,3.1]].forEach(([q,m])=>{
   const s=f*m,cs=cos(s)*pendek,sn=sin(s)
   x+=LL*q*(sin(a0)*sisi*abs(cos(s))+sn*lat);y+=LL*q*cos(a0)*cs
   P.push(lok(x,y))
  })
  return {P,r:Rj[i]*uk}
 })
 const tj=lerp(.25+.75*T.jempol,-.95,T.lipatJempol),j1=K.panjangJari||1
 const tx=sisi*5.6*(hw/10)+lat*2.4,jx=sisi
 const jempol={r:3.35*(K.tebalJari||1)*uk,P:[lok(tx*.7,4*pendek),lok(tx,8*pendek),lok(tx+10*j1*(sin(tj)*jx+.42*lat),(8+10*cos(tj))*pendek),lok(tx+j1*(10*(sin(tj)*jx+.42*lat)+8*(sin(tj-.35)*jx+.36*lat)),(8+10*cos(tj)+8*cos(tj-.35))*pendek)]}
 c.lineCap=c.lineJoin='round'
 // 1. garis tepi semua bagian
 const sisiGaris=q=>{c.beginPath();q.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.strokeStyle=w.garis;c.lineWidth=tebal*2;c.lineCap='butt';c.stroke();c.lineCap='round'}
 const tepi=()=>{sisiGaris(tb.kiri);sisiGaris(tb.kanan);garisi(c,telapak,w.garis,tebal*2);for(const f of [...jari,jempol])goresan(c,f.P,w.garis,2*f.r+2*tebal)}
 const satuJari=(f,awal=1.35)=>{
  const [p0,p1,p2]=f.P,m=[lerp(p1[0],p2[0],awal-1),lerp(p1[1],p2[1],awal-1)]
  goresan(c,[m,...f.P.slice(2)],w.garis,2*f.r+1.35*tebal)
  goresan(c,f.P,w.kulit,2*f.r)
  // sisi gelap tipis di tiap jari
  const q=f.P.slice(1).map(v=>[v[0]-CAHAYA[0]*f.r*.62,v[1]-CAHAYA[1]*f.r*.62])
  c.save();c.globalAlpha=.55;goresan(c,q,w.bayang,f.r*.62);c.restore()
 }
 const kulit=()=>{
  isi(c,tb.bentuk,w.kulit);isi(c,telapak,w.kulit)
  isi(c,pitaGelap(tb,0),w.bayang)
  if(teduh){const t=tabung(pts.slice(mulai,mulai+teduh+1),r.slice(mulai,mulai+teduh+1));isi(c,t.bentuk,w.bayang)}
 }
 tepi()
 const belakang=h>=0
 if(belakang){if(h>.8)satuJari(jempol);for(const i of [3,2,1,0])satuJari(jari[i],1.05);kulit();if(h<=.8)satuJari(jempol,1.5)}
 else{kulit();for(const i of [3,2,1,0])satuJari(jari[i],1.3);satuJari(jempol,1.45)}
 // lipatan kecil di siku
 {const e=pts[10];c.save();c.globalAlpha=.8;goresan(c,[[e[0]-2,e[1]-1],[e[0]+.5,e[1]+1.2],[e[0]+2.6,e[1]+.2]],w.lipatan,.6);c.restore()}
 return {th:thH,W}
}

function lambung(P){
 P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 const x=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),b=[],t=[]
 for(const p of P){while(b.length>1&&x(b.at(-2),b.at(-1),p)<=0)b.pop();b.push(p)}
 for(const p of P.reverse()){while(t.length>1&&x(t.at(-2),t.at(-1),p)<=0)t.pop();t.push(p)}
 return b.slice(0,-1).concat(t.slice(0,-1))
}
// Sepatu dibangun dari beberapa bola di sepanjang telapak, jadi benar dari depan maupun serong,
// saat tumit terangkat maupun saat jari terangkat.
export function sepatu(c,R,j,g){
 const f=R.kaki[j],A=R.A[j],u=R.K.ukSepatu||1,{line}=kit(c)
 const di=(x,y,z)=>R.proj(tambah(A,putarY(putarX([x*u,y*u,z*u],f.pitch),f.yaw)))
 const bola=(x,y,z,rx,ry=rx)=>{const [a,b,k]=di(x,y,z);return Array.from({length:28},(_,i)=>[a+rx*u*k*cos(i*PI/14),b+ry*u*k*sin(i*PI/14)])}
 const T=(LANTAI-R.K.mata)/u
 const sol=lambung([...bola(0,T-3.6,-11,11.8,3.6),...bola(0,T-3.6,20,13.9,3.6),...bola(0,T-3.6,30,12.6,3.6),...bola(0,T-3.6,37,9.4,3.6)])
 const n=g.rendah?.72:1
 const atas=lambung([...bola(0,T-42*n,-3,12.2,6),...bola(0,T-17,-10,11.4),...bola(0,T-22*n,12,12.4),...bola(0,T-12.5,22,13.6,10),...bola(0,T-10.2,35.5,10.3,8.2)])
 garisi(c,sol,ink,1.8);isi(c,sol,g.sol)
 garisi(c,atas,ink,1.8);isi(c,atas,g.warna)
 c.save();poli(c,atas);c.clip()
 // sisi gelap dan ujung sepatu
 const gl=lambung([...bola(-9,T-40*n,-3,6),...bola(-10,T-8,-8,6),...bola(-11,T-8,24,5)]);isi(c,gl,g.bayang)
 if(g.ujung){const q=lambung([...bola(0,T-8,31,11.5,6),...bola(0,T-7,40,9,6)]);garisi(c,q,ink,1);isi(c,q,g.ujung)}
 if(g.strip)for(const s of [-1,1]){const q=[di(s*11.5,T-30,0),di(s*13,T-24,10),di(s*13.6,T-12,22),di(s*13.6,T-9,14),di(s*12.8,T-18,4)];isi(c,q,g.strip)}
 if(g.bukaan){const q=lambung([...bola(0,T-42*n,-3,9.5,4),...bola(0,T-25*n,13,7.5,4.5)]);garisi(c,q,ink,1);isi(c,q,g.bukaan)}
 c.restore()
 if(g.tali)for(let i=0;i<4;i++){const t=i/3,y=lerp(T-37,T-26,t),z=lerp(10,24,t),p=di(-6.4,y+2.4,z),q=di(0,y,z+1.5),r=di(6.4,y+2.4,z);line('M'+p[0]+' '+p[1]+'Q'+q[0]+' '+q[1]+' '+r[0]+' '+r[1],g.tali,1.7)}
}
// Betis atau kaus kaki yang terlihat di atas sepatu.
export function betis(c,R,j,w,dari,r0,r1,lanjut=6){
 const N=R.N2[j],A=R.A2[j],p=[lerp(A[0],N[0],dari),lerp(A[1],N[1],dari)],q=[A[0],A[1]+lanjut]
 const pts=[],r=[]
 for(let i=0;i<=6;i++){const t=i/6;pts.push([lerp(p[0],q[0],t),lerp(p[1],q[1],t)]);r.push(lerp(r0,r1,t)*A[2])}
 const tb=tabung(pts,r);c.lineJoin='round'
 if(lanjut>6){
  // Kaki telanjang masuk ke sepatu. Bagian bawahnya tanpa garis supaya menyatu dengan punggung kaki.
  for(const t of [tb.kiri,tb.kanan]){c.beginPath();t.slice(0,-1).forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.strokeStyle=w.garis;c.lineWidth=1.8;c.stroke()}
 }else garisi(c,tb.bentuk,w.garis||ink,1.8)
 isi(c,tb.bentuk,w.kulit);isi(c,pitaGelap(tb),w.bayang)
}
export function leher(c,R,w,{lebar=[13.4,14.6],atas=0,bawah=0}={}){
 const {K}=R,h=R.kepala,b=R.badan(TENGAH-lebar[1],K.leherY+4+bawah),d=R.badan(TENGAH+lebar[1],K.leherY+4+bawah),m=R.badan(TENGAH,K.leherY+26+bawah)
 const cs=cos(h.miring),sn=sin(h.miring),t=(x,y)=>[h.titik[0]+(x*cs-y*sn),h.titik[1]+(x*sn+y*cs)],geser=(R.p.toleh||0)*3.4
 const a=t(-lebar[0]+geser,-12+atas),e=t(lebar[0]+geser,-12+atas),{shape,flat,clip}=kit(c)
 const d1='M'+a+' Q'+[(a[0]*.7+b[0]*.3+1.6),(a[1]*.35+b[1]*.65)]+' '+[b[0]-1,b[1]]+' L'+m+' L'+[d[0]+1,d[1]]+' Q'+[(e[0]*.7+d[0]*.3-1.6),(e[1]*.35+d[1]*.65)]+' '+e+'Z'
 shape(d1,w.kulit,w.garis,.9)
 // bayangan dagu jatuh di leher dan ikut menoleh
 const p=t(geser*2.4,13+atas+(R.p.angguk||0)*20),q=t(-22,-2+atas),r=t(24,-6+atas)
 clip(d1,()=>flat('M'+q+' Q'+p+' '+r+' L'+t(24,-24)+' L'+t(-24,-24)+'Z',w.gelap||w.bayang))
}
export {TENGAH,LANTAI,lentur,lambung,garisi,isi,goresan,poli,tambah}
