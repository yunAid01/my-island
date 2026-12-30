import {routing} from '../../land/footpath.ts'
import {finish,type Slow} from '../../slow-work.ts'
import {journey,type Journey} from './resident-journeys.ts'
import {residentCanRest,residentRailPass} from './resident-rail.ts'
import {along,wanderPass,gap,type Path,type Point} from './resident-ground.ts'

// Somebody who lives by the shared clock: a while at each stop, and a walk
// along checked paths to the next. Everyone sees them at the same place.
export function wanderer(stops:readonly (Point&{yaw:number})[],staying:number,pace:number){
 const walks=new Map<number,Path|undefined>()
 const previous=(i:number)=>(i+stops.length-1)%stops.length
 const valid=(i:number)=>{const s=stops[i]!;return wanderPass(s.x,s.z)&&residentCanRest(s.x,s.z)}
 // A misplaced authored stop is rejected before anybody can walk there.
 const unsafe=stops.findIndex((_,i)=>!valid(i))
 let frozen=unsafe<0?undefined:stops[previous(unsafe)]&&valid(previous(unsafe))?previous(unsafe):stops.findIndex((_,i)=>valid(i))
 let planned:{turn:number,journey:Journey}|undefined
 function* plan(i:number):Slow<Path|undefined>{
  if(walks.has(i))return walks.get(i)
  const from=stops[previous(i)]!,points=[{x:from.x,z:from.z},...yield* routing(from,stops[i]!, (x,z)=>wanderPass(x,z)&&residentRailPass(x,z),.12)]
  const lengths=points.slice(1).map((p,k)=>gap(points[k]!,p)),total=lengths.reduce((a,b)=>a+b,0)
  const path=total>0?{points,lengths,total}:undefined
  walks.set(i,path)
  return path
 }
 const stopOf=(turn:number)=>((turn%stops.length)+stops.length)%stops.length
 // `rest` is how long they have been standing there; undefined while moving.
 const at=(seconds:number)=>{
  const turn=Math.floor(seconds/staying),stop=stopOf(turn),spent=seconds-turn*staying
  const resting=(i:number,rest=0)=>{const s=stops[i]!;return {x:s.x,z:s.z,yaw:s.yaw,stop:i,speed:0,rest,left:staying-spent}}
  if(frozen!==undefined&&frozen>=0)return resting(frozen)
  const spot=stops[stop]!,from=stops[previous(stop)]!,path=finish(plan(stop))
  // A disconnected route is an authoring defect, never a teleport. Fail
  // closed at the last safe anchor until the map is repaired. The production
  // rota tests must resolve every authored leg and stay within its period.
  if(!path&&gap(from,spot)>.01){frozen=previous(stop);return resting(frozen)}
  if(path&&planned?.turn!==turn)planned={turn,journey:journey(path,turn*staying,false,pace,true)}
  const trip=planned?.turn===turn?planned.journey:undefined,long=trip?.time??0
  if(long>=staying){frozen=previous(stop);return resting(frozen)}
  if(path&&trip&&spent<long){const {u,pace:speed}=trip.at(spent);return {...along(path,u,false),stop,speed,rest:undefined,left:staying-spent}}
  return resting(stop,spent-long)
 }
 // Works out this walk and the next one bit by bit, before anybody has to wait.
 function* prepare(seconds:number,ahead=0){if(frozen===undefined)yield* plan(stopOf(Math.floor(seconds/staying)+ahead))}
 return Object.assign(at,{prepare})
}
