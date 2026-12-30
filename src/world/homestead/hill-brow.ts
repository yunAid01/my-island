import {activeCliffGuards} from './highland.ts'
import {stairs,stepCentre} from './hill-steps.ts'
import {smooth} from '../smooth.ts'
import {shoulderPosts} from './hill-shoulder.ts'
import {hillSlope,slopeOpen,slopePoint,slopeY} from './hill-slope.ts'
import {railStair,stairPoint} from './rail-stairs.ts'

// The brow of the hill over the plaza. Each rail stands just past the line
// where walking already stops, so it needs no collision of its own. It starts
// and ends on a post or a boulder that is there already. World metres.
type Point=readonly [number,number]
const step=(side:number):Point=>[stepCentre(stairs.top)+side*stairs.half,stairs.top]
export type BrowRail={points:Point[],shared:readonly [boolean,boolean],start?:number}
// The road up the slope has a rail on its open side, a metre and a bit above
// the stones, and on both sides near the bottom, before it reaches the cliff.
export const slopeEdge=hillSlope.half+.28
export const slopeRails:readonly {side:1|-1,from:number,to:number}[]=[{side:1,from:4.6,to:slopeOpen},{side:-1,from:4.6,to:21}]
// Where the road lies against the brow, the rail stands just behind its kerb.
const rim=Array.from({length:6},(_,i)=>{const s=slopeOpen-11.4+i*1.86;return slopePoint(s,-slopeEdge-.6*smooth(slopeOpen-2,slopeOpen-5,s))})
export function browRails():BrowRail[]{
 const guards=activeCliffGuards(),west=guards[guards.length-1]!.to
 return [
  // The western rim round behind the rocks of the tunnel to the road up the slope.
  {points:[west,...shoulderPosts,[-36.8,-62.5],...rim],shared:[true,false]},
  // From the slope to the boulders of the falls.
  {points:[slopePoint(slopeOpen,slopeEdge),[-20.5,-66.85],[-18.4,-66.95]],shared:[true,false],start:slopeY(slopeOpen)},
  // From the eastern boulders to the hill steps.
  {points:[[17.9,-62.85],step(-1)],shared:[false,true]},
  // From the hill steps past the tunnel to the railway stair.
  {points:[step(1),[26,-63.1],[28.2,-63.5],[30.5,-63.4],[32.8,-63.2],[35,-62.8],[37,-62.9],[37.5,-65],[37.5,-67.2],[37.6,-69.4],[39.3,-70.6],[41.6,-70.75],[44,-70.9],[46.4,-71.05],[48.9,-71.3],stairPoint(railStair.top,-railStair.side)],shared:[true,true]}
 ]
}
