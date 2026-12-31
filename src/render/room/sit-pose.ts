import type * as T from 'three'
import type {restPose} from '../people/rest-pose.ts'
import type {RoomSeat} from '../../world/homes/room-seats.ts'

// The sitting and lying poses of a room, laid over the regular animation of
// whoever is there: this player or a friend.
export function sitRig(actor:T.Group){
 const body=actor.getObjectByName('portrait-body')!
 return {body,rest:actor.userData.rest as ReturnType<typeof restPose>,head:body.getObjectByName('portrait-head')!,arms:body.children.filter(o=>Math.abs(o.position.x)===.377),
  legs:body.children.filter(o=>o.children.some(k=>k.name==='stride-boot'))}
}
export type SitRig=ReturnType<typeof sitRig>
export function sitPose({body,arms,legs,rest}:SitRig,mode:RoomSeat['pose'],f:number,time:number,clock:number,typing=false,lean=0){
 if(mode==='run'){
  // Knees and elbows swing against each other, with a small lift per stride.
  const beat=time*9.4
  body.rotation.x=.12*f;body.position.y+=.05*f*Math.abs(Math.sin(beat))
  legs.forEach((leg,i)=>{leg.rotation.x=Math.sin(beat+i*Math.PI)*.82*f})
  arms.forEach((arm,i)=>arm.rotation.set((-.75+Math.sin(beat+(1-i)*Math.PI)*.62)*f,0,(i?1:-1)*.16))
  return
 }
 if(mode==='lift'||mode==='soak'){
  const press=.5-.5*Math.cos(clock*2.1)
  body.rotation.set((mode==='soak'?-.22:-.05)*f,0,lean*f)
  for(const leg of legs){leg.rotation.x=(mode==='soak'?-1.5:-1.12)*f;const boot=leg.getObjectByName('stride-boot');if(boot)boot.rotation.x=(mode==='soak'?.2:.95)*f}
  arms.forEach((arm,i)=>arm.rotation.set((mode==='lift'?-1.12-.95*press:-.35)*f,0,(i?1:-1)*(mode==='lift'?-.12:.62)*f))
  return
 }
 // Still on the way up: legs fold once the hop is over the seat. The seat
 // heights already hold the thighs clear of the cushion.
 if(f>.35){rest(time,typing?'keys':'lap',0,0);body.rotation.z+=lean*f}
}
export function sleepPose({body,head,arms}:Pick<SitRig,'body'|'head'|'arms'>,u:number,time:number){
 body.rotation.set(-1.303*u,0,0)
 body.position.y=u*.014*Math.sin(time*2.68)
 head.rotation.set(-.161+.387*u,.082*Math.sin(time),0)
 arms.forEach((arm,i)=>arm.rotation.set(-.34*u,0,(i?1:-1)*(.3+.81*Math.sin(u*Math.PI))))
}
