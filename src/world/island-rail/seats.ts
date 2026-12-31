import {railAt} from './line.ts'
import {coachOffsets,trainAt} from './timetable.ts'
import {railLevel} from '../homes/home.ts'
import {railScale} from './size.ts'

// Model sizes, except `truck`: where a car is held, in metres of line.
export const railTop=.34,truck=1.75*railScale,coachFloor=.86,cushion=.3
// Two bays of facing benches in each coach. `y` is the top of the cushion.
export const coachSeats=[-1.98,-.62,.62,1.98].map((z,i)=>({x:0,y:coachFloor+cushion,z,yaw:i%2?Math.PI:0}))
export const railPoint=(d:number)=>{const p=railAt(d);return {x:p.x,y:railLevel(d)+railTop*railScale,z:p.z}}
// A car hangs between two points of the line, like the drawn one.
export function carAt(distance:number){
 const a=railPoint(distance+truck),b=railPoint(distance-truck)
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,yaw:Math.atan2(a.x-b.x,a.z-b.z)}
}
type Place={x:number,y:number,z:number,yaw:number}
const inCar=(car:Place,q:Place):Place=>{
 const c=Math.cos(car.yaw),s=Math.sin(car.yaw),x=q.x*railScale,z=q.z*railScale
 return {x:car.x+x*c+z*s,y:car.y+q.y*railScale,z:car.z-x*s+z*c,yaw:car.yaw+q.yaw}
}
export const isSeat=(n:unknown):n is number=>Number.isInteger(n)&&(n as number)>=0&&(n as number)<8
// Seats 0 to 3 are in the first coach, 4 to 7 in the tail coach.
export function riderAt(seat:number,seconds:number){
 const car=carAt(trainAt(seconds).distance+coachOffsets[seat>3?2:1]),q=coachSeats[seat%4]!
 return inCar(car,q)
}
// Two pets sit on the bench, one at either elbow. The next two stand by the open
// door in the middle of the coach and look out, a pair for every friend. They
// ride in their friend's coach, which for the fifth is the tail one.
export function petAt(role:number,index:number,seconds:number){
 const car=carAt(trainAt(seconds).distance+coachOffsets[role>3?2:1]),q=coachSeats[role%4]!,side=index%2?1:-1
 if(index<2)return inCar(car,{...q,x:side*.6})
 const door=role%2?1:-1
 return inCar(car,{x:door*(index%2?.76:.27),y:coachFloor+.02,z:role%4>1?.25:-.25,yaw:door*Math.PI/2})
}
