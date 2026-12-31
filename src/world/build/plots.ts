import {nearLines} from '../land/near.ts'
import {capeAt} from '../homestead/capes.ts'
import {highlandLanes,highlandOutside} from '../homestead/highland.ts'
import {highlandLevel} from '../homestead/hill-steps.ts'
import {nearHomeRoad} from '../homestead/roads.ts'
import {hillLot,hillLotSite,homeSites} from '../homestead/sites.ts'
import {hillFence,seaGate} from '../homestead/hill-fence.ts'
import {nearCrossing} from '../homestead/lighthouse.ts'
import {hamletLanes} from '../residents/club/hill-footprint.js'

export {hillLot}
// Where each member builds: four have an island of their own, a fifth has the
// lawn round the house on the hill, from the sea stairs to the way to the lighthouse.
type Point={x:number,z:number}
// Just inside the fence.
export const hillPlot=[
 {left:hillFence.left+.35,right:hillFence.right-.35,back:-152,front:hillFence.front-.35},
 {left:36,right:61.5,back:-178,front:-152}
] as const
// Only the lawn on top counts, not the shore below the cliff.
export const plotHome=(role:number):Point|undefined=>homeSites[role]??(role===hillLot?hillLotSite:undefined)
export function onPlot(role:number,x:number,z:number){
 if(role!==hillLot)return capeAt(x,z)===role
 return hillPlot.some(p=>x>p.left&&x<p.right&&z>=p.back&&z<p.front)&&highlandOutside(x,z)<-.6&&!nearCrossing(x,z)
}
// The way out that always stays open. Everybody's road to the lighthouse runs along
// the yard on the hill, so it counts there as well as the way to the door.
const hillWay=nearLines([hamletLanes[0]!,[[seaGate.x-1,seaGate.z],[seaGate.x+1.6,seaGate.z]],...highlandLanes])
export const nearWay=(role:number,x:number,z:number,width:number)=>role===hillLot?hillWay(x,z,width):nearHomeRoad(x,z,width)
// The building table looks down at a slant: higher ground needs an earlier aim.
export function plotView(role:number):Point|undefined{
 const h=plotHome(role)
 return h&&(role===hillLot?{x:44,z:-134-highlandLevel*.77}:{x:h.x,z:h.z+9})
}
