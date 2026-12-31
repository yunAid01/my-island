import {unit as clamp} from '../smooth.ts'
// Public north lawn, independent of world membership and private house saves.
// A future fifth lot is only a surveyed parcel; no fifth seat/door is activated.
export const fifthHillLot={x:-24,z:-125,door:{x:-24,z:-120.09},bounds:{left:-34.8,right:-7,back:-134,front:-111}} as const
// The spine to the sea stairs, the road past the park to the round crossing
// before the station, the way to the park's east
// gate, and the road between the courts to the way of the lighthouse.
export const parkLanes=[
 [[16,-96],[16,-138]],
 [[16,-111],[-24,-111],[-24,-100]],
 [[16,-128.6],[9.6,-128.6]],
 [[16,-104.5],[53,-104.5]]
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
// Two straight axes: from the arch to the clipped dog, and from the station to
// the fountain. Everything else stands in step with x = -24.
export const parkTables=[[-29.8,-106.5],[-18.2,-106.5]] as const
// The third number turns the bench; 0 looks out over the village.
export const parkBenches=[[-27.6,-109.1,Math.PI],[-20.4,-109.1,Math.PI],[-13.4,-109.1,Math.PI],[-13.4,-112.9,0]] as const
// The hill park stays inside the lawn that has always been kept for it, so no
// saved ornament or bed has to move. Posts, kerbs and frames are solid.
export const parkGazebo={x:-31,z:-117,r:2.3} as const
export const parkFountain={x:-24,z:-117,r:2.35} as const
export const parkCourt=3.2
export const parkGoal={x:-12,z:-111} as const
export const parkTopiary={x:-32,z:-111,half:1.35} as const
export const parkSwing={x:-16.8,z:-117,gap:1.05,leg:2.3,foot:.8} as const
export const parkArch={x:-9.3,z:-111,half:1.6} as const
export const parkLamps=[[-26,-112.9],[-22,-112.9],[-26,-104.5],[-22,-104.5]] as const
// Clipped ornamental trees, low enough for the runners' big flag to fly past.
export const parkTrees=[[-11.7,-117],[-11.7,-105.4]] as const
// Clipped hedges and flower beds: centre and half sizes.
export const parkHedges=[[-22.1,-120.75,11.6,.32],[-29.9,-104.2,3.4,.32],[-18.1,-104.2,3.4,.32]] as const
export const parkBeds=[[-28.6,-112.9,1.7,.5],[-19.4,-112.9,1.7,.5]] as const
const blocks=[...parkHedges,...parkBeds,[parkTopiary.x,parkTopiary.z,parkTopiary.half,parkTopiary.half],[parkSwing.x,parkSwing.z,1.75,.22],
 ...parkTables.map(([x,z])=>[x,z,1.35,1.15] as const),...parkBenches.map(([x,z])=>[x,z,.85,.35] as const)] as const
const posts=[...parkTrees.map(([x,z])=>[x,z,1.1] as const),...parkLamps.map(([x,z])=>[x,z,.34] as const),
 ...[-1,1].map(s=>[parkArch.x,parkArch.z+s*parkArch.half,.5] as const),
 ...[-1,1].flatMap(a=>[-1,1].map(b=>[parkSwing.x+a*parkSwing.leg,parkSwing.z+b*parkSwing.foot,.32] as const)),
 [parkFountain.x,parkFountain.z,parkFountain.r+.3]] as const
// Four railed sides with a bench each; the east and west sides are open.
function gazeboSolid(x:number,z:number){
 const u=Math.abs(x-parkGazebo.x),v=Math.abs(z-parkGazebo.z),out=v*.866+u*.5,along=Math.abs(u*.866-v*.5)
 return out>1.28&&out<2.25&&along<(out<1.75?.95:1.2)||Math.hypot(v-1.15,u-1.99)<.33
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
export function parkBlocked(x:number,z:number){
 if(shelterSolid(x,z))return true
 if(x< -36||x> -8||z< -122||z> -102)return false
 return gazeboSolid(x,z)||posts.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)||
  blocks.some(([a,b,w,d])=>Math.abs(x-a)<w+.2&&Math.abs(z-b)<d+.2)
}
export function parkReserved(x:number,z:number,margin=0){
 const {x:cx,top,end,half}=coastDescent
 return x>=hillPier.left-margin&&x<=hillPier.right+margin&&z>=hillPier.front-margin&&z<=hillPier.back+margin||
  Math.abs(x-cx)<half+4.2+margin&&z<=top+margin&&z>=end-2.5-margin||
  x>=-34-margin&&x<=-9+margin&&z>=-121-margin&&z<=-103+margin
}
