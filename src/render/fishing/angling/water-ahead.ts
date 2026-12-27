import {waterTarget} from '../../../world/waters.ts'
import type {Region} from '../../../world/terrain.ts'

// Looking for water follows up to 24 rays. Between casts that is only needed
// after a step or a turn, and a few times a second is soon enough for a label.
let key='',world='',height=NaN,at=0,found:ReturnType<typeof waterTarget>=null
export function waterAhead(id:Region,seed:number,x:number,z:number,yaw:number,t:number,y:number){
 const place=[id,seed].join(),next=[place,x.toFixed(2),z.toFixed(2),yaw.toFixed(2)].join()
 // A teleport or height change must not retain a nearby-water prompt from
 // the lower shore while the normal horizontal scan is throttled.
 const movedHeight=Math.abs(y-height)>.2
 if(world!==place||movedHeight||next!==key&&Math.abs(t-at)>.12){
  key=next;world=place;height=y;at=t;found=waterTarget(id,seed,x,z,yaw)
 }
 return found
}
