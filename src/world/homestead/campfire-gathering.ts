import {fireSite,campfireBlocked} from './campfire.ts'
import {wideBlocked} from './reserved.ts'
import {wanderPass,along,gap,type Point,type Path} from '../residents/life/resident-ground.ts'
import {journey} from '../residents/life/resident-journeys.ts'
import {bufferedRoute} from '../land/footpath.ts'
import {walkingGround} from '../travel/journey.ts'
const safe=(x:number,z:number)=>wanderPass(x,z)&&!wideBlocked(x,z)&&!campfireBlocked(x,z)
// Leave the middle lane open, the bench footprints intact and room between
// the standing neighbours. Use the real island pass rule, not invented terrain.
export function fireGatheringSpots(count=7){
 const result:Point[]=[]
 for(const r of [5.05,5.75,6.35])for(let i=0;i<24&&result.length<count;i++){
  const a=(i+.5)*Math.PI/12,x=fireSite.x+r*Math.sin(a),z=fireSite.z+r*Math.cos(a)
  if(Math.abs(x-fireSite.x)<1.3||!safe(x,z)||result.some(p=>Math.hypot(p.x-x,p.z-z)<1.2))continue
  result.push({x,z})
 }
 return result
}
// A route from an existing resident position, not a second actor. Return
// undefined on blocked endpoints; do not move the actor or teleport fallback.
// Existing shared railway clock handles waits at the level crossings.
export function fireGatheringRoute(start:Point,goal:Point,startSeconds:number){
 if(!safe(start.x,start.z)||!safe(goal.x,goal.z)||!Number.isFinite(startSeconds))return undefined
 const steps=bufferedRoute(start,goal,safe)
 if(!steps.length)return undefined
 const points=[start,...steps],lengths=steps.map((p,i)=>gap(p,points[i]!)),total=lengths.reduce((a,b)=>a+b,0)
 if(!total)return undefined
 const path:Path={points,lengths,total},walk=journey(path,startSeconds,false,1.2,true)
 return {points,duration:walk.time,sample(age:number){
  const point=along(path,walk.at(Math.max(0,Math.min(age,walk.time))).u,false),y=walkingGround('home',0,point.x,point.z)
  return y===null?undefined:{...point,y}
 }}
}
