export type HillHamletMode=0|4|5
export type HillHomeId='taeyoung'|'beomjin'|'seoyeon'
type Point={x:number,z:number}
const homes=[
 {id:'taeyoung',x:40,z:-128,door:{x:40,z:-123.09},half:4.6,back:3.65,front:4.05},
 {id:'beomjin',x:0,z:-100,door:{x:0,z:-96.35},half:2.7,back:2.15,front:2.75},
 {id:'seoyeon',x:11,z:-100,door:{x:11,z:-96.35},half:2.75,back:2.2,front:2.75}
] as const
export const hillHamletHomes=homes
export const hillYard={left:29,right:54,back:-140,front:-120} as const
export const hillFarm={x:32,z:-136,half:2.8} as const
// Public picnic paths remain accessible even when the fifth plot is reserved.
export const hamletLanes=[
 [[16,-120],[25,-120],[40,-120],[40,-123.09]],
 [[16,-104],[16,-96],[11,-95.75],[0,-95.75],[0,-96.35]],
 [[11,-95.75],[11,-96.35]]
] as const
// Legacy local preview `seat:4` means reserved physical lot index, not an actual admission role.
export const hillHousePlan=(mode:4|5)=>homes.map(h=>({...h,occupancy:mode===5&&h.id==='taeyoung'?'future-member' as const:'npc' as const,seat:mode===5&&h.id==='taeyoung'?4:null}))
// This does not authenticate or allocate a real seat. Only the local isolated
// solo preview selects a mode; actual world admission must use trusted data.
let preview:HillHamletMode=0
export const selectHillHamlet=(mode:HillHamletMode)=>{preview=mode}
export const hillHamletMode=()=>preview
// The future authenticated roster must supply stable member identities, never a client guess.
export const hillResidentVisible=(id:string,mode:HillHamletMode,activeMembers:readonly string[]=[])=>!(mode===5&&id==='taeyoung')&&!activeMembers.includes(id)
export const hillHome=(id:string)=>homes.find(h=>h.id===id)
export function hillHamletSolid(x:number,z:number,margin=0){
 return homes.some(h=>Math.abs(x-h.x)<h.half+margin&&z>h.z-h.back-margin&&z<h.z+h.front+margin)
}
function segmentDistance(p:Point,a:readonly [number,number],b:readonly [number,number]){
 const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((p.x-a[0])*u+(p.z-a[1])*v)/(u*u+v*v||1)))
 return Math.hypot(p.x-a[0]-u*t,p.z-a[1]-v*t)
}
export function hillHamletFootprint(x:number,z:number,margin=0){
 const {left,right,back,front}=hillYard
 return hillHamletSolid(x,z,margin+.65)||x>left-margin&&x<right+margin&&z>back-margin&&z<front+margin||
  hamletLanes.some(lane=>lane.slice(1).some((b,i)=>segmentDistance({x,z},lane[i]!,b)<1.2+margin))
}
export const hillHamletReserved=(x:number,z:number,margin=0)=>preview!==0&&hillHamletFootprint(x,z,margin)
export function hillHamletDoor(x:number,z:number){
 return homes.find(h=>Math.hypot(x-h.door.x,z-h.door.z)<1.35&&!hillHamletSolid(x,z))
}
type Owned={decor?:readonly (readonly unknown[])[],freePlots?:readonly {region:string,x:number,z:number}[]}
// Read-only preflight. Report exact conflicts, never remove, move or refund
// data. Future activation must check every member + shared plots with CAS and
// leave the old layout in place until the owner chooses a migration.
export function hillHamletConflicts(s:Owned){
 const decor=(s.decor??[]).flatMap((p,i)=>p.length===4&&typeof p[1]==='number'&&typeof p[2]==='number'&&hillHamletFootprint(p[1],p[2],1.2)?[i]:[])
 const freePlots=(s.freePlots??[]).flatMap((p,i)=>p.region==='home'&&hillHamletFootprint(p.x,p.z,1.2)?[i]:[])
 return {ok:!decor.length&&!freePlots.length,decor,freePlots}
}
