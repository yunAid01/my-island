// Public north lawn, independent of world membership and private house saves.
// A future fifth lot is only a surveyed parcel; no fifth seat/door is activated.
export const fifthHillLot={x:-24,z:-125,door:{x:-24,z:-120.09},bounds:{left:-34.8,right:-7,back:-134,front:-111}} as const
export const parkLanes=[
 [[39.4,-72.8],[34,-85],[27,-94],[16,-104],[16,-130],[16,-138]],
 [[16,-104],[8,-106],[-5,-111],[-24,-111]],
 [[-24,-111],[-24,-107]]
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
export const parkTables=[[-29.3,-105.2],[-13.2,-105.2]] as const
// The third number turns the bench; 0 looks out over the village.
export const parkBenches=[[-18.6,-113.8,Math.PI],[-15.4,-113.8,Math.PI],[-17.4,-103.8,0],[-33,-104,0]] as const
// The hill park stays inside the lawn that has always been kept for it, so no
// saved ornament or bed has to move. Posts, kerbs and frames are solid.
export const parkGazebo={x:-29.5,z:-116.4,r:2.3} as const
export const parkFountain={x:-17,z:-117.6,r:2.35} as const
export const parkGoal={x:-12,z:-111} as const
export const parkTopiary={x:-19,z:-107,r:1.4} as const
export const parkSwing={x:-23,z:-119.3,gap:1.05,leg:2.3,foot:.8} as const
export const parkArch={x:-9.3,z:-111,half:1.6} as const
export const parkLamps=[[-26.2,-114.6],[-20.6,-114.5],[-26.4,-104.6],[-21.4,-104.6]] as const
export const parkHedges=[[-33.6,-26.4],[-19.6,-10.4]] as const
export const hedgeZ=-120.8
const posts=[...parkLamps.map(([x,z])=>[x,z,.34] as const),
 ...[-1,1].map(s=>[parkArch.x,parkArch.z+s*parkArch.half,.45] as const),
 ...[-1,1].flatMap(a=>[-1,1].map(b=>[parkSwing.x+a*parkSwing.leg,parkSwing.z+b*parkSwing.foot,.32] as const)),
 [parkFountain.x,parkFountain.z,parkFountain.r+.3],[parkTopiary.x,parkTopiary.z,parkTopiary.r+.25]] as const
// Four railed sides with a bench each; the north and south sides are open.
function gazeboSolid(x:number,z:number){
 const u=Math.abs(x-parkGazebo.x),v=Math.abs(z-parkGazebo.z),out=u*.866+v*.5,along=Math.abs(v*.866-u*.5)
 return out>1.28&&out<2.25&&along<(out<1.75?.95:1.2)||Math.hypot(u-1.15,v-1.99)<.33
}
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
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
  Math.abs(x-parkSwing.x)<1.95&&Math.abs(z-parkSwing.z)<.42||
  Math.abs(z-hedgeZ)<.55&&parkHedges.some(([a,b])=>x>a-.2&&x<b+.2)||
  parkTables.some(([a,b])=>Math.abs(x-a)<1.55&&Math.abs(z-b)<1.35)||
  parkBenches.some(([a,b])=>Math.abs(x-a)<1.05&&Math.abs(z-b)<.55)
}
export function parkReserved(x:number,z:number,margin=0){
 const {x:cx,top,end,half}=coastDescent
 return x>=hillPier.left-margin&&x<=hillPier.right+margin&&z>=hillPier.front-margin&&z<=hillPier.back+margin||
  Math.abs(x-cx)<half+4.2+margin&&z<=top+margin&&z>=end-2.5-margin||
  x>=-34-margin&&x<=-9+margin&&z>=-121-margin&&z<=-103+margin
}
