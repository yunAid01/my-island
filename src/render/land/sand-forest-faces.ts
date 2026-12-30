import type {FolkFace} from '../people/island-folk-faces.ts'
type Ink={ink:string,light:string,teeth:string,stroke:(d:string,w:number,c?:string)=>void,fill:(d:string,c?:string)=>void,dot:(x:number,y:number,w:number,h:number,c:string,r?:number)=>void,sides:(draw:(side:number)=>void)=>void,speech:(w?:number)=>void}
export function drawSandForestFace(face:FolkFace,blink:boolean,speaking:boolean,{ink,light,teeth,stroke,fill,dot,sides,speech}:Ink){
 switch(face){
  case 'drowsy':{
   // 해솔: eyes half shut under flat lids, a tiny nose, a level mouth.
   sides(side=>{
    stroke(side<0?'M70 -46Q92 -52 112 -40':'M62 -34Q88 -44 116 -44',6)
    if(blink)stroke('M66 8L122 8',7)
    else{fill('M66 0L122 0Q122 22 94 22Q66 22 66 0Z');stroke('M58 -2L130 -2',8);stroke('M72 13L116 13',3,'#5d4a4c')}
   })
   stroke('M-10 46Q0 32 10 46',5)
   if(speaking)speech(20);else stroke('M-48 88Q0 84 48 86',7)
   break
  }
  case 'hooray':{
   // 오아: dot eyes set wide, lifted brows, a mouth open in a cheer.
   sides(()=>{
    stroke('M88 -40Q108 -48 126 -38',6)
    if(blink)stroke('M90 4Q108 -8 124 4',7);else{dot(108,4,12,14,ink);dot(104,-1,4,4,light)}
    dot(142,46,20,12,'#f6a07f')
   })
   const m='M-40 34Q0 28 40 34Q38 112 0 112Q-38 112 -40 34Z'
   fill(m,'#4a2226');stroke(m,7);dot(0,94,22,13,'#ff8f8a')
   break
  }
  case 'sparkle':{
   // 여울: huge glittering eyes and an open, delighted smile.
   sides(()=>{
    if(blink)stroke('M54 6Q92 -22 128 6M124 2l12 -8',7)
    else{
     dot(92,2,36,46,ink);dot(92,10,27,33,'#8a4d2b');dot(92,18,20,20,'#d98b4a')
     dot(80,-16,13,15,light);dot(105,18,8,9,light);dot(82,24,5,5,light)
     stroke('M52 -22Q90 -62 130 -24M128 -26l14 -9M118 -36l10 -14',7)
    }
    dot(128,62,20,11,'#f59c86')
   })
   const m='M-30 64Q0 58 30 64Q22 116 0 116Q-22 116 -30 64Z'
   fill(m,'#5a2329');stroke(m,6);dot(0,102,13,9,'#ff959a')
   break
  }
  case 'reader':{
   // 노을비: brows knitted over the page, mouth pushed to one side.
   sides(()=>{
    stroke('M56 -26L118 -52',9)
    if(blink)stroke('M80 6Q96 -4 112 6',6);else{dot(96,4,14,15,ink);dot(91,-1,4,4,light)}
    dot(136,50,22,14,'#f3a889')
   })
   if(speaking)speech(20);else{stroke('M-34 92Q-6 58 34 82',7);stroke('M42 62Q28 72 42 82Q30 92 42 102',6)}
   break
  }
  case 'wistful':{
   // 나비: big dark eyes, drooping brows and a small frown.
   sides(()=>{
    stroke('M56 -46Q90 -52 126 -26',6)
    if(blink)stroke('M64 8Q92 20 120 8',7)
    else{dot(92,4,29,33,ink);dot(92,14,20,19,'#5a4238');dot(81,-9,9,10,light);dot(103,16,5,6,light);stroke('M58 -20Q92 -42 126 -16',7)}
   })
   stroke('M4 32Q-10 48 -8 52L2 54',4)
   if(speaking)speech(18);else stroke('M-28 98Q0 80 28 98',6)
   break
  }
  case 'whistle':{
   // 초록: wide bright eyes and lips puckered in a tune.
   sides(()=>{
    stroke('M72 -40Q100 -52 134 -38',6)
    if(blink)stroke('M78 6Q104 -10 130 6',7)
    else{dot(104,2,28,31,ink);dot(104,13,19,17,'#4d6b43');dot(94,-9,9,10,light);dot(114,14,5,6,light);stroke('M74 -18Q104 -42 136 -16',6)}
    dot(138,50,18,10,'#f4a58c')
   })
   if(speaking)speech(16);else{dot(20,76,15,17,'#e78b7c');dot(23,76,6,8,'#6b2a2d');stroke('M6 60Q28 58 22 74Q34 80 12 94',5)}
   break
  }
  case 'warden':{
   // 라임: clear green eyes with a rim of lashes, dark green lips.
   sides(()=>{
    stroke('M56 -50Q92 -62 128 -46',5,'#2d6a40')
    if(blink)stroke('M58 6Q92 22 126 6',7,'#205233')
    else{
     dot(92,2,33,39,'#205233');dot(92,5,27,32,'#46a763');dot(92,8,14,17,'#17402a')
     dot(81,-12,10,11,light);dot(104,18,6,7,'#d5f3cf')
     stroke('M54 -20Q92 -56 130 -20M130 -20l12 -6',6,'#1c4a2e')
    }
   })
   stroke('M-3 44Q2 52 8 46',4)
   if(speaking){dot(0,92,20,16,'#1f6b43');dot(0,94,11,7,'#0f3322')}
   else{fill('M-26 92Q-12 78 0 86Q12 78 26 92Q12 108 0 107Q-12 108 -26 92Z','#1f6b43');stroke('M-24 92Q0 98 24 92',3,'#0f3322')}
   break
  }
  case 'brawn':{
   // 두리: eyes squeezed into bars, one brow cocked, all teeth.
   sides(()=>{
    stroke('M50 -30L112 -46',9,'#1d5a38')
    for(const [i,y] of [-10,2,14].entries())stroke(`M${54+i*3} ${y}L${116-i*4} ${y-3}`,7)
    dot(134,46,18,12,'#ef9a78')
   })
   if(speaking)speech(38);else{
    const d='M-60 70Q10 70 72 40Q84 104 34 118Q-34 122 -60 70Z'
    fill(d,teeth);stroke(d,7);stroke('M-46 90Q20 94 76 70',4)
    for(const [x,a,b] of [[-26,74,110],[4,70,119],[34,62,116]])stroke(`M${x} ${a}L${x!+2} ${b}`,4)
   }
   break
  }
 }
}
