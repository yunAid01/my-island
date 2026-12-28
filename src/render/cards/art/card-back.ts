import {cell,round,stand,type Art,type Ctx} from './card-paint.ts'
export type Deck='boksul'|'hwatu'|'gem'
export function cardBack(c:Ctx,deck:Deck,art:Art){
 const [base,line,rim]=deck==='hwatu'?['#b23a3c','#c9504e','#f5cf88']:deck==='gem'?['#5b4a86','#6f5d9d','#f2d28d']:['#2b7f74','#38968a','#f5d592']
 c.fillStyle='#fff8e8';c.fillRect(0,0,cell.w,cell.h)
 c.save();round(c,9,9,cell.w-18,cell.h-18,13);c.clip();c.fillStyle=base;c.fillRect(0,0,cell.w,cell.h)
 // Overlapping wave scales, like stamped wrapping paper.
 c.strokeStyle=line;c.lineWidth=4
 for(let y=0;y<13;y++)for(let x=-1;x<6;x++)for(const r of [21,12]){c.beginPath();c.arc(x*42+(y%2)*21,y*24+12,r,Math.PI,0);c.stroke()}
 c.restore()
 c.strokeStyle=rim;c.lineWidth=4;round(c,15,15,cell.w-30,cell.h-30,10);c.stroke()
 // Little paw prints keep the corners company.
 for(const [x,y] of [[36,38],[164,38],[36,242],[164,242]] as const){
  c.fillStyle=rim;c.beginPath();c.ellipse(x,y+3,7,6,0,0,7);c.fill()
  for(const k of [-1,0,1]){c.beginPath();c.arc(x+k*7,y-6-(k?0:3),3,0,7);c.fill()}
 }
 c.fillStyle=rim;c.beginPath();c.arc(100,140,56,0,7);c.fill();c.fillStyle='#fff7e2';c.beginPath();c.arc(100,140,50,0,7);c.fill()
 stand(c,art,56,96,88,82)
}
