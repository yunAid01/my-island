import {ids,type Region} from '../land/terrain.ts'
import {walkingGround,landing} from '../travel/journey.ts'
import {capeGap} from '../homestead/capes.ts'
import {toWorld} from '../homestead/isle-frame.ts'
import {worldReach} from '../homes/home-bounds.js'

export type Spot={route?:number,zone:Region,seed:number,x:number,z:number,yaw:number}

// Decks that players built are not up yet when a save is read: whoever left the
// game out on one comes back on the beach beside it.
function ashore(x:number,z:number){
 for(let r=1;r<=12;r++)for(let i=0;i<24;i++){
  const u=x+r*Math.sin(i*Math.PI/12),v=z+r*Math.cos(i*Math.PI/12)
  if((walkingGround('home',0,u,v)??-9)>-1.2)return {x:u,z:v}
 }
 return undefined
}

export function readSpot(value:unknown):Spot|null{
 if(!value||typeof value!=='object'||Array.isArray(value))return null
 const {zone,seed,x,z,yaw,route}=value as Spot
 if(!ids.includes(zone)||!Number.isInteger(seed)||seed<0||seed>99||(zone==='home'&&seed!==0))return null
 if(![x,z,yaw].every(Number.isFinite)||Math.abs(x)>=worldReach||Math.abs(z)>=worldReach||Math.abs(yaw)>2*Math.PI)return null
 if(!Number.isFinite(walkingGround(zone,seed,x,z))){
  // Somebody who last stood on a home island before it moved is still there.
  const at=toWorld(x,z)
  if(zone!=='home')return null
  const shore=capeGap(x,z)>-16?ashore(x,z):undefined
  if(shore)return {zone,seed,...shore,yaw}
  return at.x!==x&&Number.isFinite(walkingGround(zone,seed,at.x,at.z))?{zone,seed,...at,yaw}:null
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
