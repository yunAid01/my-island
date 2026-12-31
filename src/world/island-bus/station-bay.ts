import {curve} from '../homestead/curve.ts'
import {gateLanes} from '../homestead/gate-lanes.ts'
import {hillRoad} from '../homestead/hill-bus-lane.ts'
import type {Spot} from '../homestead/wild-shore.ts'
import {standAt} from './bay.ts'

// The stop by the railway: on the village side of the crossing, at the steps of
// the nearest platform, a paved lay-by lies beside the road. `side` is 1 where
// it is to the right of a bus that leaves for the home island.
export type Station={side:1|-1,back:number}
// `back` is how far from the crossing the bus stands, clear of trees and roofs.
export const stations:readonly Station[]=[{side:1,back:17},{side:-1,back:26},{side:1,back:20.8},{side:1,back:17}]
// The hill has a line of its own, with a lay-by at both ends: across the lane
// from the stop of 깜깜끝역, and east of its road below the garden of the house.
export const hillLine=4,hillSides={side:1,far:1} as const
const even=(line:readonly Spot[]):Spot[]=>{
 const at=[0];for(let i=1;i<line.length;i++)at.push(at[i-1]!+Math.hypot(line[i]![0]-line[i-1]![0],line[i]![1]-line[i-1]![1]))
 const total=at.at(-1)!,out:Spot[]=[];let i=line.length-1
 // Counted from the far end, so the middle of a crossing is always a sample.
 for(let s=total;s>=0;s--){while(i>1&&at[i-1]!>s)i--;const [a,b]=line[i-1]!,[c,d]=line[i]!,t=(s-at[i-1]!)/(at[i]!-at[i-1]!||1);out.push([a+(c-a)*t,b+(d-b)*t])}
 return out.reverse()
}
/** The village end of each bus road, a metre at a time, up to the crossing. */
export const stationRoads:readonly (readonly Spot[])[]=gateLanes.map((lane,i)=>even(curve(lane)).slice(-Math.round(stations[i]!.back+standAt)-1))
/** The hill's road from end to end, its corners eased for the wheels. */
export const hillWay:readonly Spot[]=(()=>{
 let line=even(curve(hillRoad))
 for(let pass=0;pass<14;pass++)line=line.map((p,k)=>{const a=line[k-1],b=line[k+1];return a&&b?[(a[0]+p[0]*2+b[0])/4,(a[1]+p[1]*2+b[1])/4]:p})
 return even(line)
})()
// `s` metres from the end where the lay-by is, `out` metres beside the road.
function bay(line:readonly Spot[],side:number,end=false):Spot[][]{
 const beside=(s:number,l:number):Spot=>{
  const k=Math.max(1,Math.min(line.length-2,Math.round(end?line.length-1-s:s))),[x,z]=line[k]!,[a,b]=line[k-1]!,[c,d]=line[k+1]!,r=Math.hypot(c-a,d-b)
  return [x-(d-b)/r*l*side,z+(c-a)/r*l*side]
 }
 const a=standAt-6,b=standAt+8
 return [[beside(a+1.5,1.4),beside(b-1.8,1.4)],[beside(a,0),beside(a+2.6,2.85),beside(b-3.4,2.85),beside(b,0)]]
}
const strip=(line:readonly Spot[],side:number,out:number):Spot[]=>[standAt+7,standAt-5.5].map(s=>{
 const k=line.length-1-Math.round(s),[x,z]=line[k]!,[a,b]=line[k-1]!,[c,d]=line[k+1]!,r=Math.hypot(c-a,d-b)
 return [x-(d-b)/r*out*side,z+(c-a)/r*out*side]
})
// Laid as more lanes, so that the paving, the lawn, the map and whatever asks
// for a free spot all know about them.
export const bayLanes:readonly (readonly Spot[])[]=[...stations.flatMap(({side},i)=>bay(stationRoads[i]!,side)),...bay(hillWay,hillSides.side)]
/** The same lay-by as one strip of paving beside the kerb of the road. */
export const hillBayWay:readonly Spot[]=strip(hillWay,hillSides.far,2.72)
/** Where 59 waits, beside the road from the slope to the round crossing. */
export const harbourBay:readonly Spot[]=[[-21.34,-85.2],[-21.34,-96]]
/** Across from it the lay-by of 24, which comes up from the village. */
export const upBay:readonly Spot[]=[[-26.7,-83.4],[-26.7,-94.6]]
export const hillBays:readonly (readonly Spot[])[]=[...bay(hillWay,hillSides.far,true),harbourBay,upBay]
