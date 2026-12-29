import {cardRank,type Card,type Suit} from '../../../world/cards/rules/playing-cards.ts'
import {cell,mirrored,pip,round,stand,stock,text,type Art,type Ctx} from './card-paint.ts'
import type {Drawing} from './drawing-data.ts'

// Aces, courts and the big moments belong to the owner's own drawings; the
// number cards belong to the pets, one pet for each suit.
export const courts:Partial<Record<string,Drawing>>={
 S1:'glove',S11:'helmet',S12:'redGloves',S13:'boxer',
 H1:'bigHug',H11:'belly',H12:'kiss',H13:'cake',
 D1:'plane',D11:'chicken',D12:'cheersPark',D13:'cheersYun',
 C1:'wigHug',C11:'wigYun',C12:'surprise',C13:'thumbs',
 J0:'thumbs',J14:'surprise'}
type Tone={ink:string,wash:string,deep:string}
export const tones:Record<Suit,Tone>={
 S:{ink:'#2c5a75',wash:'#dcecf3',deep:'#8dbad0'},H:{ink:'#d0445a',wash:'#ffe3e2',deep:'#f5a3a6'},
 D:{ink:'#d0731f',wash:'#ffedc9',deep:'#f6c373'},C:{ink:'#2c7a58',wash:'#e0f2d8',deep:'#9dcf9c'},J:{ink:'#5a5f86',wash:'#e6e3f7',deep:'#b3a9dd'}}
const pink:Tone={ink:'#b8478f',wash:'#ffe3f1',deep:'#f0a5cd'}
const toneOf=(card:Card)=>card.suit==='J'&&card.rank===14?pink:tones[card.suit]
// Big corner index: only this strip shows while the card sits in a fan.
function index(c:Ctx,card:Card,ink:string){
 mirrored(c,()=>{
  if(card.suit==='J'){pip(c,'J',30,34,34,ink);[...'조커'].forEach((s,i)=>text(c,s,30,67+i*24,24,ink));return}
  text(c,cardRank(card),card.rank===10?33:30,37,card.rank===10?39:47,ink);pip(c,card.suit,30,77,29,ink)
 })
}
// One window that leaves room for both corner indexes.
function pane(c:Ctx,notch:number){
 const x0=14,y0=14,x1=cell.w-14,y1=cell.h-14,w=42,points=[[x0+w,y0],[x1,y0],[x1,y1-notch],[x1-w,y1-notch],[x1-w,y1],[x0,y1],[x0,y0+notch],[x0+w,y0+notch]]
 c.beginPath();c.moveTo(x0+w+20,y0)
 for(let i=1;i<=points.length;i++){const [a,b]=points[i%points.length]!,[u,v]=points[(i+1)%points.length]!;c.arcTo(a!,b!,u!,v!,12)}
 c.closePath()
}
function frame(c:Ctx,{ink,wash,deep}:Tone,notch:number){
 c.save();pane(c,notch);c.clip()
 const g=c.createLinearGradient(0,14,0,cell.h-14);g.addColorStop(0,wash);g.addColorStop(1,deep);c.fillStyle=g;c.fillRect(0,0,cell.w,cell.h)
 // Soft sun rays behind the figure, as on a printed picture card.
 c.fillStyle='#ffffff4d';for(let i=0;i<9;i++){const a=i*Math.PI/4.5;c.beginPath();c.moveTo(100,160);c.arc(100,160,cell.h,a,a+Math.PI/9);c.fill()}
 c.fillStyle=ink+'30';c.beginPath();c.ellipse(100,219,62,11,0,0,7);c.fill()
 c.restore();c.strokeStyle=ink;c.lineWidth=3;pane(c,notch);c.stroke()
}
function crown(c:Ctx,rank:number,x:number,y:number,ink:string){
 c.save();c.translate(x,y);c.lineWidth=3;c.lineJoin='round';c.strokeStyle='#5b4033';c.fillStyle='#ffd15e';c.beginPath()
 if(rank===13){c.moveTo(-21,11);c.lineTo(-25,-11);c.lineTo(-11,-1);c.lineTo(0,-17);c.lineTo(11,-1);c.lineTo(25,-11);c.lineTo(21,11)}
 else if(rank===12){c.moveTo(-21,9);c.quadraticCurveTo(-18,-7,-9,-3);c.quadraticCurveTo(0,-21,9,-3);c.quadraticCurveTo(18,-7,21,9);c.quadraticCurveTo(0,3,-21,9)}
 else{c.moveTo(-20,9);c.quadraticCurveTo(-18,-13,0,-13);c.quadraticCurveTo(18,-13,20,9)}
 c.closePath();c.fill();c.stroke();c.fillStyle=ink;c.beginPath();c.arc(0,2,4.5,0,7);c.fill();c.restore()
}
// The upper marks keep clear of the index, the lower ones mirror them.
function marks(c:Ctx,card:Card,ink:string){
 const row=(n:number)=>{const step=n>4?24:n>3?27:36;for(let i=0;i<n;i++){const k=i-(n-1)/2;pip(c,card.suit,(n>4?123:115)+k*step,42+Math.abs(k)*(n>3?5:3),n>3?24:28,ink)}}
 row(Math.ceil(card.rank/2));c.save();c.translate(cell.w,cell.h);c.rotate(Math.PI);row(Math.floor(card.rank/2));c.restore()
}
function jester(c:Ctx,x:number,y:number,ink:string){
 c.save();c.translate(x,y+3);c.scale(.74,.74);c.lineWidth=4;c.lineJoin='round';c.strokeStyle='#201f23';c.fillStyle=ink;c.beginPath();c.moveTo(-34,14);c.quadraticCurveTo(-50,-22,-22,-14);c.lineTo(0,-30);c.lineTo(22,-14);c.quadraticCurveTo(50,-22,34,14);c.quadraticCurveTo(0,2,-34,14);c.fill();c.stroke()
 c.fillStyle='#ffd15e';for(const [u,v] of [[-41,-14],[0,-31],[41,-14]] as const){c.beginPath();c.arc(u,v,6,0,7);c.fill();c.stroke()}c.restore()
}
export function trumpFace(c:Ctx,card:Card,art:Art,close=false){
 const tone=toneOf(card),{ink}=tone,picture=card.suit==='J'||card.rank===1||card.rank>10
 stock(c)
 if(picture){
  frame(c,tone,card.suit==='J'?120:88)
  if(card.rank>10&&card.suit!=='J')crown(c,card.rank,112,48,ink)
  else if(card.suit!=='J')pip(c,card.suit,112,54,58,ink)
  if(card.suit==='J'){stand(c,art,22,86,144,130);jester(c,94,222-art.height*Math.min(144/art.width,130/art.height),ink)}else stand(c,art,18,76,144,138)
 }else{
  c.strokeStyle=ink+'40';c.lineWidth=2.5;round(c,8,8,cell.w-16,cell.h-16,13);c.stroke()
  c.fillStyle=tone.wash;c.beginPath();c.arc(100,140,66,0,7);c.fill();c.strokeStyle=tone.deep;c.lineWidth=3;c.stroke()
  marks(c,card,ink)
  if(close){c.save();c.beginPath();c.rect(0,0,cell.w,140);c.arc(100,140,64.5,0,Math.PI);c.clip();stand(c,art,34,76,132,124);c.restore()}else stand(c,art,34,74,132,124)
 }
 index(c,card,ink)
}
