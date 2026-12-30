// Illustrated enamel counters for the midway. No external sprites or shared IDs.
export const stickers=['복숭아 꿀꿀이','리본 토끼','시루','용용이','관람차','팝콘','범퍼카','회전목마']
const ink='#472d47',rose='#ff7189',cream='#fff8df',gold='#ffc74e',blue='#57caca'
const path=(fill:string,d:string)=>'<path fill="'+fill+'" d="'+d+'"/>'
const dot=(x:number,y:number,r:number,fill:string,edge=false)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"'+(edge?'':' stroke="none"')+'/>'
function svg(art:string){
 return '<svg aria-hidden="true" viewBox="0 0 100 100" stroke="'+ink+'" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>'
}
const spark=path(gold,'M50 8Q55 44 88 49Q56 57 50 90Q42 55 11 49Q43 42 50 8Z')
const ribbon=path(rose,'M49 20C20-9 22 48 49 26C78 48 77-7 49 20Z')+dot(49,23,6,gold,true)
const cheeks=(y:number)=>dot(25,y,5,'#ff8d84')+dot(75,y,5,'#ff8d84')
const eyes=(y:number)=>[31,69].map(x=>dot(x,y,5,ink)+dot(x-1,y-1,1.6,'white')).join('')
const mascots=[
 path('#ffb4ac','M14 49Q4 8 19 16L35 27Q50 22 65 27L84 16Q95 15 86 49C100 72 77 88 51 88S1 76 14 49Z')+
 path(rose,'M21 36l-2-9 8 5M72 33l8-6-1 9')+eyes(52)+cheeks(63)+
 path('#ff8693','M34 68C34 52 66 52 66 68S34 82 34 68Z')+dot(44,66,3,ink)+dot(56,66,3,ink)+
 path('#79c989','M48 23Q34 24 32 10Q48 7 51 21Q56 7 68 12Q63 23 48 23Z'),
 path(cream,'M29 39C-4 0 44-7 44 34L56 34C60-12 103 3 72 39C106 64 82 91 50 89C17 91-3 64 29 39Z')+
 path('none','M26 15l8 14M74 15l-9 14M42 68q4 7 8 0q5 7 9 0')+eyes(58)+cheeks(68)+
 '<g transform="translate(17 16) rotate(12 49 23) scale(.84)">'+ribbon+'</g>',
 path('#efa248','M18 54C8 44 12 11 24 10Q44 5 47 26L56 25C60 9 71 6 80 14C96 25 87 47 84 52Q97 88 50 89Q5 89 18 54Z')+
 path('#9b583d','M23 35Q15 16 26 19Q35 20 34 31M66 31Q73 12 80 22L79 37')+
 path(cream,'M23 72Q24 55 50 57T78 72Q62 88 37 82Z')+eyes(51)+cheeks(60)+
 path(ink,'M44 59Q50 55 56 59Q51 70 44 59Z')+path(rose,'M43 72Q50 69 57 72Q53 89 46 82Z')+path('none','M37 69Q44 76 50 65Q57 76 63 69'),
 path(gold,'M25 41L18 10L46 29M59 30L79 10L76 44')+
 path('#4dbfad','M22 64Q5 60 5 40L22 42Q30 13 65 24Q78 28 80 40L94 35Q95 53 79 62Q87 85 50 87Q14 85 22 64Z')+
 path(gold,'M40 28L52 11L60 29Z')+eyes(48)+cheeks(60)+
 path('#b7e567','M21 70Q20 55 51 56T80 70Q77 88 51 88Q22 88 21 70Z')+dot(34,66,3,ink)+dot(65,66,3,ink)+
 path('none','M43 77q9 5 15-1'),
 dot(50,43,32,'#fdeebb',true)+path('none','M50 13V75M23 27L78 59M78 27L23 59')+
 path(blue,'M24 89L50 42L76 89Z')+path(cream,'M43 88L50 68L57 88')+path('none','M17 89H83')+
 [[50,12],[21,28],[79,28],[21,61],[79,61],[50,75]].map(([x,y],i)=>dot(x!,y!,9,[rose,blue,gold][i%3]!,true)).join('')+dot(50,43,9,gold,true),
 path(gold,'M16 51Q3 35 17 32Q10 15 32 18Q42 2 55 16Q75 5 78 25Q97 27 84 51Z')+
 path(cream,'M17 42Q17 26 32 31Q40 17 52 31Q66 18 74 32Q86 30 86 43L68 62H24Z')+
 path(rose,'M14 41H86L75 89H25Z')+path(cream,'M32 42L38 88H48L46 42M54 42L52 88H62L69 42')+dot(50,64,16,gold,true)+
 path('none','M44 64q6 8 12 0')+dot(44,59,2,ink)+dot(56,59,2,ink),
 path('none','M27 52L18 15')+path(gold,'M18 14L38 17L21 28Z')+
 path(blue,'M14 61Q12 30 34 42L46 55H63Q74 35 87 57L91 67H12Z')+path('none','M60 58L54 41M46 45L63 37')+
 dot(75,56,5,cream,true)+path(ink,'M12 67H89Q100 75 89 81H12Q2 75 12 67Z')+
 path(rose,'M10 65H90Q99 69 91 74H10Q1 69 10 65Z')+path(cream,'M27 49l2 4 5 1-4 3 1 5-5-3-5 2 2-5-3-4 5 1Z'),
 path('none','M61 9V91')+path(gold,'M50 22Q82 11 87 45L78 44Q79 57 69 62L54 42Z')+
 path(cream,'M20 40L37 28L39 13L51 24Q68 22 66 49L80 62L71 80L62 68L52 70L35 87L26 82L40 60L42 50Q23 65 15 54Q11 46 20 40Z')+
 path(rose,'M46 54Q60 62 69 52L65 67L52 69Z')+path('#ca87e4','M39 30Q55 10 62 29Q62 34 47 29Q42 38 30 34Z')+
 dot(36,39,3,ink)+dot(21,47,2,ink)+path('none','M25 55L36 45M45 89H80')
]
// Our own faces take over the counters once their pictures have arrived.
let ours:readonly {name:string,href:string}[]=[]
export const wearFaces=(faces:typeof ours)=>{ours=faces}
export const portrait=(index:number)=>ours[index]?'<svg aria-hidden="true" viewBox="0 0 100 100"><image href="'+ours[index]!.href+'" width="100" height="100"/></svg>':svg(mascots[index]!)
export const sticker=(index:number)=>ours[index]?.name??stickers[index]!
export const cardBack=svg('<g stroke="#ffdf98" fill="none" stroke-width="3"><path d="M10 24V12H22M78 12H90V24M10 76V88H22M78 88H90V76"/><path d="M50 10 84 50 50 90 16 50Z"/></g>'+
 '<g transform="translate(10 10) scale(.8)">'+spark+'</g>'+dot(50,49,6,cream))
const pips=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]]
export function dice(n:number){
 return svg(path('#edb979','M8 24Q8 14 22 14H78Q92 14 92 24V78Q92 93 78 93H22Q8 93 8 78Z')+
 path(cream,'M8 23Q8 8 24 8H76Q92 8 92 23V67Q92 82 76 82H24Q8 82 8 67Z')+
 pips[n-1]!.map(k=>dot(29+k%3*21,25+Math.floor(k/3)*20,n===1?11:7,n===1?rose:ink)).join(''))
}
export const cover=()=>({
 cards:svg('<g transform="rotate(-13 40 60)">'+path(cream,'M17 20H50Q56 20 56 26V80Q56 86 50 86H17Q11 86 11 80V26Q11 20 17 20Z')+path(rose,'M33 65C18 52 20 38 33 46C47 38 49 52 33 65Z')+'</g><g transform="rotate(11 64 56)">'+path('#5fae83','M48 15H82Q88 15 88 21V76Q88 82 82 82H48Q42 82 42 76V21Q42 15 48 15Z')+path(gold,'M65 32L70 43 82 44 73 52 76 64 65 58 54 64 57 52 48 44 60 43Z')+'</g>'),
 strategy:svg('<path fill="#f0c070" d="M8 20H92V88H8Z"/><path fill="none" stroke-width="2" d="M8 43H92M8 65H92M36 20V88M64 20V88"/><path fill="'+cream+'" d="M24 45H44L52 53V71L44 79H24L16 71V53Z"/><text x="34" y="71" text-anchor="middle" font-size="25" fill="#1d7a4c" stroke="none" font-family="Jua,sans-serif">초</text>'+path('#6b4a7c','M60 72L65 48H77L82 72Z')+dot(71,38,12,'#6b4a7c',true)+path('#6b4a7c','M56 71H86V81H56Z')),
 memory:'<span class="fa-pair">'+portrait(1)+portrait(0)+'</span>',
 race:'<span class="fa-rally">'+svg(mascots[6]!)+dice(5)+'</span>',
 four:'<span class="fa-line">'+svg(path('#9875c9','M7 24Q7 14 17 14H83Q93 14 93 24V80H7Z')+
 Array.from({length:12},(_,i)=>dot(20+i%4*20,28+Math.floor(i/4)*20,8,i<4?'#573b79':i===5||i===7?blue:gold,true)).join('')+
 path(rose,'M5 78H95V88H5Z'))+'</span>'
})
