import {railAt} from './line.ts'
import {coachOffsets,trainAt} from './timetable.ts'
import {railLevel} from '../home.ts'

export const railTop=.34,truck=1.75,coachFloor=.86
// Two bays of facing benches in each coach. `y` is the top of the cushion.
export const coachSeats=[-1.98,-.62,.62,1.98].map((z,i)=>({x:0,y:coachFloor+.36,z,yaw:i%2?Math.PI:0}))
export const railPoint=(d:number)=>{const p=railAt(d);return {x:p.x,y:railLevel(d)+railTop,z:p.z}}
// A car hangs between two points of the line, like the drawn one.
export function carAt(distance:number){
 const a=railPoint(distance+truck),b=railPoint(distance-truck)
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,yaw:Math.atan2(a.x-b.x,a.z-b.z)}
}
export const isSeat=(n:unknown):n is number=>Number.isInteger(n)&&(n as number)>=0&&(n as number)<8
// Seats 0 to 3 are in the first coach, 4 to 7 in the tail coach.
export function riderAt(seat:number,seconds:number){
 const car=carAt(trainAt(seconds).distance+coachOffsets[seat>3?2:1]),q=coachSeats[seat%4]!,c=Math.cos(car.yaw),s=Math.sin(car.yaw)
 return {x:car.x+q.z*s,y:car.y+q.y,z:car.z+q.z*c,yaw:car.yaw+q.yaw}
}
