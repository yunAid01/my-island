import {gemCard} from '../../../world/cards/rules/fair-cards.ts'
import {cell,pip,round,stand,stock,text,type Art,type Ctx} from './card-paint.ts'
import type {Drawing} from './drawing-data.ts'
import type {CardPet} from './pet-card-art.ts'

// Our own jewel workshop: every card is a market stall under a striped awning.
export const gemTones=[['#ffe08a','#e9a838','#8d5420'],['#a9ecf1','#3f9cc6','#1f5f85'],['#cfe99c','#6db06b','#336d47'],['#e2c8fb','#9d7ccb','#5e3f8c']] as const
export const stallKeeper=(id:number):Drawing|CardPet=>gemCard(id).points===3?(['cake','plane','cheersYun','kiss','bigHug','surprise','cheersPark','wigHug','thumbs','belly','redGloves','chicken'] as const)[Math.floor(id/12)*4+id%4]!:
 (['tiger','boksul','wawa','curl'] as const)[(id+Math.floor(id/4))%4]!
export function jewelPath(c:Ctx,color:number,x:number,y:number,r:number){
 const [light,mid,dark]=gemTones[color]!,n=[3,6,8,4][color]!,start=color===0?Math.PI/2:-Math.PI/2+(color===2?Math.PI/8:0)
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
export function gemFace(c:Ctx,id:number,art:Art){
 const card=gemCard(id),[light,mid,dark]=gemTones[card.color]!
 stock(c,'#fffaf0',light);c.strokeStyle=dark+'55';c.lineWidth=2.5;round(c,8,8,cell.w-16,cell.h-16,13);c.stroke()
 c.save();round(c,16,26,cell.w-32,172,12);c.clip()
 const g=c.createLinearGradient(0,40,0,198);g.addColorStop(0,'#fff5d8');g.addColorStop(1,light);c.fillStyle=g;c.fillRect(0,20,cell.w,180)
 c.fillStyle=mid+'66';c.beginPath();c.moveTo(0,198);c.lineTo(0,150);c.quadraticCurveTo(50,118,104,146);c.quadraticCurveTo(156,112,200,150);c.lineTo(200,198);c.fill()
 stand(c,art,34,62,132,122)
 c.fillStyle='#a9653c';c.fillRect(16,180,cell.w-32,20);c.fillStyle='#c98955';c.fillRect(16,180,cell.w-32,6);c.restore()
 // Scalloped awning in the colour of the jewel this stall gives.
 for(let i=0;i<6;i++){c.fillStyle=i%2?'#fffaf0':mid;const x=12+i*29.4;c.beginPath();c.moveTo(x,16);c.lineTo(x+29.4,16);c.lineTo(x+29.4,46);c.arc(x+14.7,46,14.7,0,Math.PI);c.closePath();c.fill();c.strokeStyle=dark+'88';c.lineWidth=1.5;c.stroke()}
 gemChip(c,card.color,100,42,27)
 // Points hang from the counter as gold stars worth counting at a glance.
 c.fillStyle='#fffaf0';round(c,cell.w-68,164,54,40,14);c.fill();c.strokeStyle='#c98f38';c.lineWidth=2.5;c.stroke()
 pip(c,'J',cell.w-54,184,24,'#f0ac2e');text(c,String(card.points),cell.w-28,185,31,'#8d5420')
 const cost=card.cost.map((n,i)=>[n,i] as const).filter(([n])=>n)
 cost.forEach(([n,i],k)=>{const x=100+(k-(cost.length-1)/2)*58;gemChip(c,i,x,236,27);c.fillStyle=gemTones[i]![2];c.beginPath();c.arc(x+18,254,14,0,7);c.fill();text(c,String(n),x+18,255,23,'#fffaf0')})
}
