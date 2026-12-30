import type {Pose} from '../talk/pair.ts'
import {lineOpen} from './station-lines.ts'

// City and park are transient public locations; travelling between shores
// and rooms are deliberately not destinations that another player can jump to.
export function travelDestination(peer:Pick<Pose,'zone'|'city'|'park'>){
 if(peer.zone!=='travel'||!!peer.city===!!peer.park)return null
 // A friend on an older page may still be in 미래도시 while it is closed here.
 const place=peer.city?'city':'park'
 return lineOpen(place)?place:null
}
export function canFollowDestination(peer:Pick<Pose,'zone'|'city'|'park'>,fromHome:boolean){
 if(peer.zone==='room')return false
 if(peer.zone==='travel')return fromHome&&travelDestination(peer)!==null
 return true
}

// Guests arrive beside the first traveller, not inside their character.
export function travelArrivalPoint(origin:{x:number,z:number},role:number,clear:(x:number,z:number)=>boolean){
 const offset=[0,2.3,-2.3,4.6][role]??0
 const x=origin.x+offset
 return clear(x,origin.z)?{x,z:origin.z}:{...origin}
}
