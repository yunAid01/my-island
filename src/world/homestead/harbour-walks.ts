import {curve} from './curve.ts'
import {hillBusLane,slopeTopLane,stationCross} from './hill-bus-lane.ts'
import {parkLanes} from './hill-park.ts'
import {highlandLanes} from './highland.ts'
import {hamletLanes} from '../residents/club/hill-footprint.js'
import {harbourBay,hillBayWay} from '../island-bus/station-bay.ts'
import type {Spot} from './wild-shore.ts'

// The brick walks before 언덕항구: a round court at its doors, one straight
// avenue on the axis of the doors, a round crossing where all ways of the hill
// meet, and a branch to the garden gate of the pier. World metres.
export const court={x:-45.7,z:-100,r:3.9} as const
export {stationCross}
/** The gate in the railing of the pier, beside the terminal. */
export const pierGate={x:-51,z:-109.6} as const
export type Walk={line:readonly Spot[],half:number,across:number}
const lay=(points:readonly Spot[],half=1.14,across=4):Walk=>({line:rows(curve(points)),half,across})
/** Straight ways whose corners are quarter rounds, for the lanes laid out by the ruler. */
const ruled=(points:readonly Spot[],half=brickHalf,across=4):Walk=>({line:rows(rounded(points)),half,across})
function rounded(points:readonly Spot[],radius=3):Spot[]{
 return points.flatMap((p,i):Spot[]=>{
  const a=points[i-1],b=points[i+1];if(!a||!b)return [p]
  const to=(q:Spot):Spot=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),t=Math.min(radius,l*.45)/l;return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]},u=to(a),v=to(b)
  return Array.from({length:9},(_,j):Spot=>{const t=j/8,s=1-t;return [s*s*u[0]+2*s*t*p[0]+t*t*v[0],s*s*u[1]+2*s*t*p[1]+t*t*v[1]]})
 })
}
// A way that meets another ends at its kerb, so no paving lies over another.
const brickHalf=1.14,edge=brickHalf+.17
const cut=([x,z]:Spot,[u,v]:Spot,by=edge):Spot=>{const l=Math.hypot(u-x,v-z);return [x+(u-x)*by/l,z+(v-z)*by/l]}
const from=(line:readonly Spot[]):Spot[]=>[cut(line[0]!,line[1]!),...line.slice(1)]
const upTo=(line:readonly Spot[]):Spot[]=>from([...line].reverse()).reverse()
/** The same way with a point at every row of bricks, so bends have no corners. */
function rows(line:readonly Spot[],step=.38):Spot[]{
 const at=[0];for(let i=1;i<line.length;i++)at.push(at[i-1]!+Math.hypot(line[i]![0]-line[i-1]![0],line[i]![1]-line[i-1]![1]))
 const total=at.at(-1)!,n=Math.round(total/step),out:Spot[]=[];let i=1
 for(let k=0;k<=n;k++){const s=total*k/n;while(i<line.length-1&&at[i]!<s)i++;const [a,b]=line[i-1]!,[c,d]=line[i]!,t=(s-at[i-1]!)/(at[i]!-at[i-1]!||1);out.push([a+(c-a)*t,b+(d-b)*t])}
 return out
}
// Ways that lead into the round crossing end under its rim.
const trim=(w:Walk):Walk=>({...w,line:w.line.filter(([x,z])=>Math.hypot(x-stationCross.x,z-stationCross.z)>stationCross.r-.4)})
export const avenue=lay([[court.x+court.r-.5,court.z],[stationCross.x-stationCross.r+.4,stationCross.z]],1.5,6)
export const pierBranch=lay([[court.x+1.5,court.z-court.r+.3],[-44.3,-106],[-45.5,-108.6],[-48,-109.55],[pierGate.x+.2,pierGate.z]],.95,4)
export const harbourWays:readonly Walk[]=[avenue,lay(harbourBay,1.2),pierBranch,trim(ruled(upTo(hillBusLane))),trim(ruled(slopeTopLane)),
 // From the stairs to the bridge of the lighthouse, the ways round the park, and the lay-by.
 ruled([...highlandLanes[1],...highlandLanes[2].slice(1)]),ruled(from(parkLanes[0])),trim(ruled(from(parkLanes[1]))),ruled(from(parkLanes[2])),ruled(upTo(from(parkLanes[3]))),ruled(from(parkLanes[4])),{...ruled(hillBayWay.map(([,z]):Spot=>[highlandLanes[2][5][0]+2.66,z]),1.2),across:4}]
/** The paths to the friends' doors, which come and go with their houses. */
export const hamletWays:readonly Walk[]=hamletLanes.map(line=>ruled(from(line),.95))
/** Is this spot on the bricks, or within `margin` of them? */
export const onHarbourWalk=(x:number,z:number,margin=0)=>x<58&&z<-64&&(Math.hypot(x-court.x,z-court.z)<court.r+margin||Math.hypot(x-stationCross.x,z-stationCross.z)<stationCross.r+margin||harbourWays.some(({line,half})=>line.some(([a,b])=>Math.hypot(x-a,z-b)<half+.2+margin)))
/** One ring of a round court as a closed way. */
export const ring=(o:{x:number,z:number},radius:number):Spot[]=>{const n=Math.round(radius*Math.PI*2/.38);return Array.from({length:n+1},(_,i)=>[o.x+radius*Math.cos(i/n*Math.PI*2),o.z+radius*Math.sin(i/n*Math.PI*2)] as const)}
