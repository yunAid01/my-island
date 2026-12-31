import {islandPaths} from './island-paths.ts'
import type {Region} from './terrain.ts'
import {stillGround} from '../travel/journey.ts'

export type Lookout={x:number,z:number,y:number,yaw:number}
const cache=new Map<string,readonly Lookout[]>()
/** A bench at the end of every quiet way, its back to the island and its face to the view. */
export function lookouts(id:Region,seed:number):readonly Lookout[]{
 if(id==='home')return []
 const key=id+'/'+seed,known=cache.get(key)
 if(known)return known
 const {views,clear,near}=islandPaths(id,seed),made=views.flatMap(v=>{
  const out=Math.atan2(v.x,v.z)
  for(const reach of [1.9,2.4,3])for(const turn of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3]){
   const a=out+turn,x=v.x+reach*Math.sin(a),z=v.z+reach*Math.cos(a),y=stillGround(id,seed,x,z)
   if(y===null||near(x,z,1.5))continue
   // Level enough for four legs, with dry ground in front for the feet.
   if([0,1,2,3,4,5,6,7].every(k=>{const u=x+1.05*Math.cos(k*Math.PI/4),w=z+1.05*Math.sin(k*Math.PI/4);const h=stillGround(id,seed,u,w);return h!==null&&Math.abs(h-y)<.34&&clear(u,w)}))return [{x,z,y,yaw:a}]
  }
  return []
 })
 if(cache.size>7)cache.delete(cache.keys().next().value!)
 cache.set(key,made);return made
}
export const lookoutBlocked=(id:Region,seed:number,x:number,z:number)=>lookouts(id,seed).some(b=>Math.hypot(b.x-x,b.z-z)<.95)
