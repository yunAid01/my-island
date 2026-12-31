import {nearLines} from '../land/near.ts'
import {parkLanes} from '../homestead/hill-park.ts'
import {gateLanes} from '../homestead/gate-lanes.ts'
import {slopeWay} from '../homestead/hill-slope.ts'
import {hillBusLane,slopeFootLanes,slopeTopLane} from '../homestead/hill-bus-lane.ts'
import {lanternSquare,stationSquares} from '../island-bus/station-squares.ts'
import {wideLanes} from '../island-bus/lines/verges.ts'
import {lawnWalk} from '../homestead/hamlet.ts'
import {bayLanes,hillBays} from '../island-bus/station-bay.ts'
import {platformScale} from '../island-rail/size.ts'
import {stops,stopPoint} from '../island-rail/stops.ts'
import {highlandLanes,hillTerminal} from '../homestead/highland.ts'
import {officeLane} from '../build/office.ts'
import {greenLanes} from '../homestead/harbor-green.ts'
// World metres. All civic sites keep their existing interaction/save identities.
export const concertSite={x:26,z:37} as const
export const nurserySite={x:-19,z:56.5} as const
// The vehicle shop, on the shopping street between 꾸익 건설 and the furniture shop.
export const garageSite={x:-37.55,z:29.35} as const
// Its first lot by the harbour stays level, for what players keep there.
const firstGarage={x:25,z:58} as const
// The grand terminal stands on the hill, over the railway tunnel, and the
// exchange right behind the plaza, east of the lane to the falls.
export const stationSite=hillTerminal
export const exchangeSite={x:16,z:-30.6} as const
// Its first lot by the west road stays level, for what players keep there.
const firstExchange={x:-68.4,z:31.4} as const
export const petSite={x:-18.55,z:30.2} as const
// The east end of the shopping street. Two mushrooms of the shared catalogue
// stand before its corners, so it keeps a step back from the road.
export const hammerShopSite={x:14.15,z:29.6} as const
export const mineSite={x:13.6,z:-60.35,w:4.5,d:3.6} as const
export const mineShopSite={x:28.2,z:-46.4} as const
// End of each station's steps on the side facing the nearest crossing.
function steps(i:number,side:1|-1){
 const stop=stops[i]!,p=stopPoint(stop,side*(stop.half+1.45*platformScale),-1.9*platformScale)
 return [p.x,p.z] as const
}
// Fish and farm markets share one square on the lane behind the harbour.
export const marketSquare={x:11.6,z:69.4} as const
// The tackle shop, on the lane west of the orchard market.
export const tackleSite={x:-11,z:69.2} as const
// 보따 하우스 stands on the friends' lawn, behind 지원's and 예진's homes. Its first
// lot by the market lane stays level, and is lawn again.
export const bottaSite={x:52.5,z:80.3} as const
const firstBotta={x:10.9,z:55} as const
export const districtPlots=[
 {p:concertSite,w:6,d0:-4,d1:4.2},
 {p:nurserySite,w:9.6,d0:-8.4,d1:5.8},
 {p:firstGarage,w:4.5,d0:-3.2,d1:6.3},
 {p:firstExchange,w:10,d0:-4.6,d1:7.8},
 {p:marketSquare,w:10.2,d0:-4.8,d1:5},
 {p:tackleSite,w:5,d0:-4.7,d1:5.5},
 {p:firstBotta,w:9.5,d0:-5.5,d1:5.5},
 {p:bottaSite,w:9.5,d0:-5.5,d1:5.5}
] as const
// The southern spine continues from the original promenade; branches meet public
// front doors, not private interiors or rear walls. All paths are ground-following.
export const districtLanes=[
 [[-1.9,53],[0,55],[0,78]],
 [[0,62.5],[-19,62.5]], [[-19,62.5],[-19,60.4]],
 
 [[0,62.5],[20,62.5]],
 [[-11,72.6],[20,72.6]],
 [[-1.6,34.35],[19.8,34.35]], [[19.8,34.35],[19.8,41.7]], [[19.8,41.7],[26,41.7]], [[26,41.7],[26,40.1]],
 // North from the fir to the falls, then along the cliff to the mine.
 [[0,-9],[0,-18.6]], [[0,-28.2],[0,-40.6],[mineSite.x,-40.6],[24.6,-40.6]], [[28.6,-36.6],[mineShopSite.x,-39],[mineShopSite.x,mineShopSite.z+2.85]], [[mineSite.x,-40.6],[mineSite.x,mineSite.z+mineSite.d+1.05]],
 // A level landing and a wide forecourt at the foot of the portico.
 [[exchangeSite.x,-23.4],[exchangeSite.x,exchangeSite.z+5.15]],
 [[exchangeSite.x-3.4,-24.5],[exchangeSite.x+3.4,-24.5]],
 // Out to the four level crossings, passing the end steps of each platform.
 // Beside each platform lies the stop of a minibus.
 ...gateLanes,...bayLanes,...wideLanes,
 [[-19,62.5],[-22,64.2],[-23.4,66.6]],
 // Round the neighbours' terraces above the beach, and to the harbour station.
 [[-27,72.4],[-25.8,77.5],[-25.8,86]], [[-39,77.2],[-35,81],[-30.6,83.6],[-25.8,86],[-21,88]], [[1.2,86.2],[5,85.7],steps(4,1)],
 lawnWalk,
 // Doorsteps of the shops that line the high road.
 [[3.4,15.2],[9.4,15.2]], [[petSite.x,34.35],[petSite.x,petSite.z+2.85]],
 [[-90,-30.6],steps(2,1)],...stationSquares,...lanternSquare,
 // Over the causeway to the friends' houses on the new lawn.
 ...greenLanes,
 // Up the stairs to the terminal on the hill, and on to the lighthouse.
 ...highlandLanes,...parkLanes,hillBusLane,slopeTopLane,...slopeFootLanes,...hillBays,
 // Past the campfire, round behind the plaza, and on to the garden lanes.
 [[-5,-23.4],[-16,-23.4],[-20.5,-23.2],[-24.5,-21.08]], [[5,-23.4],[16,-23.4],[20.5,-23.2],[24.5,-21.08]],
 [[hammerShopSite.x,34.35],[hammerShopSite.x,hammerShopSite.z+2.85]],
 // To the order window of 꾸익 건설.
 officeLane
] as const
// The road up the slope lies on its own walls, so it is not paved with the rest.
export const slopeLane=slopeWay.filter((_,i)=>i%2===0)
const beside=nearLines([...districtLanes,slopeLane])
export const districtLane=(x:number,z:number,width=1.25)=>beside(x,z,width)
export function districtGrade(x:number,z:number){
 let influence=0
 for(const {p,w,d0,d1} of districtPlots){
  const dx=Math.max(0,Math.abs(x-p.x)-w),dz=Math.max(0,p.z+d0-z,z-p.z-d1)
  if(dx>=1.5||dz>=1.5)continue
  const edge=Math.hypot(dx,dz)
  const t=Math.max(0,Math.min(1,1-edge/1.5))
  influence=Math.max(influence,t*t*(3-2*t))
 }
 return influence
}
