// Faces of the sketched island residents, drawn from the owner's sheets
// (references/characters/{lava-ice,desert-amazon}-residents-sketch.webp). Face UV space:
// the origin is the middle of the face, eyes sit near (±96, 15).
export type FolkFace='grit'|'siren'|'grin'|'worry'|'serene'|'cheer'|'growl'|'sage'
 |'drowsy'|'hooray'|'sparkle'|'reader'|'wistful'|'whistle'|'warden'|'brawn'

export function drawFolkFace(p:CanvasRenderingContext2D,face:FolkFace,blink:boolean,speaking:boolean){
 const ink='#22181d',light='#fffdf8',teeth='#fffaf0'
 const stroke=(d:string,w:number,c=ink)=>{p.strokeStyle=c;p.lineWidth=w;p.stroke(new Path2D(d))}
 const fill=(d:string,c=ink)=>{p.fillStyle=c;p.fill(new Path2D(d))}
 const dot=(x:number,y:number,w:number,h:number,c:string,r=0)=>{p.fillStyle=c;p.beginPath();p.ellipse(x,y,w,h,r,0,Math.PI*2);p.fill()}
 p.lineCap='round';p.lineJoin='round'
 const sides=(draw:(side:number)=>void)=>{for(const side of [-1,1]){p.save();p.scale(side,1);draw(side);p.restore()}}
 // Gritted teeth: a rounded box split by short vertical lines.
 function gritted(w:number,h:number,y:number,lines:number){
  const d=`M${-w} ${y}Q${-w} ${y-h} 0 ${y-h}Q${w} ${y-h} ${w} ${y}Q${w} ${y+h} 0 ${y+h}Q${-w} ${y+h} ${-w} ${y}Z`
  fill(d,teeth);stroke(d,6)
  stroke(`M${-w+8} ${y}L${w-8} ${y}`,4)
  for(let i=1;i<lines;i++){const x=-w+2*w*i/lines;stroke(`M${x} ${y-h*.7}L${x} ${y+h*.7}`,4)}
 }
 function speech(w=26){dot(0,82,w,19,ink);dot(0,88,w*.7,8,'#ff9697')}
 switch(face){
  case 'grit':{
   // 재리: scowling brows, small round eyes, a red flush across the nose.
   p.fillStyle='#ef6b56';p.globalAlpha=.75
   for(let i=-3;i<=3;i++)p.fillRect(i*15-5,22,8,26)
   p.globalAlpha=1
   sides(()=>{
    stroke('M40 -24L110 -50',9)
    if(blink)stroke('M70 0Q92 -10 112 0',7)
    else{dot(92,5,15,17,ink);dot(87,-1,5,5,light)}
   })
   if(speaking)speech(34);else gritted(64,26,84,5)
   break
  }
  case 'siren':{
   // 홍옥: heavy lids with red shadow, long lashes, red lips.
   sides(()=>{
    p.globalAlpha=.85;dot(94,-14,46,17,'#e4573f',-.12);p.globalAlpha=1
    stroke('M44 -44Q90 -58 130 -40',6)
    if(blink)stroke('M54 4Q94 18 132 2M118 6l12 10M104 10l6 12',6)
    else{
     fill('M56 2Q92 -20 132 -2Q120 22 94 22Q66 22 56 2Z')
     stroke('M52 -4Q92 -24 136 -6M128 -8l14 -10M116 -14l8 -14',6)
     dot(86,4,8,6,light)
    }
    dot(112,44,16,9,'#f7a18f')
   })
   stroke('M-6 34Q0 44 8 36',4)
   if(speaking){dot(0,86,24,18,'#c9283c');dot(0,90,14,7,'#ff9da0')}
   else{fill('M-30 82Q-14 70 0 77Q14 70 30 82Q14 96 0 95Q-14 96 -30 82Z','#d42a3d');stroke('M-28 82Q0 88 28 82',3,'#8f1626')}
   break
  }
  case 'grin':{
   // 불티: squeezed "> <" eyes and a huge toothy grin.
   sides(()=>{
    stroke('M50 -6L118 -16M54 14L120 8',9)
    dot(126,44,15,10,'#f59b85')
   })
   if(speaking)speech(40);else{
    const d='M-74 60Q0 50 74 60Q70 118 0 120Q-70 118 -74 60Z'
    fill(d,teeth);stroke(d,7)
    stroke('M-62 84Q0 94 62 84',4)
    for(const x of [-34,-12,12,34])stroke(`M${x} 66L${x} 108`,4)
   }
   break
  }
  case 'worry':{
   // 탄이: brows tilted up in the middle, rosy cheeks, a drooping moustache.
   sides(()=>{
    stroke('M46 -52Q76 -46 106 -30',8)
    if(blink)stroke('M72 2Q92 -6 110 2',6);else{dot(90,4,13,15,ink);dot(86,-1,4,4,light)}
    dot(128,48,30,22,'#f2786b')
   })
   fill('M0 52Q-26 40 -66 62Q-82 74 -70 90Q-50 68 -20 72Q-6 70 0 64Q6 70 20 72Q50 68 70 90Q82 74 66 62Q26 40 0 52Z','#3b2a2a')
   if(speaking)speech(20);else stroke('M-20 104Q0 96 20 104',6)
   break
  }
  case 'serene':{
   // 서리: closed, contented eyes with lashes and a calm open smile.
   sides(()=>{
    stroke('M50 -38Q88 -52 124 -38',6)
    fill('M54 4Q92 -20 132 2Q126 14 92 14Q62 14 54 4Z')
    stroke('M124 0l16 -12M112 -6l10 -14',5)
    dot(122,46,22,12,'#f3a8b2')
   })
   stroke('M-2 30Q-8 40 2 44',4)
   if(speaking&&!blink)speech(22);else{
    fill('M-28 74Q0 88 28 74Q22 98 0 99Q-22 98 -28 74Z','#fff');stroke('M-30 74Q0 86 30 74Q22 100 0 101Q-22 100 -30 74Z',5)
   }
   break
  }
  case 'cheer':{
   // 눈비: round black eyes and a wide open, happy mouth.
   sides(()=>{
    if(blink)stroke('M64 6Q90 -12 116 6',7)
    else{dot(90,6,20,14,ink,.25);dot(84,1,6,5,light)}
    dot(122,46,18,11,'#f6a4a0')
   })
   const m='M-30 62Q0 58 30 62Q30 118 0 120Q-30 118 -30 62Z'
   fill(m,'#3a1f26');stroke(m,6);dot(0,106,16,9,'#ff8f96')
   break
  }
  case 'growl':{
   // 겨울: squinting lines, angry brows and bared teeth.
   sides(()=>{
    stroke('M40 -26L112 -48',9)
    stroke('M52 -2L116 -4M56 16L114 12',8)
   })
   if(speaking)speech(36);else gritted(62,22,104,6)
   // A bristling zigzag moustache over the teeth.
   fill('M-92 84L-84 44L-70 66L-58 34L-44 58L-30 30L-15 54L0 28L15 54L30 30L44 58L58 34L70 66L84 44L92 84Q46 62 0 70Q-46 62 -92 84Z','#3a2a22')
   break
  }
  case 'sage':{
   // 빙수: three-line closed eyes; the beard mesh covers the mouth.
   sides(()=>{
    for(const [i,y] of [-10,4,18].entries())stroke(`M${56+i*4} ${y}L${116-i*6} ${y+2}`,6)
    stroke('M60 -36Q90 -46 120 -38',7,'#e9e5dc')
   })
   stroke('M-14 -112L14 -104L-14 -94L14 -84L-12 -74',5)
   if(speaking)dot(0,70,12,10,ink)
   break
  }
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
