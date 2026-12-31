import {wrapHeading} from '../../world/land/stride.ts'
import {readSpot,routeVersion} from '../../world/talk/resume.ts'
import {nearestSafe,type SafeGround} from '../../world/land/safe-spot.ts'
import {aboardNow} from '../../world/expedition/raft.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {Profile} from '../../render/online/profile.ts'
import type {Object3D} from 'three'
type Context={profile:Pick<Profile,'state'|'locked'|'change'|'stroll'>|null,blocked:()=>boolean,riding:()=>boolean,safe:SafeGround,player:()=>Object3D,zone:()=>Region,seed:()=>number}
export function resumeCapture({profile,blocked,riding,safe,player,zone:where,seed:seedAt}:Context){
 return ()=>{
  if(!profile||profile.locked()||blocked())return
  const a=player(),round=(v:number)=>Math.round(v*1000)/1000
  const zone=where(),seed=seedAt(),prev=profile.state.spot
  // Out of a vehicle that is no longer there, onto the ground beside it.
  // In the middle of the river there is none, and the place before stays.
  const at=riding()||aboardNow(a.position)?nearestSafe({zone,seed,x:a.position.x,z:a.position.z},safe):a.position
  if(!at)return
  const {x,z}=at
  if((zone==='home'||prev.route===routeVersion)&&zone===prev.zone&&seed===prev.seed&&Math.hypot(x-prev.x,z-prev.z)<.01&&Math.abs(wrapHeading(a.rotation.y-prev.yaw))<.01)return
  const next=readSpot({zone,seed,route:routeVersion,x:round(x),z:round(z),yaw:round(wrapHeading(a.rotation.y))})
  if(!next)return
  profile.state.spot=next
  // Arriving on another island is saved at once; steps on the same one wait.
  if(next.zone!==prev.zone||next.seed!==prev.seed)profile.change()
  else profile.stroll()
 }
}
