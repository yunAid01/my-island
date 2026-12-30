import * as T from 'three'
import {fireSite,fireSeats,campfireBlocked,fireYaw} from '../../world/homestead/campfire.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import type {Actor} from '../highland/rest.ts'
const playerSeats=[0,2,4,6] as const
const level=new T.Quaternion(),bench=.535,hip=.4
export function fireSeatFor(role:number){
 const s=Number.isInteger(role)&&role>=0&&role<playerSeats.length?fireSeats[playerSeats[role]!]:undefined
 return s?{...s,yaw:fireYaw(s)}:undefined
}
export function fireApproach(role:number){
 const s=fireSeatFor(role)
 if(!s)return undefined
 // Step onto the log from outside the ring; never walk through the flame.
 const x=s.x-Math.sin(s.yaw)*1.15,z=s.z-Math.cos(s.yaw)*1.15,y=walkingGround('home',0,x,z)
 return y===null||campfireBlocked(x,z)?undefined:{x,y,z}
}
// Local fixture only. Actual multiplayer admission/seat occupancy must be
// authoritative before connecting this controller to the shared runtime.
export function fireSeatPreview(){
 let role:number|undefined,began=0,at=new T.Vector3(),mix=0
 const eye=new T.Vector3(),aim=new T.Vector3()
 function leave(actor:Actor){
  if(role===undefined)return
  const p=fireApproach(role);if(p)actor.root.position.set(p.x,p.y,p.z)
  role=undefined;mix=0
 }
 function enter(me:number,actor:Actor,t:number,active:boolean,occupied:readonly number[]){
  const s=fireSeatFor(me),p=fireApproach(me),a=actor.root.position
  if(!active||role!==undefined||!s||!p||occupied.includes(me)||Math.hypot(a.x-p.x,a.z-p.z)>.85)return false
  role=me;began=t;at.copy(a);return true
 }
 function tick(actor:Actor,t:number,active:boolean){
  if(role===undefined)return false
  if(!active){leave(actor);return false}
  const s=fireSeatFor(role)!,u=T.MathUtils.smoothstep(t-began,0,.55)
  mix=T.MathUtils.smoothstep(t-began,0,1.3)
  actor.ridePose(t,level,u);actor.root.position.set(T.MathUtils.lerp(at.x,s.x,u),T.MathUtils.lerp(at.y,bench-hip,u),T.MathUtils.lerp(at.z,s.z,u))
  actor.root.rotation.set(0,s.yaw,0);return true
 }
 function frame(camera:T.PerspectiveCamera){
  if(role===undefined)return
  const s=fireSeatFor(role)!,a=Math.sin(s.yaw),b=Math.cos(s.yaw),tall=camera.aspect<1
  eye.set(s.x-a*(tall?5.9:5.3)-b*(tall?.8:2.1),tall?3.7:3.1,s.z-b*(tall?5.9:5.3)+a*(tall?.8:2.1))
  aim.set(fireSite.x,.95,fireSite.z);const turn=camera.quaternion.clone()
  camera.position.lerp(eye,mix);camera.lookAt(aim);camera.quaternion.copy(turn.slerp(camera.quaternion,mix))
 }
 return {enter,tick,leave,frame,seated:()=>role!==undefined}
}
