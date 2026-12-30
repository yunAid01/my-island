import {curve} from './curve.ts'
import {hillBusLane,slopeTopLane,stationCross} from './hill-bus-lane.ts'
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
export const harbourWays:readonly Walk[]=[avenue,pierBranch,trim(lay(hillBusLane)),trim(lay(slopeTopLane))]
/** Is this spot on the bricks, or within `margin` of them? */
export const onHarbourWalk=(x:number,z:number,margin=0)=>x<30&&z<-70&&(Math.hypot(x-court.x,z-court.z)<court.r+margin||Math.hypot(x-stationCross.x,z-stationCross.z)<stationCross.r+margin||harbourWays.some(({line,half})=>line.some(([a,b])=>Math.hypot(x-a,z-b)<half+.2+margin)))
/** One ring of a round court as a closed way. */
export const ring=(o:{x:number,z:number},radius:number):Spot[]=>{const n=Math.round(radius*Math.PI*2/.38);return Array.from({length:n+1},(_,i)=>[o.x+radius*Math.cos(i/n*Math.PI*2),o.z+radius*Math.sin(i/n*Math.PI*2)] as const)}
