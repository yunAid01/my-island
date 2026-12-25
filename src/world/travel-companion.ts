import type {Pose} from './pair.ts'

// City and park are transient public locations; travelling between shores
// and rooms are deliberately not destinations that another player can jump to.
export function travelDestination(peer:Pick<Pose,'zone'|'city'|'park'>){
 if(peer.zone!=='travel'||!!peer.city===!!peer.park)return null
 return peer.city?'city':'park'
}
export function canFollowDestination(peer:Pick<Pose,'zone'|'city'|'park'>,fromHome:boolean){
 if(peer.zone==='room')return false
 if(peer.zone==='travel')return fromHome&&travelDestination(peer)!==null
 return true
}
