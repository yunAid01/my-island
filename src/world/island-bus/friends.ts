import {railClock} from '../island-rail/footing.ts'
import {ahead,railNear} from '../island-rail/line.ts'
import {trainAt,trainBack,trainFront} from '../island-rail/timetable.ts'
import {busAt,drivenAt,onBusRoad,tripLength,type Way} from './lane.ts'
import {busRoads} from './road.ts'
import {riderSeat} from './seats.ts'

// Where friends on a bus are, read back from their own place and heading. A
// pose only says that they ride (`rail`), so nothing new has to be sent.
export type Friend={i:number,way:Way,d:number,v:number,seen:number}
// The same word means the train, which passes close by the stops.
function onTrain(x:number,z:number){
 const clock=railClock(),rail=railNear(x,z)
 if(clock===undefined||!rail||rail.d>1.6)return false
 const d=ahead(trainAt(clock).distance,rail.s)
 return d<trainFront+10&&d>trainBack-10
}
export function friendRides(){
 const all=new Map<number,Friend>()
 let now=0
 const fresh=(f?:Friend)=>f&&now-f.seen<.3?f:undefined
 return {
  tick(t:number){now=t},
  of:(role:number)=>fresh(all.get(role)),
  on:(i:number)=>[...all.values()].find(f=>f.i===i&&fresh(f)),
  track(role:number,x:number,z:number,yaw:number,t:number):Friend|undefined{
   const q=riderSeat(role),s=Math.sin(yaw),c=Math.cos(yaw),old=all.get(role)
   const road=onBusRoad(x-q.x*c-q.z*s,z+q.x*s-q.z*c,old&&t-old.seen<1.5?old.i:-1)
   if(!road||Math.abs(road.l)>5||!(old&&t-old.seen<1.5)&&onTrain(x,z)){all.delete(role);return undefined}
   const r=busRoads()[road.i]!,again=old&&old.i===road.i&&t-old.seen<1.5?old:undefined
   const ahead=busAt(road.i,1,Math.max(0,Math.min(tripLength(r.length)-6,road.s-12))).yaw
   const way:Way=again?.way??(Math.cos(yaw-ahead)>0?1:-1),d=drivenAt(r,way,road),dt=Math.max(1e-3,t-(again?.seen??t))
   // Never backwards: a late packet only makes the bus a little slower.
   const at=again?Math.max(again.d,again.d+(d-again.d)*(1-Math.exp(-9*dt))):d
   const f={i:road.i,way,d:at,v:again?(at-again.d)/dt:0,seen:t};all.set(role,f)
   return f
  }
 }
}
