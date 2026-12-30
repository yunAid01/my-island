import {ahead,along,railAt,railNear} from './line.ts'
import {railCrossings} from './route.ts'
import {nearStop} from './stops.ts'
import {districtLane} from '../harbor/harbor-district.ts'

// Only the residential lawn east of the harbour station. On this eastbound
// arc the village lies on the right/south side of the track.
const from=along([33,72]),to=along([74,68])
const gates=railCrossings.map(along)
const offset=3.35
type Point={x:number,z:number}
export type FenceBay={a:Point,b:Point}
const at=(s:number):Point=>{
 const p=railAt(s)
 return {x:p.x-offset*Math.cos(p.yaw),z:p.z+offset*Math.sin(p.yaw)}
}
const allowed=(p:Point)=>{
 const near=railNear(p.x,p.z)
 return !!near&&near.d>2.95&&p.x>=31&&p.x<=75&&
 !nearStop(p.x,p.z,2)&&!districtLane(p.x,p.z,2.25)&&
 gates.every(g=>Math.abs(ahead(g,near.s))>6)
}
// Check intermediate points as well: a straight board must not cut across
// a bend, station approach or crossing, even if both post positions are safe.
export const villageFenceBays:readonly FenceBay[]=(()=>{
 const bays:FenceBay[]=[],count=Math.ceil((to-from)/1.8)
 for(let i=0;i<count;i++){
  const a=at(from+(to-from)*i/count),b=at(from+(to-from)*(i+1)/count)
  if(Array.from({length:9},(_,j)=>({x:a.x+(b.x-a.x)*j/8,z:a.z+(b.z-a.z)*j/8})).every(allowed))bays.push({a,b})
 }
 return bays
})()
export function villageFenceBlocked(x:number,z:number){
 if(x<30||x>76||z<65||z>80)return false
 return villageFenceBays.some(({a,b})=>{
  const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)<.29
 })
}
