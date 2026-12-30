import {memberName,vacant} from '../homes/house-lots.ts'
import {hillPort} from '../shops/port-names.ts'
import {stops} from '../island-rail/stops.ts'
import {standAt} from './bay.ts'
import {bayLeaving,busAt,busHalf,busLength,roadPoint,type Place,type Way} from './lane.ts'
import {callPlace} from './call.ts'
import {busRoads} from './road.ts'
import {hillLine} from './station-bay.ts'
import {terminalBlocked} from './terminal.ts'

// What stands in a lay-by: the bus, its driver and the sign of the stop.
export const busName=(i:number)=>i===hillLine?(memberName(i)||'태영')+' 집':vacant(i)?'빈 섬':memberName(i)+' 섬'
// The other end of each line is the railway station nearest to the bridge.
export const stationNames=[...stops.slice(0,4).map(s=>s.name),stops[2]!.name]
// The big station, where the bus of the hill calls on its way.
export const callName=hillPort
export const ends=[1,-1] as const
// The stand a bus leaves from when it goes `way`.
export const standPlace=(i:number,way:Way)=>busAt(i,way,0)
const beside=(i:number,way:Way,ahead:number,right:number):Place=>{
 const r=busRoads()[i]!,p=roadPoint(r,way>0?standAt+ahead:r.length-standAt-ahead,way*bayLeaving(r,way)*right)
 return way>0?p:{...p,yaw:p.yaw+Math.PI}
}
export const driverPlace=(i:number,way:Way)=>beside(i,way,2.75,2.35)
export const signPlace=(i:number,way:Way)=>beside(i,way,-2.75,3.95)
export const doorPlace=(i:number,way:Way)=>beside(i,way,.7,1.15)
/** Where one steps down from a bus that has halted on the road. */
export const doorOf=(p:Place):Place=>({...p,x:p.x-Math.cos(p.yaw)*1.5+Math.sin(p.yaw)*.7,z:p.z+Math.sin(p.yaw)*1.5+Math.cos(p.yaw)*.7})
export const talkReach=2.6
const inBus=(p:Place,x:number,z:number,grow:number)=>{
 const s=Math.sin(p.yaw),c=Math.cos(p.yaw),u=x-p.x,v=z-p.z
 return Math.abs(u*c-v*s)<busHalf+grow&&Math.abs(u*s+v*c)<busLength/2+grow
}
// Waiting buses, told by whoever draws them. A bus on the road is not a wall.
const waiting=new Map<number,Way>()
export const setWaiting=(i:number,way?:Way)=>{if(way===undefined)waiting.delete(i);else waiting.set(i,way)}
const signs=()=>places??=busRoads().flatMap((r,i)=>ends.flatMap(way=>[signPlace(i,way),...(r.call?[callPlace(r,way)]:[])]))
let places:Place[]|undefined
export function busBlocked(x:number,z:number){
 if((Math.abs(x)<54||Math.abs(x)>215)&&z>-90)return false
 if(terminalBlocked(x,z))return true
 for(const [i,way] of waiting){
  const p=standPlace(i,way)
  if(Math.abs(x-p.x)>6||Math.abs(z-p.z)>6)continue
  const d=driverPlace(i,way)
  if(inBus(p,x,z,.3)||Math.hypot(x-d.x,z-d.z)<.62)return true
 }
 return waiting.size>0&&signs().some(p=>Math.hypot(x-p.x,z-p.z)<.4)
}

// Another bus may need a bridge for itself: a player's bus then waits in its
// lay-by until the way is free, and tells in turn when it is on the road.
const holds:((i:number)=>boolean)[]=[],busy=new Set<number>()
export const holdBridge=(fn:(i:number)=>boolean)=>{holds.push(fn)}
export const bridgeHeld=(i:number)=>holds.some(fn=>fn(i))
export const setBridgeBusy=(i:number,on:boolean)=>{if(on)busy.add(i);else busy.delete(i)}
export const bridgeBusy=(i:number)=>busy.has(i)
