import {onBusRoad,type Place,type Way} from '../../world/island-bus/lane.ts'
import {roadAhead} from '../../world/island-bus/meet.ts'
import type {Road} from '../../world/island-bus/road.ts'
import type {Trip} from '../../world/island-bus/trip.ts'

export type Folk=()=>readonly {x:number,z:number}[]
const patience=8
// Neighbours stroll on the same paths: a bus stops for them and drives on when
// they have gone. Somebody who settles down on the road is not waited for all day.
export function passersby(folk:Folk){
 const waited=new Map<number,number>()
 return (i:number,r:Road,way:Way,trip:Trip,bus:Place,dt:number)=>{
  let clear=Infinity
  for(const p of folk()){
   if(Math.abs(p.x-bus.x)>20||Math.abs(p.z-bus.z)>20)continue
   const at=onBusRoad(p.x,p.z)
   if(at?.i===i)clear=Math.min(clear,roadAhead(r,way,trip.d,at))
  }
  const held=clear<.4?(waited.get(i)??0)+dt:0
  waited.set(i,held)
  return held>patience?Infinity:clear
 }
}
