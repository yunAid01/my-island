import {boardwalkY,longBenches,nearLongLane} from './long-shore.ts'
import {seaBenchBlocked,seaBenchReserved} from './sea-bench.ts'
import {growingBlocked} from '../farming/growing-grounds.ts'
import {greenTreeBlocked} from './harbor-green.ts'
import {plazaBlocked} from '../plaza/plaza.ts'
import {homeSolid} from './sites.ts'
import {capeTreeBlocked,nearCapeTree} from './cape-trees.ts'
import {highlandBlocked,highlandReserved} from './highland.ts'
import {hamletLots,terrace} from './hamlet.ts'
import {campfireBlocked,nearCampfire} from './campfire.ts'
import {stationBlocked} from '../island-rail/footing.ts'
import {nearHomeRoad,roadDeck} from './roads.ts'
import {slopeReserved} from './hill-slope.ts'
import {inTunnel} from '../island-rail/grade.ts'
import {mouthBlocked,nearMouth} from '../island-rail/mouth.ts'
import {depotReserved} from '../island-bus/lines/depot.ts'
import {shelterBlocked,shelterReserved} from '../island-bus/lines/shelters.ts'
import {railNear} from '../island-rail/line.ts'
import {railScale} from '../island-rail/size.ts'
import {nearStop} from '../island-rail/stops.ts'

// Everything that came with the wider island: the line and its platforms, the
// homes with their roads and bridges, and the neighbours' terraces.
export function wideReserved(x:number,z:number,margin=0){
 return !inTunnel(z)&&(railNear(x,z)?.d??99)<2.7*railScale+margin||nearMouth(x,z,margin)||depotReserved(x,z,margin)||shelterReserved(x,z,margin)||!!nearStop(x,z,.7+margin)||
  highlandReserved(x,z,margin)||slopeReserved(x,z,margin)||homeSolid(x,z,1.1+margin)||nearCampfire(x,z,margin)||nearCapeTree(x,z,margin)||
  nearHomeRoad(x,z,1.7+margin)||nearLongLane(x,z,margin)||boardwalkY(x,z)!==undefined||longBenches.some(([a,b])=>Math.hypot(x-a,z-b)<1.5+margin)||seaBenchReserved(x,z,margin)||roadDeck(x,z)!==undefined||
  hamletLots.some(([a,b])=>Math.abs(x-a)<terrace.half+margin&&z>b-terrace.back-margin&&z<b+terrace.front+margin)
}
// What a walker bumps into there; the train itself is checked as it passes.
export const wideBlocked=(x:number,z:number)=>highlandBlocked(x,z)||shelterBlocked(x,z)||mouthBlocked(x,z)||plazaBlocked(x,z)||campfireBlocked(x,z)||longBenches.some(([a,b])=>Math.hypot(x-a,z-b)<.8)||seaBenchBlocked(x,z)||stationBlocked(x,z)||capeTreeBlocked(x,z)||greenTreeBlocked(x,z)||growingBlocked(x,z)
