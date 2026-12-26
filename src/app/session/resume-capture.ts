import {wrapHeading} from '../../world/stride.ts'
import {readSpot,routeVersion} from '../../world/resume.ts'
import type {Region} from '../../world/terrain.ts'
import type {Profile} from '../../render/profile.ts'
import type {Object3D} from 'three'
type Context={profile:Profile|null,blocked:()=>boolean,player:()=>Object3D,zone:()=>Region,seed:()=>number}
export function resumeCapture({profile,blocked,player,zone:where,seed:seedAt}:Context){
 return ()=>{
  if(!profile||profile.locked()||blocked())return
  const a=player(),{x,z}=a.position,round=(v:number)=>Math.round(v*1000)/1000
  const zone=where(),seed=seedAt(),prev=profile.state.spot
  if((zone==='home'||prev.route===routeVersion)&&zone===prev.zone&&seed===prev.seed&&Math.hypot(x-prev.x,z-prev.z)<.01&&Math.abs(wrapHeading(a.rotation.y-prev.yaw))<.01)return
  const next=readSpot({zone,seed,route:routeVersion,x:round(x),z:round(z),yaw:round(wrapHeading(a.rotation.y))})
  if(next){profile.state.spot=next;profile.change()}
 }
}
