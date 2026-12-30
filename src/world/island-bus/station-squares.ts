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
const toRoad=(road:readonly Spot[],x:number,z:number)=>Math.min(...road.slice(1).map(([u,v],i)=>{
 const [a,b]=road[i]!,dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a-t*dx,z-b-t*dz)
}))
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
export const stationSquares:readonly (readonly Spot[])[]=squares.flatMap(squareRows)
