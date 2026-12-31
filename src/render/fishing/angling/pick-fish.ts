import {islandNow} from '../../../island-time.ts'
import {choose,chooseLured,type FishingWater} from '../../../world/fishing/catalog/fishing.ts'
import type {FishContext} from '../../../world/fishing/catalog/fish-diversity.js'
import type {Rod} from '../../../world/fishing/gear/fishing-rods.ts'
import {fryAt} from '../../../world/land/basins.ts'
import type {Region} from '../../../world/land/terrain.ts'
/** What bites right now, by the island clock. `lure` is an island bait, `bait` an ordinary one. */
export function pickFish(id:Region,water:FishingWater,rod:Rod,context:FishContext|undefined,{lure='',bait=0,rare=0}={}){
 const hour=(new Date(islandNow()).getUTCHours()+9)%24,roll=Math.random()
 return lure?chooseLured(lure,id,hour,roll,rod,water,context,rare):choose(id,hour,roll,bait,rod,water,context,rare)
}
/** The fry closest to someone standing by a shallow pool, where the net goes. */
export function nearestFry(basin:Parameters<typeof fryAt>[0],p:{x:number,z:number},time:number){
 return Array.from({length:6},(_,i)=>{
  const fry=fryAt(basin,i,time),dx=basin.x+fry.x-p.x,dz=basin.z+fry.z-p.z
  return {distance:Math.hypot(dx,dz),yaw:Math.atan2(dx,dz),kind:'pool'}
 }).sort((a,b)=>a.distance-b.distance)[0]!
}
