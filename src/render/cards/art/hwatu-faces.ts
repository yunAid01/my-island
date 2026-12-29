import {hwatu} from '../../../world/cards/rules/hwatu.ts'
import {cell,round,stand,stock,text,type Art,type Ctx} from './card-paint.ts'
import type {Drawing} from './drawing-data.ts'
import type {CardPet} from './pet-card-art.ts'
import {night,scenes} from './hwatu-scenes.ts'

// The five bright cards star the owner's drawings, the animal cards our pets.
export const brightArt:Record<number,Drawing>={1:'thumbs',3:'cheersPark',8:'wigHug',11:'cake',12:'plane'}
export const monthPet=(month:number):CardPet=>(['tiger','boksul','curl','wawa'] as const)[month%4]!
export function hwatuFace(c:Ctx,id:number,art:Art|undefined){
 const card=hwatu[id]!,star=card.kind==='bright'
 c.fillStyle='#b8393c';c.fillRect(0,0,cell.w,cell.h)
 c.save();round(c,11,11,cell.w-22,cell.h-22,9);c.clip();stock(c,'#fffaf0','#f6e8cc')
 if(star){
  const dark=card.month===8
  c.fillStyle=dark?night:'#fbe0a2';c.fillRect(0,0,cell.w,cell.h)
  if(!dark){c.fillStyle='#fff3cf99';for(let i=0;i<9;i++){const a=i*Math.PI/4.5;c.beginPath();c.moveTo(128,84);c.arc(128,84,260,a,a+Math.PI/9);c.fill()}}
  c.fillStyle=dark?'#ffeeb0':'#e2543f';c.beginPath();c.arc(128,84,46,0,7);c.fill()
 }
 scenes[card.month-1]!(c)
 if(card.kind==='ribbon'){
  c.save();c.translate(104,146);c.rotate(-.2);const k=card.ribbon==='blue'?'#3c5fae':'#d13d40'
  c.fillStyle='#40201033';c.fillRect(-19,-80,46,168);c.fillStyle=k
  // Swallow-tailed ends, as on a paper ribbon.
  c.beginPath();c.moveTo(-23,-84);c.lineTo(23,-84);c.lineTo(23,84);c.lineTo(0,70);c.lineTo(-23,84);c.fill()
  c.fillStyle='#fff4d844';c.fillRect(-23,-84,7,160)
  const word=card.ribbon==='red'?'홍단':card.ribbon==='blue'?'청단':card.ribbon==='grass'?'초단':'띠'
  ;[...word].forEach((s,i)=>text(c,s,0,(i-(word.length-1)/2)*44-6,35,'#fff6e2'));c.restore()
 }
 if(art){
  // A pale ground keeps the ink lines clear of the plants behind them.
  c.fillStyle=star?'#fff8e6c9':'#fff8e6ee';c.beginPath();c.ellipse(100,star?208:192,star?88:58,star?54:56,0,0,7);c.fill()
  if(star)stand(c,art,22,98,156,150);else{c.save();c.beginPath();c.rect(0,0,cell.w,192);c.ellipse(100,192,56,54,0,0,Math.PI);c.clip();stand(c,art,44,134,112,110);c.restore()}
 }
 c.restore()
 const label=star?'광':card.bird?'고도리':card.kind==='animal'?'열끗':card.double?'쌍피':''
 // The month sits in the corner that stays visible in a fan.
 c.fillStyle='#fffaf0';round(c,14,14,60,48,11);c.fill();text(c,card.month+'월',44,39,29,'#8f2b30')
 if(!label)return
 if(star){c.fillStyle='#d13d40';c.beginPath();c.arc(cell.w-40,42,25,0,7);c.fill();c.strokeStyle='#ffe3a0';c.lineWidth=3;c.stroke();text(c,label,cell.w-40,43,31,'#fff6e2')}
 else{c.font='24px Jua';const w=label.length*23+16;c.fillStyle='#4d5a4c';round(c,cell.w-w-15,cell.h-53,w,38,11);c.fill();text(c,label,cell.w-w/2-15,cell.h-33,24,'#fff8e6')}
}
