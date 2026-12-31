import {fireSeats,fireYaw} from './campfire.ts'
import {longBenches} from './long-shore.ts'
import {terminalSeats} from '../island-bus/terminal.ts'
import {seaBenchSeats} from './sea-bench.ts'
import {bathBenchSeats,bathSeats} from '../bathhouse/site.ts'
import {parkSeats,type ParkSeat} from './park-seats.ts'

// Two friends to a log round the plaza's fire, each on a cushion. The cushion
// top lies at .535 m, and a resting body sits .4 m above its feet.
export const cushionAt=.48,cushionTop=.535
export const fireRestSeats:readonly ParkSeat[]=fireSeats.flatMap(log=>{
 const yaw=fireYaw(log)
 return [-cushionAt,cushionAt].map(side=>({x:log.x+side*Math.cos(yaw),z:log.z-side*Math.sin(yaw),yaw,y:cushionTop-.4,fire:true as const}))
})
// The look-out benches at the far ends stand on the level lawn; seat top .5 m.
export const longRestSeats:readonly ParkSeat[]=longBenches.flatMap(([x,z,yaw])=>[-.42,.42].map(side=>({x:x+side*Math.cos(yaw),z:z-side*Math.sin(yaw),yaw,y:.1})))
export const restSeats:readonly ParkSeat[]=[...parkSeats,...fireRestSeats,...longRestSeats,...seaBenchSeats,...terminalSeats,...bathSeats,...bathBenchSeats]
export const restSeatAt=(x:number,z:number)=>restSeats.find(s=>Math.abs(x-s.x)<.3&&Math.abs(z-s.z)<(s.swing===undefined?.3:1.15))
// From how far one may sit down: over the rim of a bath it takes a longer step.
export const seatReach=(s:ParkSeat)=>s.bath?2.1:s.sea?1.9:1.45
