import {nearLines} from '../land/near.ts'
import {capeAt} from '../homestead/capes.ts'
import {highlandLanes,highlandOutside} from '../homestead/highland.ts'
import {highlandLevel} from '../homestead/hill-steps.ts'
import {nearHomeRoad} from '../homestead/roads.ts'
import {hillLot,hillLotSite,homeSites} from '../homestead/sites.ts'
import {hillFence,roadGateWay,seaGate} from '../homestead/hill-fence.ts'
import {nearCrossing} from '../homestead/lighthouse.ts'
import {hamletLanes} from '../residents/club/hill-footprint.js'

import {boardwalks,longCoasts,longLanes} from '../homestead/long-shore.ts'

export {hillLot}
// Where each member builds: four have an island of their own, a fifth has the
// lawn round the house on the hill, from the sea stairs to the way to the lighthouse.
type Point={x:number,z:number}
// Just inside the fence.
export const hillPlot=[
 {left:hillFence.left+.35,right:hillFence.right-.35,back:-152,front:hillFence.front-.35},
 {left:36,right:61.5,back:-178,front:-152}
] as const
// The low land north of the cliff is the back yard: lawn and beach out to the wash.
// The cliff between the two is no ground for anybody.
export const backYard={x:48,z:-180,left:26,right:76,back:-208,front:-146} as const
const onBackYard=(x:number,z:number)=>x>backYard.left&&x<backYard.right&&z>backYard.back&&z<backYard.front&&highlandOutside(x,z)>3.6&&longCoasts[3]!.gap(x,z)>-3
export const plotHome=(role:number):Point|undefined=>homeSites[role]??(role===hillLot?hillLotSite:undefined)
export function onPlot(role:number,x:number,z:number){
 if(role!==hillLot)return capeAt(x,z)===role
 return onBackYard(x,z)||hillPlot.some(p=>x>p.left&&x<p.right&&z>=p.back&&z<p.front)&&highlandOutside(x,z)<-.6&&!nearCrossing(x,z)
}
// The way out that always stays open. Everybody's road to the lighthouse runs along
// the yard on the hill, so it counts there as well as the way to the door.
// So do the boardwalk and the path to the bench in the back yard, a little wider.
const shoreWay=nearLines([longLanes[3]!,[[boardwalks[1].from,boardwalks[1].z],[boardwalks[1].to,boardwalks[1].z]]])
const hillWay=nearLines([hamletLanes[0]!,[[seaGate.x-1,seaGate.z],[seaGate.x+1.6,seaGate.z]],roadGateWay,...highlandLanes])
export const nearWay=(role:number,x:number,z:number,width:number)=>role===hillLot?hillWay(x,z,width)||shoreWay(x,z,width+.3):nearHomeRoad(x,z,width)
// The building table looks down at a slant: higher ground needs an earlier aim.
export function plotView(role:number):Point|undefined{
 const h=plotHome(role)
 return h&&(role===hillLot?{x:44,z:-134-highlandLevel*.77}:{x:h.x,z:h.z+9})
}
