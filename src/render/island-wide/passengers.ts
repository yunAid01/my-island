import * as T from 'three'
import {railClock} from '../../world/island-rail/footing.ts'
import {riderAt} from '../../world/island-rail/seats.ts'
import type {friend} from '../friends.ts'

const level=new T.Quaternion(),hip=.4
// Sets a friend down on the bench of their own seat in the moving coach.
export function seatPassenger(actor:Pick<ReturnType<typeof friend>,'root'|'ridePose'>,role:number,seconds:number,t:number){
 const p=riderAt(role,railClock()??seconds)
 actor.ridePose(t,level)
 actor.root.position.set(p.x,p.y-hip,p.z);actor.root.rotation.set(0,p.yaw,0)
 return p
}
