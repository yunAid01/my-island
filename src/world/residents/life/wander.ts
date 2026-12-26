import {route} from '../../footpath.ts'
import {along,excursionPass,gap,type Path,type Point} from './resident-ground.ts'

// Somebody who lives by the shared clock: a while at each stop, and a walk
// along checked paths to the next. Everyone sees them at the same place.
export function wanderer(stops:readonly (Point&{yaw:number})[],staying:number,pace:number){
 const walks=new Map<number,Path|undefined>()
 function walkTo(i:number){
  if(walks.has(i))return walks.get(i)
  const from=stops[(i+stops.length-1)%stops.length]!,points=[{x:from.x,z:from.z},...route(from,stops[i]!,excursionPass,.12)]
  const lengths=points.slice(1).map((p,k)=>gap(points[k]!,p)),total=lengths.reduce((a,b)=>a+b,0)
  const path=lengths.length?{points,lengths,total}:undefined
  walks.set(i,path)
  return path
 }
 // `rest` is how long they have been standing there; undefined while moving.
 return (seconds:number)=>{
  const turn=Math.floor(seconds/staying),stop=((turn%stops.length)+stops.length)%stops.length,spent=seconds-turn*staying
  const spot=stops[stop]!,path=walkTo(stop),long=path?path.total/pace:0
  if(path&&spent<long)return {...along(path,spent/long,false),stop,rest:undefined,left:staying-spent}
  return {x:spot.x,z:spot.z,yaw:spot.yaw,stop,rest:spent-long,left:staying-spent}
 }
}
