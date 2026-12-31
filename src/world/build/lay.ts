import {builtFloor,layPlaces,type BuiltSeat} from './places.ts'
import {inside,place} from './shape.ts'
import {propSeats} from './kinds.ts'
import type {WorkSeat} from './works.ts'
import type {Site,Standing} from './site.ts'
import type {DecorKind} from '../plaza/village-decor.ts'

const turned=(deg:number)=>{const a=deg*Math.PI/180;return Math.atan2(Math.sin(a),Math.cos(a))}
// Crates in a pile are no seat, nor is lawn that is built over.
const open=(site:Site,s:Standing,q:WorkSeat)=>{
 if(q.bare)return !s.on&&!site.near(s.x,s.z).some(o=>o!==s&&o.y>s.y+.3&&o.kind.solids.some(b=>inside(o,b,s.x,s.z,.3)))
 if(!q.lawn)return true
 const [x,z]=place(s,q.u,q.v)
 return !site.blocked(x,z)&&site.floorAt(x,z)===undefined
}
// Benches of the older tables. Nobody checks the lawn beside a tea table there.
export const looseSeats=(kind:DecorKind,x:number,y:number,z:number,turn:number):BuiltSeat[]=>(propSeats[kind]??[]).filter(q=>!q.lawn).map(q=>{
 const [u,v]=place({x,z,turn},q.u,q.v)
 return {x:u,z:v,y:y+q.y,floor:y,yaw:turned(turn+q.turn),label:q.label,built:true}
})
export const siteSeats=(site:Site):BuiltSeat[]=>site.standing.flatMap(s=>(s.kind.seats??[]).filter(q=>open(site,s,q)).map(q=>{
 const [x,z]=place(s,q.u,q.v)
 return {x,z,y:s.y+q.y,floor:s.y,yaw:turned(s.turn+q.turn),label:q.label,built:true as const,...q.swing===undefined?{}:{swing:q.swing},...q.ride?{ride:{id:q.ride,i:q.i!,x:s.x,z:s.z,yaw:turned(s.turn)}}:{},...q.lawn?{lawn:true as const}:{},...q.view?{view:q.u<0?-1 as const:1 as const}:{}}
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
