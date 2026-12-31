import * as T from 'three'
import {builtSeatAt,builtSeats,seatNow,type BuiltSeat} from '../../world/build/places.ts'
import {swingShape} from '../../world/build/works.ts'
import {givesWay,type Spot} from '../../world/homestead/seat-manners.ts'
import type {Actor} from '../highland/rest.ts'
import {keepTime,push,ridden,swayAngle,timeNow} from './sway.ts'

type Trip={players:readonly Actor[],active:number,free:boolean,seconds:number,t:number}
const upright=new T.Quaternion(),{bar}=swingShape
// How far out the ropes of a built swing hang.
const ropes=.42
// How near one has to come to the middle of each ride.
const reach={wheel:4.4,round:4.1,seesaw:3.2,bounce:3.4} as const
const same=(a:BuiltSeat,b:BuiltSeat)=>Math.hypot(a.x-b.x,a.z-b.z)<.05&&Math.abs(a.y-b.y)<.05
// Sitting on what 꾸익 건설 built: swings, the hot spring and the tower's look-out.
export function builtRest(friends:()=>readonly Spot[],own=()=>0){
 let seat:BuiltSeat|undefined,leaving=false,last=0,began=0,mix=0
 const from=new T.Vector3(),eye=new T.Vector3(),aim=new T.Vector3(),turn=new T.Quaternion(),posed=new Set<Actor>(),leans=new WeakMap<Actor,number>()
 function ride(actor:Actor,s:BuiltSeat,t:number){
  const q=seatNow(s,timeNow(),ridden(s.ride!))
  actor.root.position.set(q.x,q.y,q.z);actor.root.rotation.set(q.rx,q.yaw,0,'YXZ');posed.add(actor)
  // Arms up on the trampoline, everybody else sits.
  if(s.ride!.id==='bounce')actor.cheer?.(t,.1,.9);else if(s.ride!.id==='wheel')actor.restPose(t);else actor.ridePose(t,upright)
 }
 // The build closest by, and on a ride its best free place first: the lowest car, the nearest horse.
 function choose(x:number,z:number){
  const now=timeNow(),busy=new Set(friends().map(p=>builtSeatAt(p,now)))
  return builtSeats().flatMap(s=>{
   if(busy.has(s))return []
   // A ride is as near as its edge, so a wide one does not outbid the seat right here.
   const q=seatNow(s,now),d=s.ride?Math.hypot(x-s.ride.x,z-s.ride.z)-reach[s.ride.id]+1.5:Math.hypot(x-s.x,z-s.z)
   return d<(s.ride?1.5:s.view?4.2:s.swing===undefined?2:1.45)?[{s,d,rank:s.ride?.id==='wheel'?q.y:Math.hypot(x-q.x,z-q.z)}]:[]
  }).sort((a,b)=>Math.abs(a.d-b.d)>1e-6?a.d-b.d:a.rank-b.rank).map(o=>o.s)
 }
 // Big heads need room: two on one bench lean a little away from each other.
 function lean(actor:Actor,s:BuiltSeat,on:readonly BuiltSeat[]){
  const mate=s.swing===undefined&&!s.view&&on.find(o=>o!==s&&!o.ride&&Math.hypot(o.x-s.x,o.z-s.z)<1.05&&Math.cos(o.yaw-s.yaw)>.9)
  const side=mate?Math.sign((mate.x-s.x)*Math.cos(s.yaw)-(mate.z-s.z)*Math.sin(s.yaw)):0,now=T.MathUtils.lerp(leans.get(actor)??0,side*.09,.12)
  leans.set(actor,now);return now
 }
 function place(actor:Actor,s:BuiltSeat,t:number,on:readonly BuiltSeat[]){
  if(s.ride)return ride(actor,s,t)
  const p=actor.root.position,angle=s.swing===undefined?0:swayAngle(s),back=-bar*Math.sin(angle)
  p.set(s.x+back*Math.sin(s.yaw),s.swing===undefined?s.y:s.floor+bar*(1-Math.cos(angle)),s.z+back*Math.cos(s.yaw))
  // Standing at the rail needs no pose of its own.
  if(!s.view)actor.restPose(t,s.lawn?'floor':s.swing===undefined?'lap':ropes)
  actor.root.rotation.set(angle,s.yaw,lean(actor,s,on),'YXZ');posed.add(actor)
 }
 return {
  sitting:()=>!!seat,
  nearby(x:number,z:number,before:()=>void){
   if(seat)return {label:seat.view?'내려가기':seat.swing!==undefined?'그네에서 내리기':seat.ride?'그만 타기':'일어나기',run:()=>{leaving=true}}
   const near=choose(x,z)[0]
   return near&&{label:near.label,run:()=>{before();seat=near;began=last;from.set(NaN,0,0)}}
  },
  carry({players,active,free,seconds,t}:Trip){
   const dt=Math.min(.1,Math.max(0,t-last)),me=players[active]!;last=t;keepTime(seconds)
   if(seat){
    if(Number.isNaN(from.x))from.copy(me.root.position)
    // Rebuilt somewhere else, or gone: whoever sat there is on their feet again.
    seat=builtSeats().find(s=>same(s,seat!))
    // Two sat down at once: the later number takes the next place, or gets up.
    const ahead=seat?givesWay(t-began,own(),friends(),p=>builtSeatAt(p,timeNow())===seat):0
    if(seat&&ahead){const old=seat,all=choose(me.root.position.x,me.root.position.z),next=all[Math.min(ahead,all.length)-1];if(next&&!next.ride===!old.ride){seat=next;began=t}else leaving=true}
    if(!seat||!free||leaving){if(free)me.root.position.copy(from);seat=undefined}
   }
   leaving=false
   const held=new Map<Actor,BuiltSeat>()
   players.forEach((a,i)=>{
    const p=a.root.position,s=i===active?seat:a.root.visible?builtSeatAt(p,seconds):undefined
    if(s)held.set(a,s)
   })
   const on=[...held.values()]
   for(const s of builtSeats()){
    if(s.swing!==undefined)push(s,on.includes(s),dt)
    if(s.ride&&!s.ride.i)push(s.ride,on.some(o=>o.ride?.x===s.ride!.x&&o.ride.z===s.ride!.z),dt)
   }
   for(const a of posed)if(!held.has(a)){a.root.rotation.set(0,a.root.rotation.y,0,'XYZ');posed.delete(a)}
   held.forEach((s,a)=>place(a,s,t,on))
   mix=seat?.view?T.MathUtils.smoothstep(t-began,0,1.4):0
  },
  // From the look-out: past the shoulder, over the island and out to the sea.
  frame(lens:T.Camera){
   if(!seat?.view||!(lens instanceof T.PerspectiveCamera))return
   const a=Math.sin(seat.yaw),b=Math.cos(seat.yaw),tall=lens.aspect<1,side=seat.view*(tall?2.1:4),out=tall?-3:-2.4,far=tall?1.6:3.6
   eye.set(seat.x+a*out+b*side,seat.y+2.1,seat.z+b*out-a*side);aim.set(seat.x+a*far,seat.y+.6,seat.z+b*far)
   turn.copy(lens.quaternion);lens.position.lerp(eye,mix);lens.lookAt(aim);lens.quaternion.copy(turn.slerp(lens.quaternion,mix))
  }
 }
}
