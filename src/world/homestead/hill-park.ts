import {unit as clamp} from '../smooth.ts'
import {onParkLawn,parkBlocked} from './park-plan.ts'
// Public north lawn, independent of world membership and private house saves.
// A future fifth lot is only a surveyed parcel; no fifth seat/door is activated.
export const fifthHillLot={x:-24,z:-125,door:{x:-24,z:-120.09},bounds:{left:-34.8,right:-7,back:-134,front:-111}} as const
// The spine to the sea stairs, the road past the park to the round crossing
// before the station, the way to the park's east
// gate, the road between the courts to the way of the lighthouse, and the way
// to the park's south gate.
export const parkLanes=[
 [[16,-96],[16,-138]],
 [[16,-111],[-24,-111],[-24,-100]],
 [[16,-128.6],[9.25,-128.6]],
 [[16,-104.5],[53,-104.5]],
 [[-18.5,-111],[-18.5,-112.95]]
] as const
export const coastDescent={x:16,half:1.9,top:-138,end:-159.8,topY:6.9,bottomY:-.95} as const
export const hillPier={left:11.2,right:21.2,back:coastDescent.end,front:-167.8,y:coastDescent.bottomY} as const
export const hillFishingGoal={x:15.3,z:hillPier.front+.9}
export const hillShelter={x:18.9,z:-163.1,w:3.35,d:3.2} as const
// Each flight has horizontal treads; a level landing breaks the climb.
const flights=[
 {top:-138,end:-145.5,high:6.9,low:4.15,count:14},
 {top:-145.5,end:-147.3,high:4.15,low:4.15,count:1},
 {top:-147.3,end:-155,high:4.15,low:.55,count:18},
 {top:-155,end:coastDescent.end,high:.55,low:coastDescent.bottomY,count:8}
] as const
export const descentTreads=flights.flatMap(f=>Array.from({length:f.count},(_,i)=>({
 top:f.top+(f.end-f.top)*i/f.count,end:f.top+(f.end-f.top)*(i+1)/f.count,
 y:f.high+(f.low-f.high)*i/f.count,lower:f.high+(f.low-f.high)*(i+1)/f.count
})))
export const hillPierSolid=(x:number,z:number)=>x>=hillPier.left&&x<=hillPier.right&&z<=hillPier.back&&z>=hillPier.front
const shelterSolid=(x:number,z:number)=>{
 const h=hillShelter,u=x-h.x,v=z-h.z
 return Math.abs(Math.abs(u)-h.w*.43)<.22&&Math.abs(Math.abs(v)-h.d*.42)<.22||
  Math.abs(u-h.w*.41)<.13&&Math.abs(v)<h.d*.42||
  Math.abs(u-h.w*.18)<.30&&Math.abs(v)<h.d*.40
}
const ease=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)}
export const descentY=(z:number)=>descentTreads.find(t=>z<=t.top&&z>t.end)?.y??(z>=coastDescent.top?coastDescent.topY:coastDescent.bottomY)
export function descentGradeY(z:number){
 const f=flights.find(t=>z<=t.top&&z>=t.end)
 return f?f.high+(f.low-f.high)*clamp((f.top-z)/(f.top-f.end)):z>coastDescent.top?coastDescent.topY:coastDescent.bottomY
}
export function descentShape(x:number,z:number,h:number){
 const {x:cx,half,top}=coastDescent,end=-155
 if(z>top||z<end-2.5)return h
 const side=Math.abs(x-cx),weight=(1-ease((side-half-1.5)/2.2))*(1-ease((end-z)/2.5))
 // Cut the incline into the existing hill; the grade stays under each stone
 // tread. Two shoulder benches terrace the bank without raising the sea.
 const grade=descentGradeY(z)-.14*ease((top-z)/.6)
 const terrace=side>half+.4?Math.round(grade/.65)*.65-.15:grade
 const blend=ease((side-half-.4)/.6)
 return h+((grade+(terrace-grade)*blend)/2.8-h)*weight
}
export function descentGround(x:number,z:number):number|null|undefined{
 const {x:cx,half,top,end}=coastDescent,side=Math.abs(x-cx)
 if(hillPierSolid(x,z)){
  if(x<hillPier.left+.18||x>hillPier.right-.18||z<hillPier.front+.13||shelterSolid(x,z))return null
  if(z>hillPier.back-.14&&side>=half)return null
  return hillPier.y
 }
 if(z>top||z<end-2.5||side>half+.55)return undefined
 return side<half&&z>=end?descentY(z):null
}
export const descentRailGap=(x:number,z:number)=>z< -142&&Math.abs(x-coastDescent.x)<coastDescent.half+2.2
/** Solid things of the park and of the shelter on the fishing pier. */
export const hillParkBlocked=(x:number,z:number)=>shelterSolid(x,z)||parkBlocked(x,z)
export function parkReserved(x:number,z:number,margin=0){
 const {x:cx,top,end,half}=coastDescent
 return x>=hillPier.left-margin&&x<=hillPier.right+margin&&z>=hillPier.front-margin&&z<=hillPier.back+margin||
  Math.abs(x-cx)<half+4.2+margin&&z<=top+margin&&z>=end-2.5-margin||onParkLawn(x,z,margin)
}
