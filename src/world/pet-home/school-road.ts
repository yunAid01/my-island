import {curve} from '../homestead/curve.ts'
import {gateLanes} from '../homestead/gate-lanes.ts'
import {homeRoads,roadBridges} from '../homestead/roads.ts'
import {onSlope,slopeWay} from '../homestead/hill-slope.ts'
import {homeSites} from '../homestead/sites.ts'
import {westStationLayout} from '../homestead/station-layout.ts'
import type {Spot} from '../homestead/wild-shore.ts'
import {walkingGround} from '../travel/journey.ts'
import {bayLeaving,roadPoint,type Way} from '../island-bus/lane.ts'
import {standAt} from '../island-bus/bay.ts'
import {bends,type Road} from '../island-bus/road.ts'
import {hillLine,hillWay} from '../island-bus/station-bay.ts'
import {village} from '../island-bus/trip.ts'

// The school bus drives the same roads as the minibuses and then on through the
// village: down the promenade to the gate of the kindergarten. A sample a metre.
const gate:readonly Spot[]=[[-34.5,62.6],[-25,62.5],[-12,62.5],[-4,62.3],[-.4,59],[-.2,52],[0,42]]
// Round the fir on the paving of the square, then past the campfire.
const court:readonly Spot[]=[[0,36],[0,24],[0,13]]
const inland:readonly (readonly Spot[])[]=[
 [...gate,[-3.5,35.6],[-14,34.5],[-24,34.35]],
 [...gate,[3.5,35.6],[11,34.4],[16.6,34.6],[19.2,37.4],[21.6,40.8]],
 [...gate,...court,[-2.6,5.6],[-6.4,.6],[-7.6,-6],[-5.4,-11],[-2.6,-14.8],[-6.6,-19.2],[-14,-22.9]],
 [...gate,...court,[-2.6,5.6],[-6.4,.6],[-7.6,-6],[-5.4,-11],[-2.6,-14.8],[-6.8,-19.6],[-7.4,-25],[-4.6,-31.5],[0,-37],[6,-40.4],[14,-40.6]]
]
/** Beyond the bridge the road runs on over the lawn; the bus turns there. */
const lawnStop=8
const even=(line:readonly Spot[])=>{
 const out:Spot[]=[line[0]!];let left=1
 for(let i=1;i<line.length;i++){
  let [a,b]=line[i-1]!;const [c,d]=line[i]!;let l=Math.hypot(c-a,d-b)
  while(l>=left){a+=(c-a)*left/l;b+=(d-b)*left/l;l-=left;left=1;out.push([a,b])}
  left-=l
 }
 return out
}
const near=(line:readonly Spot[],[x,z]:Spot)=>line.reduce((best,p,i)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(line[best]![0]-x,line[best]![1]-z)?i:best,0)
function soften(line:readonly Spot[]):readonly Spot[]{
 for(let pass=0;pass<6;pass++){const old=line;line=old.map((p,k)=>k&&k<old.length-1?[(old[k-1]![0]+p[0]*2+old[k+1]![0])/4,(old[k-1]![1]+p[1]*2+old[k+1]![1])/4]:p)}
 return line
}
function level(line:readonly Spot[]){
 let y=0
 const rise=line.map(([x,z])=>y=walkingGround('home',0,x,z)??y)
 return rise.map((h,k)=>k&&k<rise.length-1?(rise[k-1]!+h*2+rise[k+1]!)/4:h)
}
// `shared` is the part where the minibus of that home drives as well.
export type SchoolRoad=Road&{island:number,shared:readonly [number,number]}
const made:(SchoolRoad|undefined)[]=[]
/** Through the village as to the third islet, then up the slope and over the hill
 * to the lawn below the house. It ends before the lay-by of the hill's own bus. */
const uphill=22,shortOf=18
function hillRoad():SchoolRoad{
 const lane=gateLanes[2],turn=lane.findIndex(([x])=>x<-47),foot:readonly Spot[]=[...inland[2]!,...lane.slice(0,turn),...slopeWay.slice(4,uphill).filter((_,k)=>k%3===0)]
 const from=near(hillWay,slopeWay[uphill]!),line=soften(even([...curve(foot),...hillWay.slice(from,-shortOf)])),top=near(line,slopeWay.at(-1)!),slow=line.map(([x,z],k)=>k<top||onSlope(x,z,2)?village:99)
 return {line,rise:level(line),length:line.length-1,gate:-1e9,bridge:top,island:line.length-26,shared:[near(line,slopeWay[0]!)-20,line.length],side:1,far:-1,pace:bends(line).map((v,k)=>Math.min(v,slow[k]!))}
}
/** From the kindergarten to the lawn of a home. */
export function schoolRoad(i:number):SchoolRoad|undefined{
 if(i===hillLine&&westStationLayout())return made[i]??=hillRoad()
 if(!homeSites[i])return undefined
 return made[i]??=(()=>{
  const b=roadBridges()[i]!,road=homeRoads[i]!,start=road.slice(1,near(road,b.line[0]!)),after=near(road,b.line.at(-1)!)+1
  const raw=even([...curve([...inland[i]!,...gateLanes[i]!]),...start,...b.line,...road.slice(after,after+lawnStop+standAt+1)])
  const line=soften(raw),gate=near(line,gateLanes[i]!.at(-1)!),island=near(line,b.line.at(-1)!)
  return {line,rise:level(line),length:line.length-1,gate,bridge:near(line,b.line[0]!),island,shared:[gate-60,island+4],side:1,far:-1,pace:bends(line)}
 })()
}
/** Beside the standing bus: metres to its front, and to its right. */
export function besideBus(r:Road,way:Way,ahead:number,right:number){
 const p=roadPoint(r,way>0?standAt+ahead:r.length-standAt-ahead,way*bayLeaving(r,way)*right)
 return way>0?p:{...p,yaw:p.yaw+Math.PI}
}
