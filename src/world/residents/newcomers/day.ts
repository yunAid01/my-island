import type {Region} from '../../land/terrain.ts'
import {gap,mix,timetable,type Point} from '../../quests/day-plan.ts'
import type {Pastime} from '../../quests/island-life-data.ts'
import {islandLife} from '../../quests/island-life.ts'
import {islandPaths} from '../../land/island-paths.ts'

// How the six newcomers of an island spend their time. They have no houses:
// they live out on the clearings the first four leave free, by the same
// clock, so both players see the same people in the same places.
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
 const town=islandLife(id,seed),salt=mix(town.salt+0x6e65),spots:Point[]=[]
 const anchors=[...town.spots,...town.homes],taken=[...town.spots,...(town.bank?[town.bank]:[])]
 // Rocks, corals and other scenery keep away from the lanes and the front
 // doors, so that is where people stand. Only a cramped island looks further.
 const roads=islandPaths(id,seed),airy=(p:Point)=>roads.near(p.x,p.z,1.2)||town.homes.some(h=>gap(h,p)<4.6)
 for(let i=0;i<2400&&spots.length<(i<1800?9:7);i++){
  const near=anchors[i%anchors.length]!,a=i*2.4+salt%7,r=3+(i<700?8:16)*((i*37%101)/101)
  const p={x:near.x+r*Math.cos(a),z:near.z+r*Math.sin(a)}
  if(spots.some(q=>gap(p,q)<4.2)||taken.some(q=>gap(p,q)<3.8)||town.homes.some(q=>gap(p,q)<2.6)||i<1800&&!airy(p)||!town.level(p))continue
  if(!town.way(town.spots[0]??town.homes[0]!,p).length)continue
  spots.push(p)
 }
 // Where they would stand if an island ever had no room to walk about.
 const homes=Array.from({length:crewSize},(_,i)=>spots[i]??town.homes[i%town.homes.length]!)
 const day=timetable({salt,homes,spots,way:town.way,favourites:crewLikes[id],matches:crewPairs,meetings:[2,1,2,1,3,1]})
 return {...day,spots,homes,clear:town.clear,back:town.back}
}
const cache=new Map<string,ReturnType<typeof crewDay>>()
export function newcomersDay(id:Isle,seed:number){
 const key=id+'/'+seed
 let here=cache.get(key)
 if(!here){if(cache.size>12)cache.clear();here=crewDay(id,seed);cache.set(key,here)}
 return here
}
