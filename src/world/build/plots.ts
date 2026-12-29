import {capeAt} from '../homestead/capes.ts'
import {highlandLanes} from '../homestead/highland.ts'
import {highlandLevel} from '../homestead/hill-steps.ts'
import {nearHomeRoad} from '../homestead/roads.ts'
import {hillLot,hillLotSite,homeSites} from '../homestead/sites.ts'
import {hamletLanes,hillFarm,hillYard} from '../residents/club/hill-footprint.js'

export {hillLot}
// Where each member builds: four have an island of their own, a fifth has the
// fenced lawn round the house on the hill.
type Point={x:number,z:number}
export const plotHome=(role:number):Point|undefined=>homeSites[role]??(role===hillLot?hillLotSite:undefined)
export function onPlot(role:number,x:number,z:number){
 if(role!==hillLot)return capeAt(x,z)===role
 const {left,right,back,front}=hillYard,f=hillFarm
 return x>left&&x<right&&z>back&&z<front&&!(Math.abs(x-f.x)<f.half+.4&&Math.abs(z-f.z)<f.half+.4)
}
// The way out that always stays open. Everybody's road to the north shore crosses
// the yard on the hill, so it counts there as well as the way to the door.
const hillWays=[hamletLanes[0]!,...highlandLanes]
export function nearWay(role:number,x:number,z:number,width:number){
 if(role!==hillLot)return nearHomeRoad(x,z,width)
 return hillWays.some(lane=>lane.slice(1).some(([u,v],i)=>{
  const [a,b]=lane[i]!,dx=u!-a!,dz=v!-b!,t=Math.max(0,Math.min(1,((x-a!)*dx+(z-b!)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a!-t*dx,z-b!-t*dz)<width
 }))
}
// The building table looks down at a slant: higher ground needs an earlier aim.
export function plotView(role:number):Point|undefined{
 const h=plotHome(role)
 return h&&(role===hillLot?{x:(hillYard.left+hillYard.right)/2,z:(hillYard.back+hillYard.front)/2-highlandLevel*.77}:{x:h.x,z:h.z+9})
}
