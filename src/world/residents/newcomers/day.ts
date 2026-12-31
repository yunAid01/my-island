import type {Region} from '../../land/terrain.ts'
import {gap,mix,timetable,type Point} from '../../quests/day-plan.ts'
import type {Pastime} from '../../quests/island-life-data.ts'
import {haunts} from '../../quests/haunts.ts'
import {islandLife} from '../../quests/island-life.ts'
import {islandPaths} from '../../land/island-paths.ts'

// How the six newcomers of an island spend their time. They have no houses:
// each has a corner of the island along the lanes, away from the first four and
// from one another, by the same clock, so both players see the same people in
// the same places.
type Isle=Exclude<Region,'home'>
export const crewSize=6
export const crewLikes:Record<Isle,readonly (readonly Pastime[])[]>={
 lava:[['dance','swing','look'],['drill','pick','sit'],['pick','gaze','look'],['drill','dance','stretch'],['sit','nap','gaze'],['look','sit','stretch']],
 ice:[['look','gaze','stretch'],['sit','look','stretch'],['dance','pick','swing'],['drill','stretch','look'],['sit','read','nap'],['dance','stretch','look']],
 desert:[['look','sit','gaze'],['nap','sit','look'],['pick','look','dance'],['dance','gaze','look'],['read','dance','look'],['swing','pick','sit']],
 amazon:[['look','dance','stretch'],['pick','sit','gaze'],['swing','dance','drill'],['nap','sit','look'],['look','stretch','drill'],['read','pick','look']],
 sky:[['sit','pick','look'],['swing','look','gaze'],['gaze','look','stretch'],['nap','nap','sit'],['dance','gaze','look'],['drill','stretch','swing']],
 deep:[['swing','dance','look'],['look','pick','stretch'],['gaze','sit','dance'],['drill','look','stretch'],['nap','sit','look'],['drill','dance','swing']],
 moon:[['read','gaze','sit'],['drill','look','swing'],['gaze','look','sit'],['drill','stretch','dance'],['nap','nap','sit'],['swing','dance','drill']],
 squirrel:[['pick','pick','look'],['dance','look','stretch'],['look','sit','pick'],['drill','stretch','sit'],['sit','read','look'],['look','sit','stretch']]
}
// Every scene in the dialogue books belongs to one of these pairs.
export const crewPairs=[[[0,1],[2,3],[4,5]],[[0,2],[1,4],[3,5]],[[0,3],[1,5],[2,4]]] as const

function crewDay(id:Isle,seed:number){
 const town=islandLife(id,seed),salt=mix(town.salt+0x6e65),roads=islandPaths(id,seed)
 // Rocks, corals and other scenery keep away from the lanes, so that is where
 // people stand. Only a cramped corner looks further.
 const airy=(p:Point)=>roads.near(p.x,p.z,2.4)
 const lanes=roads.lines.slice(1).flatMap(line=>line.flatMap((b,i)=>{
  const a=line[i-1];if(!a)return []
  const n=Math.max(1,Math.round(gap(a,b)/5));return Array.from({length:n},(_,k)=>({x:a.x+(b.x-a.x)*(k+.5)/n,z:a.z+(b.z-a.z)*(k+.5)/n}))
 })).filter(p=>town.level(p)&&town.way(town.homes[0]!,p).length>0)
 // Each corner is the stretch of lane furthest from everybody who has one already.
 const homes:Point[]=[],taken=[...town.spots,...(town.bank?[town.bank]:[])]
 while(homes.length<crewSize){
  let best:Point|undefined,score=2.6
  for(const p of lanes){
   if(taken.some(q=>gap(p,q)<3.8))continue
   const d=Math.min(...town.homes.map(q=>gap(p,q)),...homes.map(q=>gap(p,q)))
   if(d>score){score=d;best=p}
  }
  homes.push(best??town.homes[homes.length%town.homes.length]!)
 }
 const near=haunts({homes,way:town.way,level:town.level,salt,far:95,own:2,taken:[...taken,...town.homes],airy})
 // The corner itself is a good place to be as well.
 const spots=[...near.spots,...homes],rounds=near.rounds.map((r,i)=>[...r,near.spots.length+i])
 const day=timetable({salt,homes,spots,rounds,way:town.way,favourites:crewLikes[id],matches:crewPairs,meetings:[2,1,2,1,3,1]})
 return {...day,spots,homes,clear:town.clear,back:town.back}
}
const cache=new Map<string,ReturnType<typeof crewDay>>()
export function newcomersDay(id:Isle,seed:number){
 const key=id+'/'+seed
 let here=cache.get(key)
 if(!here){if(cache.size>12)cache.clear();here=crewDay(id,seed);cache.set(key,here)}
 return here
}
