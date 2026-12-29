import {jewelNames,stalls,visitorPoints,visitors,wild} from '../../../world/cards/rules/jewel-cards.ts'
import {cell,pip,round,stand,stock,text,type Art,type Ctx} from './card-paint.ts'
import type {Drawing} from './drawing-data.ts'
import {stallFaces,type Face} from './face-crops.ts'
import type {CardPet} from './pet-card-art.ts'

// Our own jewel workshop: every card is a market stall under a striped awning.
export const gemTones=[['#ffe08a','#e9a838','#8d5420'],['#a9ecf1','#3f9cc6','#1f5f85'],['#cfe99c','#6db06b','#336d47'],['#e2c8fb','#9d7ccb','#5e3f8c'],['#ffbfae','#e4664f','#8f2f22'],['#ffffff','#a59db0','#4c4456']] as const
const makers:readonly Drawing[]=['cake','plane','cheersYun','kiss','bigHug','surprise','cheersPark','wigHug','thumbs','belly','redGloves','chicken','boxer','glove','helmet','wigYun']
const callers:readonly Drawing[]=['bigHug','kiss','wigHug','cake','plane','cheersYun','cheersPark','thumbs','surprise','belly']
export const guestArt=(id:number)=>callers[id]!
// Pets keep the small stalls, the friends the bigger ones.
export const stallKeeper=(id:number):Drawing|CardPet|Face=>{const {level,color}=stalls[id]!,k=Math.floor(id/5)
 return level===2?makers[(id*7)%makers.length]!:level===1?stallFaces[(k*3+color)%stallFaces.length]!:(['tiger','boksul','wawa','curl'] as const)[(k+color)%4]!}
export function jewelPath(c:Ctx,color:number,x:number,y:number,r:number){
 if(color===wild){
  // The wild chip shines in every colour at once.
  for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*.4,[light,mid]=gemTones[i]!;for(const [s,tone] of [[-1,mid],[1,light]] as const){c.fillStyle=tone;c.beginPath();c.moveTo(x,y);c.lineTo(x+r*1.12*Math.cos(a),y+r*1.12*Math.sin(a));c.lineTo(x+r*.56*Math.cos(a+s*Math.PI/5),y+r*.56*Math.sin(a+s*Math.PI/5));c.fill()}}
  return
 }
 const [light,mid,dark]=gemTones[color]!,n=[3,6,8,4,5][color]!,start=color===0?Math.PI/2:-Math.PI/2+(color===2?Math.PI/8:0)
 const ring=(k:number)=>Array.from({length:n},(_,i)=>[x+r*k*Math.cos(start+i*2*Math.PI/n),y+r*k*Math.sin(start+i*2*Math.PI/n)] as const)
 const outer=ring(1),inner=ring(.55)
 outer.forEach((p,i)=>{const j=(i+1)%n;c.fillStyle=i%3===0?light:i%3===1?mid:dark;c.beginPath();c.moveTo(...p);c.lineTo(...outer[j]!);c.lineTo(...inner[j]!);c.lineTo(...inner[i]!);c.fill()})
 c.fillStyle=light;c.beginPath();inner.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.fill()
 c.strokeStyle=dark;c.lineWidth=2.5;c.lineJoin='round';c.beginPath();outer.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.closePath();c.stroke()
}
// The same round chip lies on the table, in the bank and on a price tag.
export function gemChip(c:Ctx,color:number,x:number,y:number,r:number){
 const [light,mid,dark]=gemTones[color]!
 c.fillStyle=dark;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle=mid;c.beginPath();c.arc(x,y,r*.93,0,7);c.fill()
 c.fillStyle='#fffaf0';for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.arc(x,y,r*.93,a-.17,a+.17);c.arc(x,y,r*.72,a+.17,a-.17,true);c.fill()}
 c.fillStyle='#fffaf0';c.beginPath();c.arc(x,y,r*.68,0,7);c.fill();c.fillStyle=light+'88';c.beginPath();c.arc(x,y,r*.62,0,7);c.fill()
 jewelPath(c,color,x,y+(color===0?-r*.08:0),r*.47)
}
// Prices must read on a phone: one big number on the chip's own colour.
function price(c:Ctx,color:number,n:number,x:number,y:number,r:number){
 const [light,mid,dark]=gemTones[color]!
 c.fillStyle='#fffaf0';c.beginPath();c.arc(x,y,r+3,0,7);c.fill();c.fillStyle=mid;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle=dark;c.lineWidth=3;c.stroke()
 jewelPath(c,color,x,y-r*.86,r*.4);c.lineWidth=7;c.strokeStyle=dark;c.lineJoin='round';c.font=r*1.5+'px Jua';c.textAlign='center';c.textBaseline='middle';c.strokeText(String(n),x,y+3);text(c,String(n),x,y+3,r*1.5,light==='#ffffff'?dark:'#fffdf5')
}
function star(c:Ctx,points:number,x:number,y:number){
 if(!points)return
 pip(c,'J',x,y,62,'#c98322');pip(c,'J',x,y,52,'#ffc94a');text(c,String(points),x,y+4,34,'#6e3d12')
}
export function stallFace(c:Ctx,id:number,art:Art){
 const card=stalls[id]!,[light,mid,dark]=gemTones[card.color]!
 stock(c,'#fffaf0',light);c.strokeStyle=dark+'55';c.lineWidth=2.5;round(c,8,8,cell.w-16,cell.h-16,13);c.stroke()
 c.save();round(c,14,24,cell.w-28,162,12);c.clip()
 const g=c.createLinearGradient(0,40,0,190);g.addColorStop(0,['#fff5d8','#ffe9c4','#dfe4ff'][card.level]!);g.addColorStop(1,light);c.fillStyle=g;c.fillRect(0,20,cell.w,180)
 c.fillStyle=mid+'66';c.beginPath();c.moveTo(0,190);c.lineTo(0,146);c.quadraticCurveTo(50,114,104,142);c.quadraticCurveTo(156,108,200,146);c.lineTo(200,190);c.fill()
 stand(c,art,34,62,132,112)
 c.fillStyle='#a9653c';c.fillRect(14,170,cell.w-28,18);c.fillStyle='#c98955';c.fillRect(14,170,cell.w-28,6);c.restore()
 // Scalloped awning in the colour of the jewel this stall gives.
 for(let i=0;i<6;i++){c.fillStyle=i%2?'#fffaf0':mid;const x=12+i*29.4;c.beginPath();c.moveTo(x,14);c.lineTo(x+29.4,14);c.lineTo(x+29.4,42);c.arc(x+14.7,42,14.7,0,Math.PI);c.closePath();c.fill();c.strokeStyle=dark+'88';c.lineWidth=1.5;c.stroke()}
 gemChip(c,card.color,158,42,31);star(c,card.points,42,44)
 const cost=card.cost.map((n,i)=>[n,i] as const).filter(([n])=>n),gap=Math.min(56,176/cost.length)
 cost.forEach(([n,i],k)=>price(c,i,n,100+(k-(cost.length-1)/2)*gap,237,cost.length>3?20:24))
}
export function guestFace(c:Ctx,id:number,art:Art){
 stock(c,'#fff6dd','#f3d9a4');c.strokeStyle='#b8792f';c.lineWidth=5;round(c,10,10,cell.w-20,cell.h-20,15);c.stroke();c.strokeStyle='#f0c465';c.lineWidth=3;round(c,17,17,cell.w-34,cell.h-34,11);c.stroke()
 c.fillStyle='#fffdf5';c.beginPath();c.ellipse(100,120,76,72,0,0,7);c.fill();stand(c,art,34,56,132,130);star(c,visitorPoints,42,44)
 const wants=visitors[id]!.wants.map((n,i)=>[n,i] as const).filter(([n])=>n);wants.forEach(([n,i],k)=>price(c,i,n,100+(k-(wants.length-1)/2)*54,236,23))
}
export const guestName=(id:number)=>['포옹 손님','뽀뽀 손님','가발 손님','케이크 손님','비행기 손님','건배 손님','잔치 손님','엄지 손님','깜짝 손님','배부른 손님'][id]!
const jobs=['수습','장인','명장'] as const
export const stallName=(id:number)=>{const c=stalls[id]!;return jewelNames[c.color]+' 세공소 '+jobs[c.level]}
