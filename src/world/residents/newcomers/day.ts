import type {Region} from '../../terrain.ts'
import {gap,mix,timetable,type Point} from '../../day-plan.ts'
import type {Pastime} from '../../island-life-data.ts'
import {islandLife} from '../../island-life.ts'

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
 for(let i=0;i<900&&spots.length<9;i++){
  const near=anchors[i%anchors.length]!,a=i*2.4+salt%7,r=3+(i<450?8:15)*((i*37%101)/101)
  const p={x:near.x+r*Math.cos(a),z:near.z+r*Math.sin(a)}
  if(spots.some(q=>gap(p,q)<4.2)||taken.some(q=>gap(p,q)<3.8)||town.homes.some(q=>gap(p,q)<2.6)||!town.level(p))continue
  if(!town.way(town.spots[0]??town.homes[0]!,p).length)continue
  spots.push(p)
 }
 // Where they would stand if an island ever had no room to walk about.
 const homes=Array.from({length:crewSize},(_,i)=>spots[i]??town.homes[i%town.homes.length]!)
 const day=timetable({salt,homes,spots,way:town.way,favourites:crewLikes[id],matches:crewPairs,meetings:[2,1,2,1,3,1]})
 function life(i:number,t:number,night=false){
  const now=day.life(i,t,night)
  if(town.clear(now.x,now.z))return now
  // Deterministically keep the previous dry step on a narrow route edge.
  for(let offset=.25;offset<=2;offset+=.25){const prior=day.life(i,t-offset,night);if(town.clear(prior.x,prior.z))return {...prior,speed:0,kind:'wave' as const}}
  return {...now,...homes[i]!,speed:0,kind:'wave' as const}
 }
 return {...day,life,spots,homes,clear:town.clear,back:town.back}
}
const cache=new Map<string,ReturnType<typeof crewDay>>()
export function newcomersDay(id:Isle,seed:number){
 const key=id+'/'+seed
 let here=cache.get(key)
 if(!here){if(cache.size>12)cache.clear();here=crewDay(id,seed);cache.set(key,here)}
 return here
}
