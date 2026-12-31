import {stairs,highlandLevel,stairY,stepCentre} from './hill-steps.ts'
import {railStairGround,railStairNear} from './rail-stairs.ts'
import {westStationLayout} from './station-layout.ts'
import {expressTree} from './west-express-geometry.js'
import {nearPoints} from '../land/near.ts'
import {descentGround,descentShape,hillParkBlocked,parkReserved} from './hill-park.ts'
import {smooth} from '../smooth.ts'
import {shoulderGround,shoulderRise} from './hill-shoulder.ts'
import {slopeGround} from './hill-slope.ts'
import {cascadeBlocked} from './cascade-footprint.ts'
import {crossingY,crossings,isletRise,nearCrossing,onIslet,onTower,rest,tower,restBlocked,spot,towerGround,towerWall} from './lighthouse.ts'
import {highlandOutside} from './hill-lawn.ts'
import {headlandEast,headlandStrand} from '../sports/headland.ts'
import {northGuardBlocked} from './cliff-rim.ts'
import {hillFenceBlocked,hillFenceReserved} from './hill-fence.ts'
import {sportsBlocked,sportsReserved} from '../sports/ground-plan.ts'
export {highlandOutside} from './hill-lawn.ts'
export {type CliffGuard,highlandCliffGuards,activeCliffGuards,northGuardConnectorPaths,northGuardBlocked} from './cliff-rim.ts'

export {stairs,highlandLevel,stairY}
export const hillTerminal={x:28.5,z:-75} as const
// The lane leaves the road of the courts and meets the bridge square on.
export const lighthouseLane=74.2
const gate=[-8,-3,0].map(s=>{const {x,z}=spot(crossings[0]!,s);return [x,z] as const})
export const highlandLanes=[
 [[22.4,-40.6],[22.4,-48.9]],
 [[22.4,-64.4],[22.4,-104.5]],
 [[lighthouseLane,-104.5],[lighthouseLane,-129],...gate]
] as const
// A cliff falls from the lawn to a strip of sand. Heights are in terrain units.
export function highlandShape(x:number,z:number,h:number,level:number){
 if(z>-60)return h
 const rock=x>68?isletRise(x,z):0
 if(rock>0)h+=(level-h)*rock
 if(x<-84||x>headlandEast)return h
 const out=highlandOutside(x,z),sand=Math.max(smooth(14,5,out),headlandStrand(x,z))
 h+=(Math.max(h,-.45)-h)*sand
 // Blend the short level landing at the top step into the hill.
 const landing=smooth(4,1.8,Math.abs(x-stairs.x))*smooth(3,.4,Math.abs(z-stairs.top))
 return descentShape(x,z,h+(level-h)*Math.max(landing,smooth(4.4,.2,out),shoulderRise(x,z)))
}
// Floor of the stairs, the tower and the open hill; null is a wall or an edge,
// and undefined leaves the question to the rest of the island.
export function highlandGround(x:number,z:number,terrain:()=>number):number|null|undefined{
 const steps=railStairGround(x,z)
 if(steps!==undefined)return steps
 const descent=descentGround(x,z)
 if(descent!==undefined)return descent
 const slope=slopeGround(x,z)
 if(slope!==undefined)return slope
 if(z>stairs.bottom||x<-70||x>Math.max(headlandEast,tower.x+20))return undefined
 const side=Math.abs(x-stepCentre(z))
 if(z>stairs.top&&side<stairs.half+.55){
  const y=stairY(z)
  return side<stairs.half?y:y>.45?null:undefined
 }
 if(onTower(x,z)){const y=towerGround(x,z);return y===null?null:highlandLevel+y}
 const deck=crossingY(x,z)
 if(deck!==undefined)return deck===null?null:highlandLevel+deck
 if(onIslet(x,z))return highlandLevel
 const shoulder=shoulderGround(x,z,terrain)
 if(shoulder!==undefined)return shoulder
 if(z>-62.5)return undefined
 const y=terrain()
 return y>6.1&&(z>-74&&Math.abs(x)<37||highlandOutside(x,z)<-1)?y:undefined
}
// A few trees along the way; the rest of the lawn is free for everybody's own plans.
export const highlandTrees=[[38.6,-63.6],[39.5,-86],[19,-87],[26,-100.5],[-20,-72],[-27,-71],[-32,-84],[-50,-88],[-54,-112],[-33,-106],[-14,-105.4],[22,-138],[50,-128],[58.6,-112.5],[25,-133]] as const
// Boulders and the stream above the falls.
const torrent=(x:number,z:number,margin=0)=>Math.abs(x)<15.5+margin&&z>-94-margin&&z<-60
const nearHillTree=nearPoints(highlandTrees)
// Two of the trees make way for the station in the west.
const nearTrunk=[nearHillTree,nearPoints(highlandTrees.map(([a,b])=>expressTree(a,b)))] as const
export const highlandBlocked=(x:number,z:number)=>z<-50&&(northGuardBlocked(x,z)||hillParkBlocked(x,z)||sportsBlocked(x,z)||hillFenceBlocked(x,z)||cascadeBlocked(x,z)||onTower(x,z)&&towerWall(x,z)||restBlocked(x,z)||nearTrunk[westStationLayout()?1:0](x,z,.95))
export const highlandReserved=(x:number,z:number,margin=0)=>z<-48&&(railStairNear(x,z,margin)||parkReserved(x,z,margin)||sportsReserved(x,z,margin)||hillFenceReserved(x,z,margin)||torrent(x,z,.6+margin)||Math.abs(x-stairs.x)<stairs.half+.9+margin&&z>stairs.top-1||onTower(x,z,1.2+margin)||Math.hypot(x-rest.x,z-rest.z)<rest.paved+margin||nearCrossing(x,z,margin)||nearHillTree(x,z,1.9+margin))
