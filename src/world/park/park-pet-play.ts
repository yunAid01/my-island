import {unit as clamp} from '../smooth.ts'
import {isSeat} from '../homes/house-lots.ts'
import type {CharmId} from '../pets/pet-shop.ts'
import {sortPets} from '../pet-home/stay.ts'
import {newcomers,outfitFor,rosters,type PetId,type PetState,type WornLook} from '../pets/pet-looks.ts'

export const petParkSite={site:14,x:40,z:-49,halfWidth:6.65,halfDepth:3.65,goal:{x:40,z:-43.75}} as const
export function petParkBlocked(x:number,z:number){
 return Math.abs(x-petParkSite.x)<=petParkSite.halfWidth+.12&&Math.abs(z-petParkSite.z)<=petParkSite.halfDepth+.12
}
export type PetVisitor={role:0|1|2|3|4,id:PetId,look:WornLook,jewel?:CharmId,trail?:number}
export function parkPetVisitors(state:PetState&{daycare?:readonly PetId[],loose?:number,stay?:readonly string[]}):PetVisitor[]{
 if(!isSeat(state.role))return []
 const role=state.role as PetVisitor['role']
 return sortPets<PetId>(state,rosters[role%2]!).along.map(id=>({role,id,look:outfitFor(state,id),...(state.companionJewels?.[id]!==undefined?{jewel:state.companionJewels[id]}:{}),...(state.companionTrail!==undefined?{trail:state.companionTrail}:{})}))
}
const teams=rosters as readonly (readonly PetId[])[]
export function petParkSlot(role:number,id:PetId){
 if(!isSeat(role))return -1
 const seat=role%2,team=teams[seat]!,index=team.indexOf(id)
 if(index<0)return -1
 // The three newcomers take the free lane, or a turn on a toy of the first pets.
 const young=newcomers.findIndex(n=>n===id)
 return seat*4+(young<0?index:(team.length-newcomers.length+young)%4)
}
export const petParkIdentity=(v:{role:number,id:string})=>v.role+':'+v.id
// The same model/furniture lane is shared between two distinct pets. Offset
// lane turns so every present owner has playtime; no extra pen rigs are built.
export function allocateParkPets(visitors:readonly PetVisitor[],t:number){
 const playing:PetVisitor[]=[],waiting:PetVisitor[]=[]
 const groups=new Map<number,PetVisitor[]>(),seen=new Set<string>()
 for(const visitor of visitors){
  const slot=petParkSlot(visitor.role,visitor.id),key=petParkIdentity(visitor)
  if(slot<0||seen.has(key))continue
  seen.add(key)
  const group=groups.get(slot)??[]
  group.push(visitor);groups.set(slot,group)
 }
 const turn=Math.floor(Math.max(0,Number.isFinite(t)?t:0)/18)
 for(const [slot,group] of [...groups].sort(([a],[b])=>a-b)){
  group.sort((a,b)=>a.role-b.role)
  const selected=(turn+slot)%group.length
  for(let i=0;i<group.length;i++)(i===selected?playing:waiting).push(group[i]!)
 }
 return {playing,waiting}
}
export const parkPetActions=['slide','seesaw','ring','ball'] as const
type Activity=typeof parkPetActions[number]|'rest'
export function petParkLane(slot:number){return {x:-4.8+3.2*(slot%4),z:slot<4?-1.8:1.8,kind:parkPetActions[slot%4]!}}
const ease=(n:number)=>{const u=clamp(n);return u*u*(3-2*u)}
type Point=readonly [number,number,number]
function between(a:Point,b:Point,u:number):Point{
 const k=ease(u)
 return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]
}
export const seesawTilt=(t:number,slot:number)=>.15*Math.sin(t*1.9+slot)
function sample(slot:number,t:number){
 const lane=petParkLane(slot),clock=Math.max(0,t)/(10.8+(slot%3)*.8)+slot*.177
 const cycle=Math.floor(clock),phase=clock-cycle
 const wait=.14+.10*(.5+.5*Math.sin(cycle*17.3+slot*9.7))
 const u=clamp((phase-wait)/(.88-wait))
 let xyz:Point,action:Activity=phase<wait||phase>.88?'rest':lane.kind
 const steps:readonly Point[]=lane.kind==='slide'?
 [[0,.04,-1.11],[0,.91,-.05],[0,.91,.07],[0,.04,1.11],[.86,.04,.75],[.86,.04,-.8],[0,.04,-1.11]]:
 lane.kind==='seesaw'?[[0,.04,-1.11],[0,.39,-.84],[0,.39,.84],[0,.04,1.11],[.86,.04,.75],[.86,.04,-.8],[0,.04,-1.11]]:
 lane.kind==='ring'?[[0,.04,-1.11],[0,.13,-.58],[0,.66,0],[0,.04,.65],[.86,.04,.8],[.86,.04,-.8],[0,.04,-1.11]]:
 [[0,.04,-1.11],[.86,.04,-.55],[.86,.04,.55],[0,.04,1.11],[-.86,.04,.55],[-.86,.04,-.55],[0,.04,-1.11]]
 const si=Math.min(steps.length-2,Math.floor(u*(steps.length-1)))
 xyz=between(steps[si]!,steps[si+1]!,u*(steps.length-1)-si)
 let [x,y,z]=xyz
 if(lane.kind==='seesaw'&&si<=2)y-=z*Math.sin(seesawTilt(t,slot))*ease((y-.04)/.35)
 return {x:lane.x+x,y,z:lane.z+z,action}
}
export function petParkPose(slot:number,t:number){
 const at=sample(slot,t),ahead=sample(slot,t+.045),dx=ahead.x-at.x,dz=ahead.z-at.z
 const yaw=Math.hypot(dx,dz)>.0001?Math.atan2(dx,dz):.28*Math.sin(t*.7+slot)
 return {...at,yaw}
}
