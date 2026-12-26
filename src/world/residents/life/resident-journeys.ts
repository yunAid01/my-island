import {gateShut} from '../../island-rail/timetable.ts'
import {railCrossings} from '../../island-rail/route.ts'
import {homeLots} from '../../community.ts'
import {doorPaths,homeRoads} from '../../homestead/roads.ts'
import {span} from '../../scale.ts'
import {stroll,walkPace,type Spot} from './resident-outings.ts'
import type {Path} from './resident-ground.ts'

// The way from the square to each front door, corner by corner, so that nobody
// has to search for it. Three live by the harbour, two on islands of their own.
const promenade=(side:number)=>[8,16,24,34,44,53,63].map(z=>({x:(z<52?.55*span*Math.sin(z/span/1.5):0)+side,z}))
const spots=(line:readonly (readonly [number,number])[])=>line.map(([x,z])=>({x,z}))
const hamlet=(side:number)=>[...promenade(side),...spots([[-18.6,64],[-21.7,66.3],[-25.3,70.2],[-26.9,72.6],[-25.8,77.5]])]
const island=(i:2|3,line:readonly (readonly [number,number])[])=>[...spots(line),...spots(homeRoads[i]!.filter((_,k,all)=>k%4===0&&k<all.length-9)),...spots([doorPaths[i]![0]!])]
export const porches:readonly Spot[]=homeLots.map(([x,z],i)=>i<3?{x,z:z+4.33}:{x:x-Math.sign(x)*.8,z:z+6.6})
export const waysHome:readonly (readonly Spot[])[]=[
 [...hamlet(-1.1),...spots([[-25.8,85.4],[-22,88]])],
 [...hamlet(.1),...spots([[-26.2,85.2],[-30.2,83.6]])],
 [...hamlet(1.3),...spots([[-26.4,85.6],[-30.6,84.6],[-35,81.6],[-38.6,77.4]])],
 island(2,[[-14.6,-3.4],[-22.4,-1.5],[-24.1,-3.2],[-24.1,-9],[-24.5,-20.6],[-29.6,-23.6],[-31,-30],[-41,-36.6],[-47,-38.6]]),
 island(3,[[14.4,-4.2],[17.1,-2.6],[19.2,-4.5],[22.8,-9.8],[24.5,-12.6],[24.5,-20.6],[28.6,-31],[36,-34.6],[43.6,-34.4],[49.4,-36.9]])
]
// Set out along a path at a given second of the shared clock. Whoever comes to
// a level crossing waits in front of it until the train has gone by.
type Stretch={from:number,to:number,start:number,time:number}
export type Journey={time:number,at:(age:number)=>{u:number,pace:number}}
const known=new Map<Path,{gate:number,d:number}[]>()
function gatesOn(path:Path){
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
export function journey(path:Path,start:number,back=false):Journey{
 const stretches:Stretch[]=[]
 let from=0,clock=0
 const go=(to:number)=>{const time=(to-from)/walkPace;stretches.push({from,to,start:clock,time});clock+=time;from=to}
 for(const {gate,d} of gatesOn(path).map(g=>({gate:g.gate,d:back?path.total-g.d:g.d})).sort((a,b)=>a.d-b.d)){
  const stop=d-room,arrive=clock+(stop-from)/walkPace,clear=(at:number)=>Array.from({length:14},(_,k)=>gateShut(gate,start+at+k*.5)).every(v=>v===0)
  if(stop<=from||clear(arrive))continue
  go(stop)
  for(let wait=0;wait<45&&!clear(clock);wait++)clock++
 }
 go(path.total)
 return {time:clock,at(age){
  const s=stretches.filter(s=>age>=s.start).at(-1)??stretches[0]!,{at,pace}=stroll((age-s.start)/s.time,Math.min(.2,2/s.time)),d=s.from+(s.to-s.from)*at
  return {u:(back?path.total-d:d)/(path.total||1),pace}
 }}
}
