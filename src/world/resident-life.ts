import {ground,walkingGround,span} from './journey.ts'
import {depthAt} from './basins.ts'
import {lanes,walkAt} from './neighbor-walk.ts'
import {homeLots} from './community.ts'
import {places,trees,plazaTree} from './walk.ts'
import {route} from './footpath.ts'
import {bottaBlocked} from './botta-village.ts'
import {stageBlocked} from './concert.ts'
import {streetBlocked} from './high-street.ts'
import {barbecueBlocked} from './barbecue.ts'
import {fishMarketBlocked} from './fish-market.ts'
import {fishingStoreBlocked} from './fishing-store.ts'
import {stationBlocked} from './city.ts'
import {tailorBlocked} from './tailor-shop.ts'
import {garageBlocked} from './village-garage.ts'
import {nurseryBlocked} from './boksul-yard.ts'
import {mailboxBlocked} from './mailbox.ts'

export const teaTable={x:-8,z:5.7}
export const teaSeats=[{x:-9.55,z:5.7},{x:-8,z:7.25},{x:-6.45,z:5.7}] as const
type Point={x:number,z:number}
export type Hobby='photo'|'journal'|'inspect'|'pet-talk'
export const isHobby=(kind:string|undefined):kind is Hobby=>kind==='photo'||kind==='journal'||kind==='inspect'||kind==='pet-talk'
type Kind='walk'|'idle'|'tea'|'chat'|'laugh'|'listen'|'wave'|'observe'|'stretch'|Hobby
// Two interests for each resident, selected by the same excursion choice.
// Never move to a new collision footprint just to play a hobby animation.
const hobbies:readonly (readonly [Hobby,Hobby])[]=[
 ['photo','journal'],['journal','inspect'],['journal','photo'],
 ['inspect','journal'],['pet-talk','photo']
]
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
type Path=typeof paths[number]
function along(path:Path,u:number,reverse:boolean){
 const {points,lengths,total}=path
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
// Two authored garden excursions per resident. Routes are resolved once, not on
// every animation frame; every client walks the same safe path at the same time.
const excursions=[
 [{x:-4.9,z:1.8},{x:-10.8,z:1.1}],
 [{x:-16.8,z:-7.4},{x:-11.5,z:-7.7}],
 [{x:9.7,z:1.2},{x:6.1,z:.7}],
 [{x:18.8,z:2.7},{x:18.38,z:1.95}],
 [{x:-24.8,z:2.3},{x:-25.5,z:-3.8}]
] as const
function excursionPass(x:number,z:number){
 return pass(x,z)&&walkingGround('home',0,x,z)!==null&&!teaBlocked(x,z)&&
 !bottaBlocked(x,z)&&!stageBlocked(x,z)&&!streetBlocked(x,z)&&!barbecueBlocked(x,z)&&
 !fishMarketBlocked(x,z)&&!fishingStoreBlocked(x,z)&&!stationBlocked(x,z)&&!tailorBlocked(x,z)&&!garageBlocked(x,z)&&
 !nurseryBlocked(x,z)&&!mailboxBlocked(x,z,true)
}
const soloPaths=excursions.map((destinations,i)=>{
 const start=walkAt(lanes[i]!,0)
 return destinations.map(target=>{
  const points=[start,...route(start,target,excursionPass,.12)]
  const lengths=points.slice(1).map((p,j)=>gap(p,points[j]!))
  return {points,lengths,total:lengths.reduce((a,b)=>a+b,0)}
 })
})
function soloLife(i:number,t:number,cycle:number){
 const lane=lanes[i]!,home=walkAt(lane,0),delay=i*2,phase=t-delay
 const second=phase>=60,clock=second?phase-60:phase
 const choice=((cycle+i+Number(second))%2+2)%2,path=soloPaths[i]![choice]!
 const at=(u:number,back:boolean,kind:Kind,speed=0)=>{
  const p=along(path,u,back)
  return {...p,y:ground('home',0,p.x,p.z)??home.y,kind,speed}
 }
 // Stagger two excursions per cycle, with time for looking around, greeting,
 // stretching on the porch and a genuine return home before the next cycle.
 if(path.total>0&&clock>=4&&clock<45){
  const back=clock>=30
  if(clock<20||back){
   const u=back?(clock-30)/15:(clock-4)/16,smooth=u*u*(3-2*u)
   const speed=Math.min(1,path.total*6*u*(1-u)/(back?15:16)/1.2)
   return at(back?1-smooth:smooth,back,'walk',speed)
  }
  const kind:Kind=clock<22?'observe':clock<27?hobbies[i]![choice]!:'wave'
  return at(1,false,kind)
 }
 const kind:Kind=clock>=46&&clock<51?'stretch':clock>=1&&clock<4?'wave':'idle'
 return {...home,kind,speed:0}
}
// Fixed paths and clocks mean every client sees the same gathering without
// networking every NPC, and motion is inexpensive after the initial route.
export function residentLife(i:number,seconds:number){
 const cycle=Math.floor(seconds/120),t=((seconds%120)+120)%120,pattern=((cycle%3)+3)%3
 // Every variant returns to its starting porch at the seam, preserving
 // positions on all clients even if they join part way through the cycle.
 if(i>=3||pattern===2||pattern===1&&i===2){
  return soloLife(i,t,cycle)
 }
 let point=walkAt(lanes[i]!,Math.sin(Math.PI*t/18)*lanes[i]!.period/2)
 let kind:Kind='walk',speed=point.speed
 const out=[18,23,20][i]!,arrive=[43,58,49][i]!,leave=[80,94,90][i]!,back=[108,119,118][i]!
 if(t>=out&&t<arrive||t>=leave&&t<back){
  const reverse=t>=leave,u=reverse?1-(t-leave)/(back-leave):(t-out)/(arrive-out)
  const p=along(paths[i]!,u,reverse);point={...p,y:ground('home',0,p.x,p.z)??0,speed:.75};speed=.75
 }else if(t>=arrive&&t<leave){
  const p=teaSeats[i]!,beat=Math.floor((t+cycle%7)/4),speaker=((beat%3)+3)%3
  kind=pattern===1?(beat%4===3?'laugh':beat%2===i?'chat':'listen'):beat%4===0?'tea':beat%4===3?'laugh':speaker===i?'chat':'listen'
  point={...p,y:ground('home',0,p.x,p.z)??0,yaw:Math.atan2(teaTable.x-p.x,teaTable.z-p.z),speed:0};speed=0
 }else if(t>=18&&t<out||t>=back){
  point=walkAt(lanes[i]!,0);kind='idle';speed=0
 }
 return {...point,kind,speed}
}
