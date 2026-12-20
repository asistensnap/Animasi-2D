const svg=(s,w=1600,h=900)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+s+'</svg>'
const reps=(count,f)=>Array.from({length:count},(_,i)=>f(i)).join('')
const tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 210L-16 91 -77 32 -14 68 -9 -5 10 35 63 -15 12 72 23 210" fill="#674b44"/>${reps(19,i=>{
const a=i*2.39,r=29*Math.sqrt(i)
return '<circle cx="'+Math.cos(a)*r+'" cy="'+(Math.sin(a)*r*.6-32)+'" r="'+(38+i%4*7)+'" fill="'+['#427566','#63915e','#7caa62','#a0be63'][i%4]+'"/>'})}</g>`
const roof=(x,y,w)=>`<g transform="translate(${x} ${y})"><path fill="#80493d" d="M0 93H${w}V111H0Z"/><path d="M65 0H${w-54}L${w} 94H0Z" fill="#c86d49"/>${reps(4,i=>'<path d="M'+(54-i*15)+' '+(20+i*23)+'H'+(w-43+i*14)+'" stroke="#8f453b" stroke-width="4"/>')}${reps(Math.floor((w-133)/22),i=>'<path d="M'+(68+i*22)+' 3l-28 88" stroke="#ef9b66" stroke-width="5"/>')}</g>`
const pane=(x,y)=>`<g transform="translate(${x} ${y})"><rect width="122" height="146" rx="4" fill="#ffe8bd"/><rect x="7" y="7" width="108" height="129" fill="#36585b"/><path d="M10 128V89L94 9H110V43L31 128Z" fill="#598583"/><path d="M60 0V145M0 52H119" stroke="#f1cfa0" stroke-width="8"/></g>`
const plant=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${reps(12,i=>'<path transform="rotate('+(i*12-68)+')" d="M0 0Q-64 -103 5 -'+(116+40*(i%3))+'Q39 -76 0 0" fill="'+['#28554f','#427361','#739455'][i%3]+'"/>')}<path d="M-64 0H64L52 96H-52Z" fill="#975644"/><path d="M-71 0H71V22H-71Z" fill="#bf7951"/></g>`
export const locationArt={
 bg_far:svg(`<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#74bbcf"/><stop offset=".68" stop-color="#ffebc9"/></linearGradient></defs><rect width="1600" height="900" fill="url(#s)"/><path fill="#99bdb1" d="M0 450Q287 249 573 368Q881 169 1311 387L1600 299V730H0Z"/>${reps(22,i=>'<rect fill="#91aca3" x="'+i*76+'" y="'+(318+Math.sin(i*14)*56)+'" width="86" height="355"/>')}${tree(623,374,.83)}${tree(1025,382,1.1)}<path fill="none" stroke="#4f6061" stroke-width="3" d="M-50 74 Q680 331 1650 128M-50 88Q720 360 1650 135M0 71Q957 297 1650 30"/>`),
 bg_parallax:svg(`<g fill="#fff9e9" opacity=".88">${[129,746,1326].map((x,i)=>'<path transform="translate('+x+' '+(90+i%2*65)+')" d="M0 0Q37 -23 72 -22 Q113 -110 172 -43 Q227 -61 237 -20 Q278 -19 306 0Z"/>').join('')}</g>`),
 bg_mid:svg(`<rect y="547" width="1600" height="353" fill="#d3b994"/><path fill="#e6cda6" d="M752 536H935L1563 900H169Z"/><path fill="#ae987f" d="M0 640L579 585 219 799 0 817ZM1600 891L1283 687 1534 661Z"/><path stroke="#bd9f80" stroke-width="3" fill="none" d="M442 817L1441 790 M622 683L1176 667 M828 624L813 680 M1067 800l54 99"/><rect x="438" y="310" width="297" height="293" fill="#d6aa79"/>${roof(401,243,351)}${pane(563,392)}
 <rect x="960" y="343" width="398" height="276" fill="#8db7a4"/>${roof(926,250,454)}${pane(1003,383)}
 <path fill="#fff0c6" d="M0 240H501V625L0 714Z"/><path fill="#60988a" d="M0 582L501 525V630L0 714Z"/>${roof(-69,145,634)}
 <path fill="#3c4446" d="M159 328H449V541L159 571Z"/><rect x="163" y="378" width="272" height="81" fill="#815d47"/>${reps(12,i=>'<rect x="'+(172+i*21)+'" y="'+(394+6*(i%3))+'" width="16" height="38" rx="3" fill="'+['#dc7d43','#e1bc62','#67938b','#c96250'][i%4]+'"/>')}
 <path fill="#ac6c48" d="M141 518L478 503V536L141 565Z"/><rect x="143" y="258" width="350" height="64" rx="6" fill="#286760" stroke="#efcd92" stroke-width="6"/><text x="318" y="301" text-anchor="middle" font-family="Arial,sans-serif" font-size="34" font-weight="bold" letter-spacing="5" fill="#ffeac3">WARUNG</text>
 ${reps(12,i=>'<path transform="translate('+(137+i*30)+' 323)" d="M0 0h30l-7 39q-16 21 -30 0Z" fill="'+(i%2?'#f7e4b6':'#cb6449')+'"/>')}
 <path fill="#d88f65" d="M1125 233H1600V719L1125 627Z"/>${roof(1070,137,624)}${pane(1189,345)}${pane(1359,345)}
 <path fill="#ffe1af" d="M1110 566L1600 618V733L1110 641Z"/><path fill="#a06d54" d="M1104 553L1600 605V629L1104 571Z"/>
 ${tree(1430,371,1.38)}${tree(78,334,1.25)}${plant(1105,570,.74)}${plant(498,562,.75)}${plant(191,613,.86)}
 <g fill="#90674e"><rect x="536" y="128" width="14" height="476"/><rect x="503" y="157" width="78" height="10"/></g><path d="M0 41Q201 167 541 158Q868 312 1600 74 M0 65Q295 180 541 163Q859 352 1600 105" stroke="#493b3b" stroke-width="3" fill="none"/>`),
 bg_front:svg(`<path d="M0 755L320 854 568 900H0ZM1600 740L1132 900H1600Z" fill="#425653" opacity=".44"/>${plant(194,819,1.6)}${plant(1454,799,1.75)}<path d="M104 0H161L175 900H111Z" fill="#473b3e"/><path d="M160 0L175 900" stroke="#a47459" stroke-width="10"/>${tree(1512,4,1.42)}`)}
const fx=s=>svg('<g stroke="#43283e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+s+'</g>',100,100)
export const props={
 sweat:fx('<path fill="#75d9ec" d="M55 8Q76 43 76 61A25 25 0 1 1 26 61Q26 42 55 8Z"/><path stroke="white" stroke-width="7" fill="none" d="M38 60q-3 8 5 12"/>'),
 anger:fx('<path d="M38 12Q40 39 12 37L15 50Q54 49 51 9ZM63 10Q61 39 89 35L91 49Q53 52 52 15ZM13 60Q39 55 39 87L51 85Q52 49 11 49ZM63 88Q63 60 89 60L90 49Q53 47 51 90Z" fill="#f35751"/>'),
 shock:fx('<path d="M30 10 L69 8 57 61 40 61Z" fill="#ffcf45"/><circle cx="48" cy="80" r="10" fill="#ffcf45"/>'),
 bubble_laugh:fx('<path d="M23 70Q3 63 11 33 Q19 6 64 13 Q99 18 89 51 Q82 78 46 73L19 88Z" fill="#fff8dc"/><path d="M26 43q8 -17 17 -1M58 42q8 -17 17 0M41 54q10 12 18 -1" fill="none"/>')}
