import {roamAt} from '../../../world/residents/roam/day.ts'
import type {HostId} from '../../../world/residents/roam/cast.ts'
import {ground} from '../../../world/travel/journey.ts'
import type {Played} from './botta-acts.ts'

// Two of the four are out on the island now and then, and the other two mind the stalls.
const acts:Record<string,Played|undefined>={
 talk:'chat',hear:'listen',giggle:'laugh',dance:'dance',clap:'laugh',cheer:'cheers',stretch:'stretch',photo:'film',
 pose:'pose',journal:'game',point:'call',wave:'call',splash:'cheers',observe:undefined,soak:undefined
}
export const played=(gesture:string)=>acts[gesture]
/** In the water they float a little deeper than they stand. */
const float=.05
export function away(id:HostId,seconds:number){
 const w=roamAt(id,seconds);if(!w)return
 const floor=ground('home',0,w.x,w.z)??0
 return {x:w.x,z:w.z,y:w.y===undefined?floor:w.sit?w.y-float:w.y,yaw:w.yaw,moving:w.speed>.05,kind:'walk' as const,gesture:w.kind,sit:!!w.sit}
}
