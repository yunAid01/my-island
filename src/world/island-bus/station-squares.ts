import {legGap} from '../land/near.ts'
import {gateLanes} from '../homestead/gate-lanes.ts'
import {platformScale} from '../island-rail/size.ts'
import {deckDepth,stopPoint,stops} from '../island-rail/stops.ts'
import type {Spot} from '../homestead/wild-shore.ts'

// A paved square before each of the other stations by a level crossing: laid at
// the angle of the platform, from its front and from the foot of its steps
// straight to the road. `end` is the end of the platform next to the crossing,
// `from` where the square begins, in metres from that end.
type Square={stop:number,end:1|-1,from:number,rows:number}
export const squares:readonly Square[]=[{stop:0,end:-1,from:1,rows:4},{stop:1,end:1,from:1.4,rows:5},{stop:3,end:-1,from:1.4,rows:5}]
const gap=2.2
const toRoad=(road:readonly Spot[],x:number,z:number)=>Math.min(...road.slice(1).map(([u,v],i)=>legGap(x,z,...road[i]!,u,v)))
/** The strips of one square, each from the station to the middle of the road. */
export const squareRows=({stop,end,from,rows}:Square)=>{
 const s=stops[stop]!,road:readonly Spot[]=gateLanes[stop]!
 const strip=(x:number,start:number):Spot[]=>{
  const at=(out:number):Spot=>{const p=stopPoint(s,x,-out);return [p.x,p.z]}
  let out=start;while(out<start+30&&toRoad(road,...at(out))>.5)out+=.25
  return [at(start),at(out)]
 }
 return [strip(end*(s.half+1.45*platformScale),1.9*platformScale),strip(end*(s.half+.9),deckDepth-2),...Array.from({length:rows},(_,i)=>strip(end*(s.half-from-i*gap),deckDepth+1))]
}
// 깜깜끝역 has a wider one: a walk before its steps and four strips to the road.
const [cx,cz,yaw]=[-65.97,-50.02,.602],turned=(x:number,z:number):Spot=>[cx+x*Math.cos(yaw)+z*Math.sin(yaw),cz-x*Math.sin(yaw)+z*Math.cos(yaw)]
export const lanternSquare:readonly (readonly Spot[])[]=[[turned(-10,3.2),turned(-2.2,3.2)],...[[-9.1,3.2,7.4],[-6.8,3.2,8.6],[-4.55,-2.2,9.9],[-2.2,3.2,9.2]].map(([x,a,b])=>[turned(x!,a!),turned(x!,b!)])]
export const stationSquares:readonly (readonly Spot[])[]=squares.flatMap(squareRows)
