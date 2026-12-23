// Letak berdiri di tiap lokasi. Lantai dihitung sebagai bidang datar yang benar:
// h = garis cakrawala, H = tinggi kamera dari lantai (satuan tubuh tokoh), F = panjang lensa.
export const F=1100
export const tempat={
 gang:  {bg:'street',h:348,H:406,dua:[[492,606],[782,600]],tiga:[[384,604],[640,594],[892,602]]},
 pantai:{bg:'sea',   h:457,H:260,dua:[[486,634],[792,628]],tiga:[[374,632],[640,625],[904,631]]},
 atap:  {bg:'roof',  h:457,H:260,dua:[[486,634],[792,628]],tiga:[[374,632],[640,625],[904,631]]},
 kantin:{bg:'kantin',h:279,H:530,dua:[[392,650],[676,644]],tiga:[[300,648],[560,638],[820,646]]}
}
// Titik lantai di layar menjadi titik di dunia (X ke kanan, D jauh dari kamera), dan sebaliknya.
export const keDunia=(lokasi,x,lantai)=>{const T=tempat[lokasi],z=(lantai-T.h)/T.H;return {X:(x-640)/z,D:F/z}}
export const keLayar=(lokasi,{X,D})=>{const T=tempat[lokasi],z=F/D;return {x:640+X*z,lantai:T.h+T.H*z,z}}
export function letak(lokasi,anggota,i){
 const T=tempat[lokasi],n=Math.max(0,anggota.indexOf(i))
 if(anggota.length<2)return keDunia(lokasi,...T.dua[0].map((v,k)=>k?v:v+110))
 return keDunia(lokasi,...(anggota.length===2?T.dua[n]:T.tiga[n]))
}
