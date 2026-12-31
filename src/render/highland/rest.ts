import {highlandLevel} from '../../world/homestead/highland.ts'
import {seatAt,tower} from '../../world/homestead/lighthouse.ts'
import type {friend} from '../people/friends.ts'

export type Actor=Pick<ReturnType<typeof friend>,'root'|'ridePose'|'restPose'>&Partial<Pick<ReturnType<typeof friend>,'cheer'>>
// A friend resting on one of the seats is known by the spot alone.
export function restAtSea(actor:Actor,t:number){
 const p=actor.root.position,seat=p.y>highlandLevel+tower.height-.6?seatAt(p.x,p.z):undefined
 if(!seat)return false
 actor.restPose(t);actor.root.rotation.set(0,seat.yaw,0);return true
}
