import {ids,type Region} from './terrain.ts'
import {walkingGround,landing} from './journey.ts'
import {toWorld} from './homestead/isle-frame.ts'
import {worldReach} from './home-bounds.js'

export type Spot={route?:number,zone:Region,seed:number,x:number,z:number,yaw:number}

export function readSpot(value:unknown):Spot|null{
 if(!value||typeof value!=='object'||Array.isArray(value))return null
 const {zone,seed,x,z,yaw,route}=value as Spot
 if(!ids.includes(zone)||!Number.isInteger(seed)||seed<0||seed>99||(zone==='home'&&seed!==0))return null
 if(![x,z,yaw].every(Number.isFinite)||Math.abs(x)>=worldReach||Math.abs(z)>=worldReach||Math.abs(yaw)>2*Math.PI)return null
 if(!Number.isFinite(walkingGround(zone,seed,x,z))){
  // Somebody who last stood on a home island before it moved is still there.
  const at=toWorld(x,z)
  return zone==='home'&&at.x!==x&&Number.isFinite(walkingGround(zone,seed,at.x,at.z))?{zone,seed,...at,yaw}:null
 }
 return route===routeVersion&&zone!=='home'&&seed===0?{zone,seed,x,z,yaw,route}:{zone,seed,x,z,yaw}
}

// Route 2 has one canonical landscape per island. Old seats keep their
// inventory and arrive together at the new pier instead of in open water.
export const routeVersion=2
export function resumeOnMap(spot:Spot,seat:number,guest:boolean|number=false):Spot{
 if(spot.zone==='home'||spot.seed===0&&spot.route===routeVersion)return spot
 const {x,z}=landing(spot.zone,0,guest)[seat%2]!
 return {zone:spot.zone,seed:0,x,z,yaw:spot.yaw}
}
