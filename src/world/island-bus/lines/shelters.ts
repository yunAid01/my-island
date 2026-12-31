import type {ParkSeat} from '../../homestead/park-seats.ts'
import type {StopId} from './plan.ts'

// The little shelter with a bench beside every stop, its open side to the road.
// World metres; off the lanes, clear of the doors of a halted bus, of trees and
// of the spots where something grows.
export type Shelter={id:StopId,x:number,z:number,yaw:number,y?:number}
export const shelters:readonly Shelter[]=[
 {id:'shops',x:-35.6,z:36.8,yaw:-3.052},{id:'sunset',x:-75.06,z:36.05,yaw:-.022},{id:'plaza',x:5.05,z:23.16,yaw:4.527},{id:'mine',x:12.48,z:-37.84,yaw:3.133},
 {id:'breakfast',x:84.33,z:43.71,yaw:3.169},{id:'lantern',x:-75.73,z:-38.32,yaw:.613},{id:'sparkle',x:87.82,z:-30.99,yaw:3.131},{id:'culture',x:78.74,z:128.8,yaw:4.009},
 {id:'harbour',x:-18.59,z:-94.88,yaw:-1.211,y:6.9},{id:'hill',x:13.65,z:-118.11,yaw:1.614,y:6.9},
 {id:'isle0',x:-180.48,z:111.41,yaw:2.075,y:.461},{id:'isle1',x:200.94,z:91.71,yaw:-1.475,y:.428},{id:'isle2',x:-180.26,z:-85.06,yaw:1.841,y:.228},{id:'isle3',x:204.93,z:-67.17,yaw:-1.193,y:.487}
]
/** Half its width, and how far back and forward it reaches from its middle. */
export const shelterSize={half:1.25,back:-.52,front:.48,bench:-.24} as const
const local=(s:Shelter,x:number,z:number)=>{const a=Math.sin(s.yaw),c=Math.cos(s.yaw),u=x-s.x,v=z-s.z;return [Math.abs(u*c-v*a),u*a+v*c] as const}
const {half,back,front,bench}=shelterSize
export const shelterBlocked=(x:number,z:number)=>shelters.some(s=>{
 if(Math.abs(x-s.x)>2||Math.abs(z-s.z)>2)return false
 const [u,v]=local(s,x,z);return u<half+.22&&v>back-.22&&v<-.02||Math.hypot(u-half,v-front)<.24
})
export const shelterReserved=(x:number,z:number,margin=0)=>shelters.some(s=>{const [u,v]=local(s,x,z);return u<half+.3+margin&&Math.abs(v)<.8+margin})
/** Two seats on every bench. */
export const shelterSeats:readonly ParkSeat[]=shelters.flatMap(s=>[-.45,.45].map(d=>({
 x:s.x+d*Math.cos(s.yaw)+bench*Math.sin(s.yaw),z:s.z-d*Math.sin(s.yaw)+bench*Math.cos(s.yaw),yaw:s.yaw,y:(s.y??0)+.1
})))
