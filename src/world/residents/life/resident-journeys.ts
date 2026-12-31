import {gateShut} from '../../island-rail/timetable.ts'
import {railCrossings} from '../../island-rail/route.ts'
import {homeLots} from '../../talk/community.ts'
import {friendPorch} from '../club/homes.ts'
import {span} from '../../land/scale.ts'
import {stroll,walkPace,type Spot} from './resident-outings.ts'
import type {Path} from './resident-ground.ts'

// The way from the square to each front door, corner by corner, so that nobody
// has to search for it. Three live by the harbour, two on the lawn beyond the station.
const promenade=(side:number)=>[8,16,24,34,44,53,63].map(z=>({x:(z<52?.55*span*Math.sin(z/span/1.5):0)+side,z}))
const spots=(line:readonly (readonly [number,number])[])=>line.map(([x,z])=>({x,z}))
const hamlet=(side:number)=>[...promenade(side),...spots([[-18.6,64],[-21.7,66.3],[-25.3,70.2],[-26.9,72.6],[-25.8,77.5]])]
const harborGreen=spots([[0,74],[-.1,85],[3.4,88],[6.4,93.7],[8.6,93.65],[11.8,93.65],[14.2,93],[19,91.35],[28,87.8],[34.4,85.1],[36.6,92],[39,100]])
export const porches:readonly Spot[]=homeLots.map(([x,z],i)=>i<3?{x,z:z+4.33}:friendPorch(i===3?'hyoseon':'hyerin'))
export const waysHome:readonly (readonly Spot[])[]=[
 // Over the crossing, behind the two houses on the terraces and round the head of the cove.
 [...hamlet(-1.1).slice(0,-1),...spots([[-31,72.6],[-35,67.6],[-44,67.6],[-50,71],[-57,74],[-64,78],[-64.6,84.7]])],
 [...hamlet(.1),...spots([[-26.2,85.2],[-30.2,83.6]])],
 [...hamlet(1.3),...spots([[-26.4,85.6],[-30.6,84.6],[-35,81.6],[-38.6,77.4]])],
 [...promenade(.7),...harborGreen],
 [...promenade(-2.5),...harborGreen,...spots([[73,100]])]
]
// Set out along a path at a given second of the shared clock. Whoever comes to
// a level crossing waits in front of it until the train has gone by.
type Stretch={from:number,to:number,start:number,time:number}
export type Journey={time:number,at:(age:number)=>{u:number,pace:number}}
const known=new Map<Path,{gate:number,d:number}[]>()
export function gatesOn(path:Path){
 const seen=known.get(path)
 if(seen)return seen
 const found=railCrossings.flatMap(([x,z],gate)=>{
  let run=0,best=3,d=-1
  path.lengths.forEach((l,k)=>{
   const a=path.points[k]!,b=path.points[k+1]!,t=Math.max(0,Math.min(1,((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(l*l||1))),off=Math.hypot(a.x+(b.x-a.x)*t-x,a.z+(b.z-a.z)*t-z)
   if(off<best){best=off;d=run+l*t}
   run+=l
  })
  return d<0?[]:[{gate,d}]
 })
 known.set(path,found)
 return found
}
const room=4.6
/** Where a walk of so many metres has got to. Gates lie at `d` metres; a file of
 *  people needs `tail` metres more of open gate behind whoever walks in front. */
export function advance(total:number,gates:readonly {gate:number,d:number}[],start:number,pace:number,limitPace=false,tail=0){
 const stretches:Stretch[]=[]
 let from=0,clock=0
 const travel=(d:number)=>{const base=d/pace;return base+(limitPace?Math.min(2,base*.25):0)}
 const go=(to:number)=>{const time=travel(to-from);stretches.push({from,to,start:clock,time});clock+=time;from=to}
 for(const {gate,d} of [...gates].sort((a,b)=>a.d-b.d)){
  const stop=d-room,arrive=clock+travel(stop-from),clear=(at:number)=>Array.from({length:Math.ceil(Math.max(7,(2*room+tail)/pace+2)*2)},(_,k)=>gateShut(gate,start+at+k*.5)).every(v=>v===0)
  if(stop<=from||clear(arrive))continue
  go(stop)
  for(let wait=0;wait<45&&!clear(clock);wait++)clock++
 }
 go(total)
 return {time:clock,at(age:number){
  const s=stretches.filter(s=>age>=s.start).at(-1)??stretches[0]!,{at,pace}=stroll((age-s.start)/s.time,Math.min(.2,2/s.time))
  return {d:s.from+(s.to-s.from)*at,pace}
 }}
}
export function journey(path:Path,start:number,back=false,pace=walkPace,limitPace=false):Journey{
 const run=advance(path.total,gatesOn(path).map(g=>({gate:g.gate,d:back?path.total-g.d:g.d})),start,pace,limitPace)
 return {time:run.time,at(age){const {d,pace}=run.at(age);return {u:(back?path.total-d:d)/(path.total||1),pace}}}
}
