import {ground} from '../../travel/journey.ts'
import {route} from '../../land/footpath.ts'
import {along,excursionPass,gap} from './resident-ground.ts'
import {lanes,walkAt} from './neighbor-walk.ts'
import type {Gesture} from '../roam/gestures.ts'

// A day of one's own: the garden, a small hobby and back to the porch.
export type Hobby='photo'|'journal'|'inspect'|'pet-talk'
export const isHobby=(kind:string|undefined):kind is Hobby=>kind==='photo'||kind==='journal'||kind==='inspect'||kind==='pet-talk'
export type Kind='walk'|'idle'|'tea'|'chat'|'laugh'|'listen'|'wave'|'observe'|'stretch'|'talk'|'hear'|'rest'|'nap'|'run'|'fish'|'swim'|Hobby|Gesture
// Two interests for each resident, selected by the same excursion choice.
// Never move to a new collision footprint just to play a hobby animation.
export const hobbies:readonly (readonly [Hobby,Hobby])[]=[
 ['photo','journal'],['journal','inspect'],['journal','photo'],
 ['inspect','journal'],['pet-talk','photo']
]
// Two authored garden excursions per resident. Routes are resolved once, not on
// every animation frame; every client walks the same safe path at the same time.
const excursions=[
 [{x:-13.6,z:-2.6},{x:-13,z:1.4}],
 [{x:10.8,z:.8},{x:4.2,z:5}],
 [{x:12.8,z:-5},{x:12.2,z:-1.8}],
 [{x:-9.4,z:-15.4},{x:-13.9,z:-10.4}],
 [{x:9.6,z:-16.2},{x:13.8,z:-9.2}]
] as const
const soloPaths=excursions.map((destinations,i)=>{
 const start=walkAt(lanes[i]!,0)
 return destinations.map(target=>{
  const points=[start,...route(start,target,excursionPass,.12)]
  const lengths=points.slice(1).map((p,j)=>gap(p,points[j]!))
  return {points,lengths,total:lengths.reduce((a,b)=>a+b,0)}
 })
})
export function soloLife(i:number,t:number,cycle:number){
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
