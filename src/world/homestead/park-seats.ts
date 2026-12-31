import {highlandLevel} from './highland.ts'
import {parkBenches,parkGazebo,parkSwings,swingFrame} from './park-plan.ts'

// Every place to sit in the hill park. A friend is recognised by the spot
// alone, so nothing new has to travel between players.
export type ParkSeat={x:number,z:number,yaw:number,swing?:number,y?:number,fire?:{x:number,z:number},sea?:true,bath?:true,out?:{x:number,z:number}}
const turned=(x:number,z:number,yaw:number,side:number,forward:number):ParkSeat=>({
 x:x+side*Math.cos(yaw)+forward*Math.sin(yaw),z:z-side*Math.sin(yaw)+forward*Math.cos(yaw),yaw})
export const gazeboSides=[30,150,210,330].map(d=>d*Math.PI/180)
export const gazeboBench=1.55
export const parkSeats:readonly ParkSeat[]=[
 ...parkBenches.flatMap(([x,z,yaw])=>[-.5,.5].map(side=>turned(x,z,yaw,side,.08))),
 ...gazeboSides.map(a=>({x:parkGazebo.x+gazeboBench*Math.cos(a),z:parkGazebo.z+gazeboBench*Math.sin(a),yaw:Math.atan2(-Math.cos(a),-Math.sin(a))})),
 ...parkSwings.flatMap(({x,z},i)=>[0,1].map(j=>({x:x+(j?1:-1)*swingFrame.gap,z,yaw:0,swing:i*2+j})))
]
export const parkSeatAt=(x:number,z:number)=>parkSeats.find(s=>Math.abs(x-s.x)<.3&&Math.abs(z-s.z)<(s.swing===undefined?.3:1.15))
export const seatFloor=highlandLevel
// The ropes hang from the bar like a real pendulum: length sets the rhythm.
export const swingBar=2.45,swingSeat=.38
const pace=Math.sqrt(9.8/(swingBar-swingSeat))
export const swingAngle=(seconds:number,i:number,reach:number)=>reach*Math.sin(pace*seconds+i*1.1)
// Feet of a rider whose whole body leans with the ropes.
export const swingFeet=(angle:number)=>({y:seatFloor+swingBar*(1-Math.cos(angle)),z:-swingBar*Math.sin(angle)})
