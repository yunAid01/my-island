import {standAt} from './bay.ts'
import {roadPoint,type Place,type Way} from './lane.ts'
import type {Road} from './road.ts'
import type {Trip} from './trip.ts'

// A stop on the way, with a sign on each side of the road. Whoever rides may
// get off there, and a bus that is called picks up whoever waits by the sign.
export const pause=3.2,patience=14
/** Metres driven when the bus has reached the stop, or undefined without one. */
export const callAt=(r:Road,way:Way)=>r.call===undefined?undefined:(way>0?r.call:r.length-r.call)-standAt
/** The sign for the buses that go `way`, on their right. */
export function callPlace(r:Road,way:Way):Place{
 const p=roadPoint(r,r.call!-way*2.6,way*2.5)
 return way>0?p:{...p,yaw:p.yaw+Math.PI}
}
/** Free metres up to the stop, for a bus that has yet to call there. */
export function callAhead(r:Road,way:Way,{d}:Trip,called:boolean){
 const at=callAt(r,way)
 return at===undefined||called||d>at+.5?Infinity:Math.max(0,at-d)
}
/** How far along a called bus may start, the nearest place nobody can see. */
export function callFrom(r:Road,way:Way,hidden:(d:number)=>boolean){
 const at=callAt(r,way)!
 for(let d=at-22;d>0;d-=6)if(hidden(d))return d
 return 0
}
