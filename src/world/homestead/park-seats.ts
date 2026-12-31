import {highlandLevel} from './highland.ts'
import {parkBenches,parkGazebo,parkSwing} from './hill-park.ts'

// Every place to sit in the hill park. A friend is recognised by the spot
// alone, so nothing new has to travel between players.
export type ParkSeat={x:number,z:number,yaw:number,swing?:0|1,y?:number,fire?:true,sea?:true,bath?:true,out?:{x:number,z:number}}
const turned=(x:number,z:number,yaw:number,side:number,forward:number):ParkSeat=>({
 x:x+side*Math.cos(yaw)+forward*Math.sin(yaw),z:z-side*Math.sin(yaw)+forward*Math.cos(yaw),yaw})
export const gazeboSides=[60,120,240,300].map(d=>d*Math.PI/180)
export const gazeboBench=1.55
export const parkSeats:readonly ParkSeat[]=[
 ...parkBenches.flatMap(([x,z,yaw])=>[-.5,.5].map(side=>turned(x,z,yaw,side,.08))),
 ...gazeboSides.map(a=>({x:parkGazebo.x+gazeboBench*Math.cos(a),z:parkGazebo.z+gazeboBench*Math.sin(a),yaw:Math.atan2(-Math.cos(a),-Math.sin(a))})),
 ...([0,1] as const).map(swing=>({x:parkSwing.x+(swing?1:-1)*parkSwing.gap,z:parkSwing.z,yaw:0,swing}))
]
export const parkSeatAt=(x:number,z:number)=>parkSeats.find(s=>Math.abs(x-s.x)<.3&&Math.abs(z-s.z)<(s.swing===undefined?.3:1.15))
export const seatFloor=highlandLevel
// The ropes hang from the bar like a real pendulum: length sets the rhythm.
export const swingBar=2.45,swingSeat=.38
const pace=Math.sqrt(9.8/(swingBar-swingSeat))
export const swingAngle=(seconds:number,i:number,reach:number)=>reach*Math.sin(pace*seconds+i*1.1)
// Feet of a rider whose whole body leans with the ropes.
export const swingFeet=(angle:number)=>({y:seatFloor+swingBar*(1-Math.cos(angle)),z:-swingBar*Math.sin(angle)})
