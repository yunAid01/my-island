import {roamAt} from '../../../world/residents/roam/day.ts'
import type {RoamId} from '../../../world/residents/roam/cast.ts'

// Who is on the island as a neighbour right now. 지원 and 예진 are not while
// they are being played, and the circle they would stand in then talks without them.
let seen:(id:string)=>boolean=()=>true
export const lookFor=(here:typeof seen)=>{seen=here}
/** The way through the day outside the old fixed rounds, if the new island is on. */
export const wander=(id:RoamId,seconds:number)=>roamAt(id,seconds,who=>who===id||seen(who))
