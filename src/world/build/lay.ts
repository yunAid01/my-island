import {builtFloor,layPlaces,type BuiltSeat} from './places.ts'
import {place} from './shape.ts'
import type {Site} from './site.ts'

const turned=(deg:number)=>{const a=deg*Math.PI/180;return Math.atan2(Math.sin(a),Math.cos(a))}
export const siteSeats=(site:Site):BuiltSeat[]=>site.standing.flatMap(s=>(s.kind.seats??[]).map(q=>{
 const [x,z]=place(s,q.u,q.v)
 return {x,z,y:s.y+q.y,floor:s.y,yaw:turned(s.turn+q.turn),label:q.label,built:true as const,...q.swing===undefined?{}:{swing:q.swing},...q.ride?{ride:{id:q.ride,i:q.i!,x:s.x,z:s.z,yaw:turned(s.turn)}}:{},...q.view?{view:q.u<0?-1 as const:1 as const}:{}}
}))
// Everything standing on all the islands, handed to walking, fishing and sitting.
export function laySites(sites:readonly Site[]){
 const decks=sites.filter(site=>site.standing.some(s=>s.kind.floors)),seats=sites.flatMap(siteSeats)
 layPlaces(decks.length?(x,z)=>{for(const site of decks){const y=site.floorAt(x,z);if(y!==undefined)return y}return undefined}:undefined,seats)
 return seats
}
// A friend may take a deck away while somebody far off still shows as being on
// it. Whoever is left over the water goes back to the last firm ground.
export function firmGround(ground:(x:number,z:number)=>number|null){
 let firm:{x:number,y:number,z:number}|undefined,aboard=false
 return (p:{x:number,y:number,z:number})=>{
  if(builtFloor(p.x,p.z)!==undefined){aboard=true;return}
  const y=ground(p.x,p.z)
  if(y!==null)firm={x:p.x,y,z:p.z}
  else if(aboard&&firm)Object.assign(p,firm)
  aboard=false
 }
}
