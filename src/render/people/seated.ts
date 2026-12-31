import * as T from 'three'
import type {RoomSeat} from '../../world/homes/room-seats.ts'
import {sitPose,sitRig,sleepPose,type SitRig} from '../room/sit-pose.ts'

type Rest={seat:RoomSeat,down:number,time:number,rig:SitRig}
// Friends going down on a seat and getting up again, half a second each way,
// as it takes them on their own page.
export function seatedFriends(){
 const rests=new Map<number,Rest>()
 return {
  forget:(role:number)=>rests.delete(role),
  settle(role:number,root:T.Group,seat:RoomSeat|undefined,dt:number){
   let rest=rests.get(role)
   if(seat&&rest?.seat!==seat){rest={seat,down:rest?.down??0,time:0,rig:rest?.rig??sitRig(root)};rests.set(role,rest)}
   if(!rest)return
   rest.time+=dt;rest.down=T.MathUtils.clamp(rest.down+(seat?1:-1)*dt/.5,0,1)
   if(!seat&&!rest.down){rests.delete(role);return}
   return rest
  },
  asleep:(rest:Rest|undefined)=>rest?.seat.pose==='sleep'&&rest.down>.84,
  pose({seat,down,time,rig}:Rest,clock:number,typing?:boolean){
   const f=T.MathUtils.smoothstep(down,0,1)
   if(seat.pose==='sleep')sleepPose(rig,f,time);else sitPose(rig,seat.pose,f,time,clock,typing,seat.lean)
  }
 }
}
