import type {Region} from '../world/terrain.ts'

// The pole is on the right edge of the UV map when seen from the dock.
export function drawFlag(c:CanvasRenderingContext2D,id:Exclude<Region,'home'>){
 const white='#fffdf3',gold='#ffca42'
 function band(color:string,y=0,h=600){
  c.fillStyle=color;c.fillRect(0,y,900,h)
 }
 function disc(color:string,x:number,y:number,r:number){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
 }
 function polygon(color:string,...points:number[]){
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i]!,points[i+1]!)
  c.closePath();c.fill()
 }
 function star(color:string,x:number,y:number,n:number,r:number,inner:number){
  const points:number[]=[]
  for(let i=0;i<2*n;i++){
   const a=Math.PI*i/n,d=i%2?inner:r
   points.push(x+d*Math.sin(a),y-d*Math.cos(a))
  }
  polygon(color,...points)
 }
 switch(id){
  case 'lava':{
   const basalt='#251f32'
   band('#d53330')
   disc(gold,450,234,149)
   polygon(basalt,0,510,150,445,381,244,519,244,750,445,900,510,900,600,0,600)
   polygon(gold,389,240,511,240,444,349,505,349,360,534,436,380,383,380,441,283)
   break
  }
  case 'sky':{
   band('#339ed2');band('#1565a0',488,112)
   disc(gold,450,237,120)
   for(const s of [-1,1]){
    c.save();c.translate(450,0);c.scale(s,1)
    for(let i=0;i<3;i++){
     const y=167+84*i,x=377-74*i
     polygon(white,0,360+i*42,x,y,x-51,y+82,0,402+i*42)
    }
    c.restore()
   }
   break
  }
  case 'ice':{
   const navy='#133873'
   band('#74d9ef');band(white,223,154)
   c.fillRect(494,0,154,600)
   band(navy,259,82);c.fillRect(530,0,82,600)
   disc(white,571,300,147);disc(navy,571,300,128)
   star(white,571,300,8,110,46)
   break
  }
  case 'amazon':{
   band('#006648')
   polygon('#8cca48',0,0,791,0,0,509)
   polygon(white,0,402,656,0,900,0,900,198,244,600,0,600)
   polygon('#008eb3',0,462,755,0,900,0,900,138,145,600,0,600)
   polygon('#006648',277,300,450,151,623,300,450,449)
   c.fillStyle=gold;c.beginPath();c.moveTo(392,370)
   c.quadraticCurveTo(335,239,524,222);c.quadraticCurveTo(540,397,419,371)
   c.lineTo(487,267);c.closePath();c.fill()
   break
  }
  case 'deep':{
   band('#17215a')
   disc('#ffdfac',450,215,116)
   for(const [y,color] of [[324,'#20b4be'],[408,white],[492,'#3357a1']] as const){
    c.beginPath();c.moveTo(0,y)
    for(let i=0;i<3;i++)c.bezierCurveTo(300*i+98,y-125,300*i+202,y+125,300*i+300,y)
    c.lineTo(900,600);c.lineTo(0,600);c.closePath()
    c.fillStyle=color;c.fill()
   }
   break
  }
  case 'desert':{
   band('#fac65c')
   polygon('#dd6131',0,330,900,526,900,600,0,600)
   polygon('#963636',0,580,900,355,900,600,0,600)
   polygon('#074e56',900,0,900,600,573,300)
   star(white,770,300,4,87,25)
   disc('#bf3e28',319,229,129)
   break
  }
  case 'squirrel':{
   const pine='#134f43',rust='#b13c27'
   band('#fff0ca')
   for(const x of [0,694]){
    c.fillStyle=rust;c.fillRect(x,0,206,600)
    c.fillStyle=pine;c.fillRect(x===0?0:766,0,134,600)
   }
   polygon(pine,425,193,474,193,534,103,496,83)
   c.fillStyle=rust;c.beginPath();c.moveTo(320,297)
   c.quadraticCurveTo(316,442,450,507);c.quadraticCurveTo(584,442,580,297);c.fill()
   c.fillStyle=pine;c.beginPath();c.arc(450,269,153,Math.PI,2*Math.PI);c.fill()
   break
  }
  case 'moon':{
   const night='#251c57'
   band(night);band('#8056bc',525,75)
   disc(gold,405,265,184);disc(night,481,219,166)
   star(white,554,258,4,76,25)
   star(white,675,129,4,39,14)
   star(white,697,350,4,48,16)
   break
  }
 }
}
