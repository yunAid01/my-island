// Shared by the render/world and server preflight; no mutable layout flag.
// 태영's house, yard, field and lane stand this much further towards the sea
// than where they were first surveyed. All of them move together.
const movedBack=-8.6
export const hillHamletHomes=Object.freeze([
 {id:'taeyoung',x:40,z:-136.6,door:{x:40,z:-131.69},half:4.6,back:3.65,front:4.05},
 {id:'beomjin',x:0,z:-100,door:{x:0,z:-103.65},half:2.7,back:2.75,front:2.15},
 {id:'seoyeon',x:11,z:-100,door:{x:11,z:-103.65},half:2.75,back:2.75,front:2.2}
])
export const hillYard=Object.freeze({left:29,right:54,back:-148.6,front:-128.6})
export const hillFarm=Object.freeze({x:32,z:-144.6,half:2.8})
export const hamletLanes=[
 [[16,-128.6],[25,-128.6],[40,-128.6],[40,-131.69]],
 // Two short approaches from the straight park lane.
 [[0,-111],[0,-103.65]],
 [[11,-111],[11,-103.65]]
]
export function hillHamletSolid(x,z,margin=0){
 return hillHamletHomes.some(h=>Math.abs(x-h.x)<h.half+margin&&z>h.z-h.back-margin&&z<h.z+h.front+margin)
}
function segmentDistance(x,z,a,b){
 const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1)))
 return Math.hypot(x-a[0]-u*t,z-a[1]-v*t)
}
/** The houses and the ways to their doors, without the yard. */
export function hillHamletCore(x,z,margin=0){
 return hillHamletSolid(x,z,margin+.65)||
  hamletLanes.some(lane=>lane.slice(1).some((b,i)=>segmentDistance(x,z,lane[i],b)<1.2+margin))
}
export function hillHamletFootprint(x,z,margin=0){
 const {left,right,back,front}=hillYard
 return x>left-margin&&x<right+margin&&z>back-margin&&z<front+margin||hillHamletCore(x,z,margin)
}
// Admission refuses a save with something on this ground, so it asks only where
// the hamlet has stood from the start and still stands. Whatever lies on ground
// taken later goes back to its owner's bag instead (clearTownGround).
const settled=(x,z)=>hillHamletFootprint(x,z,1.2)&&(x<20&&z>-119||hillHamletFootprint(x,z+movedBack,1.2))
export function hillHamletConflicts(s){
 const decor=(s.decor??[]).flatMap((p,i)=>p.length===4&&typeof p[1]==='number'&&typeof p[2]==='number'&&settled(p[1],p[2])?[i]:[])
 const freePlots=(s.freePlots??[]).flatMap((p,i)=>p.region==='home'&&settled(p.x,p.z)?[i]:[])
 return {ok:!decor.length&&!freePlots.length,decor,freePlots}
}
