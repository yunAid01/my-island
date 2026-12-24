import {ground,span} from './journey.ts'
import {depthAt} from './basins.ts'
import {lanes,walkAt} from './neighbor-walk.ts'
import {homeLots} from './community.ts'
import {places,trees,plazaTree} from './walk.ts'
import {route} from './footpath.ts'

export const teaTable={x:-8,z:5.7}
export const teaSeats=[{x:-9.55,z:5.7},{x:-8,z:7.25},{x:-6.45,z:5.7}] as const
type Point={x:number,z:number}
type Kind='walk'|'idle'|'tea'|'chat'|'laugh'|'listen'
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
export const teaBlocked=(x:number,z:number)=>Math.hypot(x-teaTable.x,z-teaTable.z)<1.05||teaSeats.some(p=>Math.hypot(x-p.x,z-p.z)<.37)
function pass(x:number,z:number){
 return ground('home',0,x,z)!==null&&!depthAt('home',x,z)&&
 homeLots.every(([a,b])=>Math.abs(x-a)>2.6||Math.abs(z-b)>2.6)&&
 [...places,...trees].every(([a,b])=>Math.hypot(x-a*span,z-b*span)>2.2)&&
 Math.hypot(x-plazaTree.x,z-plazaTree.z)>1.8&&Math.hypot(x-teaTable.x,z-teaTable.z)>1.05
}
export const returnToLife=(start:Point,target:Point)=>route(start,target,pass)
const paths=teaSeats.map((seat,i)=>{
 const start=walkAt(lanes[i]!,0)
 const points=[start,...route(start,seat,(x,z)=>pass(x,z)&&teaSeats.every((p,j)=>j===i||Math.hypot(x-p.x,z-p.z)>1.1))]
 const lengths=points.slice(1).map((p,j)=>gap(p,points[j]!))
 return {points,lengths,total:lengths.reduce((a,b)=>a+b,0)}
})
function along(index:number,u:number,reverse:boolean){
 const path=paths[index]!,{points,lengths,total}=path
 let d=total*Math.max(0,Math.min(1,u))
 for(let k=0;k<lengths.length;k++){
  const length=lengths[k]!,a=points[k]!,b=points[k+1]!
  if(d<=length||k===lengths.length-1){
   const r=Math.min(1,d/length)
   return {x:a.x+(b.x-a.x)*r,z:a.z+(b.z-a.z)*r,yaw:Math.atan2(b.x-a.x,b.z-a.z)+(reverse?Math.PI:0)}
  }
  d-=length
 }
 return {...points[0]!,yaw:0}
}
// Fixed paths and clocks mean every client sees the same gathering without
// networking every NPC, and motion is inexpensive after the initial route.
export function residentLife(i:number,seconds:number){
 if(i>=3){
  const pace=i===3?31:39,phase=((seconds+i*7)%pace+pace)%pace
  const u=phase<pace*.6?phase/(pace*.6):1
  const path=walkAt(lanes[i]!,u*lanes[i]!.period)
  const kind:Kind=u<1?'walk':'idle'
  return {...path,yaw:kind==='idle'?Math.sin(seconds*.29+i)*.8:path.yaw,kind,speed:kind==='idle'?0:path.speed*.65}
 }
 const cycle=Math.floor(seconds/120),t=((seconds%120)+120)%120
 let point=walkAt(lanes[i]!,Math.sin(Math.PI*t/18)*lanes[i]!.period/2)
 let kind:Kind='walk',speed=point.speed
 const out=[18,23,20][i]!,arrive=[43,58,49][i]!,leave=[80,94,90][i]!,back=[108,119,118][i]!
 if(t>=out&&t<arrive||t>=leave&&t<back){
  const reverse=t>=leave,u=reverse?1-(t-leave)/(back-leave):(t-out)/(arrive-out)
  const p=along(i,u,reverse);point={...p,y:ground('home',0,p.x,p.z)??0,speed:.75};speed=.75
 }else if(t>=arrive&&t<leave){
  const p=teaSeats[i]!,beat=Math.floor((t+cycle%7)/4),speaker=((beat%3)+3)%3
  kind=beat%4===0?'tea':beat%4===3?'laugh':speaker===i?'chat':'listen'
  point={...p,y:ground('home',0,p.x,p.z)??0,yaw:Math.atan2(teaTable.x-p.x,teaTable.z-p.z),speed:0};speed=0
 }else if(t>=18&&t<out||t>=back){
  point=walkAt(lanes[i]!,0);kind='idle';speed=0
 }
 return {...point,kind,speed}
}
