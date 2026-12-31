import {islandPaths} from './island-paths.ts'
import {plazaRadius,type Lane} from './island-verge.ts'
import {spanFor} from './scale.ts'
import {peaks} from '../sky/sky.ts'

// Metres between a point of the sky streams and the nearest lane, square or
// house; negative where the ground has to stay dry.
export function skyBank(seed:number):Lane{
 const {lines,stops,lots}=islandPaths('sky',seed)
 return (x,z)=>{
  let near=4
  for(const line of lines)for(let i=1;i<line.length;i++){
   const a=line[i-1]!,b=line[i]!,u=b.x-a.x,v=b.z-a.z
   const t=Math.max(0,Math.min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1)))
   near=Math.min(near,Math.hypot(x-a.x-t*u,z-a.z-t*v)-1.85)
  }
  for(const s of stops)if(s.key!=='port')near=Math.min(near,Math.hypot(x-s.goal.x,z-s.goal.z)-plazaRadius(s.key)*.84-.35)
  for(const l of lots)near=Math.min(near,Math.hypot(Math.max(0,Math.abs(x-l.x)-l.w),Math.max(0,Math.abs(z-l.z)-l.d))-1.15)
  return near
 }
}
// Open water of the sky islands, where nothing takes root.
export function skyStream(x:number,z:number){
 const unit=spanFor('sky')
 return peaks.some(([u,v,r,h])=>(u===-1||h>4||u===-8)&&Math.abs(x-u*unit)<r*unit*.155+.9&&z>v*unit)
}
