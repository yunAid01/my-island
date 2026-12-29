import {activeCliffGuards} from './highland.ts'
import {stairs,stepCentre} from './hill-steps.ts'
import {railStair,stairPoint} from './rail-stairs.ts'

// The brow of the hill over the plaza. Each rail stands just past the line
// where walking already stops, so it needs no collision of its own. It starts
// and ends on a post or a boulder that is there already. World metres.
type Point=readonly [number,number]
const step=(side:number):Point=>[stepCentre(stairs.top)+side*stairs.half,stairs.top]
export type BrowRail={points:Point[],shared:readonly [boolean,boolean]}
export function browRails():BrowRail[]{
 const guards=activeCliffGuards(),west=guards[guards.length-1]!.to
 return [
  // The western rim round to the boulders of the falls.
  {points:[west,[-37.5,-69],[-37.7,-66.7],[-37.6,-64.4],[-36.8,-62.5],[-34.6,-63.2],[-32.4,-63.9],[-30.2,-64.65],[-27.9,-65.35],[-25.6,-65.85],[-23.3,-66.2],[-21,-66.45],[-18.4,-66.75]],shared:[true,false]},
  // From the eastern boulders to the hill steps.
  {points:[[17.9,-62.85],step(-1)],shared:[false,true]},
  // From the hill steps past the tunnel to the railway stair.
  {points:[step(1),[26,-63.1],[28.2,-63.5],[30.5,-63.4],[32.8,-63.2],[35,-62.8],[37,-62.9],[37.5,-65],[37.5,-67.2],[37.6,-69.4],[39.3,-70.6],[41.6,-70.75],[44,-70.9],[46.4,-71.05],[48.9,-71.3],stairPoint(railStair.top,-railStair.side)],shared:[true,true]}
 ]
}
