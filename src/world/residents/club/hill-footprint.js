// Shared by the render/world and server preflight; no mutable layout flag.
export const hillHamletHomes=Object.freeze([
 {id:'taeyoung',x:40,z:-128,door:{x:40,z:-123.09},half:4.6,back:3.65,front:4.05},
 {id:'beomjin',x:0,z:-100,door:{x:0,z:-103.65},half:2.7,back:2.75,front:2.15},
 {id:'seoyeon',x:11,z:-100,door:{x:11,z:-103.65},half:2.75,back:2.75,front:2.2}
])
export const hillYard=Object.freeze({left:29,right:54,back:-140,front:-120})
export const hillFarm=Object.freeze({x:32,z:-136,half:2.8})
export const hamletLanes=[
 [[16,-120],[25,-120],[40,-120],[40,-123.09]],
 // Two short approaches from the existing sloped park lane.
 [[0,-109.08],[0,-103.65]],
 [[11,-105.25],[11,-103.65]]
]
export function hillHamletSolid(x,z,margin=0){
 return hillHamletHomes.some(h=>Math.abs(x-h.x)<h.half+margin&&z>h.z-h.back-margin&&z<h.z+h.front+margin)
}
function segmentDistance(x,z,a,b){
 const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1)))
 return Math.hypot(x-a[0]-u*t,z-a[1]-v*t)
}
export function hillHamletFootprint(x,z,margin=0){
 const {left,right,back,front}=hillYard
 return hillHamletSolid(x,z,margin+.65)||x>left-margin&&x<right+margin&&z>back-margin&&z<front+margin||
  hamletLanes.some(lane=>lane.slice(1).some((b,i)=>segmentDistance(x,z,lane[i],b)<1.2+margin))
}
export function hillHamletConflicts(s){
 const decor=(s.decor??[]).flatMap((p,i)=>p.length===4&&typeof p[1]==='number'&&typeof p[2]==='number'&&hillHamletFootprint(p[1],p[2],1.2)?[i]:[])
 const freePlots=(s.freePlots??[]).flatMap((p,i)=>p.region==='home'&&hillHamletFootprint(p.x,p.z,1.2)?[i]:[])
 return {ok:!decor.length&&!freePlots.length,decor,freePlots}
}
