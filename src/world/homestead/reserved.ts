import {seededLots} from '../community.ts'
import {homeSolid} from './sites.ts'
import {capeTreeBlocked,nearCapeTree} from './cape-trees.ts'
import {hamletLots,terrace} from './hamlet.ts'
import {campfireBlocked,nearCampfire} from './campfire.ts'
import {stationBlocked} from '../island-rail/footing.ts'
import {nearHomeRoad,roadDeck} from './roads.ts'
import {inTunnel} from '../island-rail/grade.ts'
import {railNear} from '../island-rail/line.ts'
import {railScale} from '../island-rail/size.ts'
import {nearStop} from '../island-rail/stops.ts'

// Everything that came with the wider island: the line and its platforms, the
// homes with their roads and bridges, and the neighbours' terraces.
export function wideReserved(x:number,z:number,margin=0){
 return !inTunnel(z)&&(railNear(x,z)?.d??99)<2.7*railScale+margin||!!nearStop(x,z,.7+margin)||
  homeSolid(x,z,1.1+margin)||nearCampfire(x,z,margin)||nearCapeTree(x,z,margin)||
  // The neighbour who strolls on the lawn away from the garden path.
  Math.hypot(x-seededLots[1][0],z-seededLots[1][1]-4.33)<1.9+margin||nearHomeRoad(x,z,1.7+margin)||roadDeck(x,z)!==undefined||
  hamletLots.some(([a,b])=>Math.abs(x-a)<terrace.half+margin&&z>b-terrace.back-margin&&z<b+terrace.front+margin)
}
// What a walker bumps into there; the train itself is checked as it passes.
export const wideBlocked=(x:number,z:number)=>campfireBlocked(x,z)||stationBlocked(x,z)||capeTreeBlocked(x,z)
