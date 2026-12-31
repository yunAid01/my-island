import {fireSeats,fireSite} from './campfire.ts'
import {highlandLevel} from './highland.ts'
import {parkFire,parkFireSeats} from './park-plan.ts'
import {longBenches} from './long-shore.ts'
import {restBenches} from './lighthouse.ts'
import {depotSeats} from '../island-bus/lines/depot.ts'
import {shelterSeats} from '../island-bus/lines/shelters.ts'
import {seaBenchSeats} from './sea-bench.ts'
import {groundSeats} from '../sports/ground-plan.ts'
import {bathBenchSeats,bathSeats} from '../bathhouse/site.ts'
import {parkSeats,type ParkSeat} from './park-seats.ts'

// Two friends to a log round the plaza's fire, each on a cushion. The cushion
// top lies at .535 m, and a resting body sits .4 m above its feet.
export const cushionAt=.48,cushionTop=.535
type Point={x:number,z:number}
const roundFire=(fire:Point,logs:readonly Point[],ground:number):ParkSeat[]=>logs.flatMap(log=>{
 const yaw=Math.atan2(fire.x-log.x,fire.z-log.z)
 return [-cushionAt,cushionAt].map(side=>({x:log.x+side*Math.cos(yaw),z:log.z-side*Math.sin(yaw),yaw,y:ground+cushionTop-.4,fire}))
})
export const fireRestSeats:readonly ParkSeat[]=roundFire(fireSite,fireSeats,0)
export const parkFireRestSeats:readonly ParkSeat[]=roundFire(parkFire,parkFireSeats,highlandLevel)
// The look-out benches at the far ends stand on the level lawn; seat top .5 m.
export const longRestSeats:readonly ParkSeat[]=longBenches.flatMap(([x,z,yaw])=>[-.42,.42].map(side=>({x:x+side*Math.cos(yaw),z:z-side*Math.sin(yaw),yaw,y:.1})))
// Beside the lamp of the small rock half way to the lighthouse.
const rockSeats:readonly ParkSeat[]=restBenches.flatMap(({x,z,yaw})=>[-.42,.42].map(side=>({x:x+side*Math.cos(yaw),z:z-side*Math.sin(yaw),yaw,y:highlandLevel+.11})))
export const restSeats:readonly ParkSeat[]=[...parkSeats,...parkFireRestSeats,...fireRestSeats,...longRestSeats,...rockSeats,...seaBenchSeats,...depotSeats,...shelterSeats,...bathSeats,...bathBenchSeats,...groundSeats(highlandLevel)]
export const restSeatAt=(x:number,z:number)=>restSeats.find(s=>Math.abs(x-s.x)<.3&&Math.abs(z-s.z)<(s.swing===undefined?.3:1.15))
// From how far one may sit down: over the rim of a bath it takes a longer step.
export const seatReach=(s:ParkSeat)=>s.bath?2.1:s.sea?1.9:1.45
