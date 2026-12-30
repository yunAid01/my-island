import {smooth} from '../smooth.ts'
import type {ParkSeat} from './park-seats.ts'

// The big bench on the southern tip, where the road along the harbour's arm
// ends in a small round terrace. It follows the terrace's edge and looks out
// over the open sea. Angles are measured from straight south. World metres.
export const seaTerrace={x:77.4,z:156.4,r:4.85,y:.05} as const
export const seaBench={r:5.3,half:.68,top:.5} as const
// Four friends, each with a pet on the cushion to one side.
const bay=2*seaBench.half/4,places=[0,1,2,3].map(i=>(i-1.5)*bay)
const at=(a:number,r:number):readonly [number,number]=>[seaTerrace.x+r*Math.sin(a),seaTerrace.z+r*Math.cos(a)]
export const seaAt=at
const set=(a:number,r:number=seaBench.r)=>{const [x,z]=at(a,r);return {x,z,yaw:a}}
const beside=.45/seaBench.r
export const personAngles=places.map(a=>a+beside),petAngles=places.map(a=>a-beside)
export const seaBenchSeats:readonly ParkSeat[]=personAngles.map(a=>({...set(a),y:seaBench.top-.4,sea:true as const}))
// One pet on the bench, the rest on the paving at their friend's feet.
export function petPlace(seat:number,n:number){
 if(n===0)return {...set(petAngles[seat]!),y:seaBench.top}
 return {...set(places[seat]!+[0,-.42,.42][(n-1)%3]!*bay,seaBench.r+[.95,1.05,1.05][(n-1)%3]!),y:seaTerrace.y}
}
export const seaLamps=[-.98,.98].map(a=>at(a,seaBench.r))
export const seaBenchReserved=(x:number,z:number,margin=0)=>Math.hypot(x-seaTerrace.x,z-seaTerrace.z)<7+margin
export function seaBenchBlocked(x:number,z:number){
 const u=x-seaTerrace.x,v=z-seaTerrace.z,r=Math.hypot(u,v)
 if(r<4||r>6.4)return false
 return Math.abs(Math.atan2(u,v))<seaBench.half+.1&&r>4.75&&r<5.75||seaLamps.some(([a,b])=>Math.hypot(x-a,z-b)<.42)
}
// The camera's place behind a seat, and what it looks at, for a wide or a tall screen.
export function seaView(seat:ParkSeat,tall:boolean){
 const a=Math.sin(seat.yaw),b=Math.cos(seat.yaw),far=tall?8.8:7.2,side=tall?1:2.9
 return {eye:[seat.x-a*far-b*side,tall?3.7:3,seat.z-b*far+a*side],aim:[seat.x+a*6,tall?1.5:1.75,seat.z+b*6]} as const
}
export const settle=(since:number)=>smooth(0,1.5,since)
