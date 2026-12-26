import {hillHamletConflicts,hillHamletHomes} from './hill-hamlet.ts'
import {homeSites} from '../../homestead/sites.ts'

const capacities={dkrc:5,janghowon:4,healing:4,boksul:2} as const
export type AccountWorld=keyof typeof capacities
export type MemberIdentity={accountId:string,role:number}
export type WorldResidentRoster={worldId:AccountWorld,capacity:number,members:readonly MemberIdentity[],activeRoles:readonly number[]}
const account=(id:unknown):id is string=>typeof id==='string'&&/^[a-z0-9_-]{1,48}$/.test(id)
const role=(n:unknown,capacity:number):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<capacity
// This validator accepts only complete server-authenticated membership and
// current-world lease projections. It is not itself an authentication method.
export function validatedWorldRoster(value:unknown):WorldResidentRoster|undefined{
 if(!value||typeof value!=='object')return
 const p=value as Partial<WorldResidentRoster>,world=p.worldId
 if(!world||!Object.hasOwn(capacities,world)||p.capacity!==capacities[world])return
 const cap=capacities[world]
 if(!Array.isArray(p.members)||p.members.length!==cap||!Array.isArray(p.activeRoles)||p.activeRoles.length>cap)return
 if(p.members.some(m=>!m||!account(m.accountId)||!role(m.role,cap))||new Set(p.members.map(m=>m.accountId)).size!==cap||new Set(p.members.map(m=>m.role)).size!==cap)return
 if(p.activeRoles.some(r=>!role(r,cap))||new Set(p.activeRoles).size!==p.activeRoles.length)return
 return {worldId:world,capacity:cap,members:p.members.map(m=>({accountId:m.accountId,role:m.role})),activeRoles:[...p.activeRoles]}
}
// Keep the legacy wardrobe/home key independent of account identity.
export const residentAccount=(id:string)=>id==='kang'?'kyungmin':id
export function worldResidentVisible(id:string,roster:WorldResidentRoster){
 const member=roster.members.find(m=>m.accountId===residentAccount(id))
 return !member||!roster.activeRoles.includes(member.role)
}
export const canRunDkrc=(roster:WorldResidentRoster)=>roster.worldId==='dkrc'&&['beomjin','seoyeon','taeyoung'].every(id=>worldResidentVisible(id,roster))

// Physical map indexing is stable across worlds, distinct from login role.
const plotOwners={dkrc:['jiwon','yejin','seoyeon','beomjin','taeyoung'],janghowon:['jiwon','yejin','hyoseon','hyerin'],healing:['jiwon','yejin','kyungmin','jinju'],boksul:['jiwon','yejin']} as const
export function worldHousePlan(roster:WorldResidentRoster){
 const owners=plotOwners[roster.worldId]
 if(owners.length!==roster.members.length||owners.some(id=>!roster.members.some(m=>m.accountId===id)))return undefined
 return owners.map((ownerAccountId,lot)=>{
  const home=lot===4?hillHamletHomes[0]:homeSites[lot]!
  return {lot,ownerAccountId,admissionRole:roster.members.find(m=>m.accountId===ownerAccountId)!.role,home:{x:home.x,z:home.z,door:{x:home.x,z:home.z+4.91}}}
 })
}

type Owned=Parameters<typeof hillHamletConflicts>[0]
type Estate={accountId:string,owned:Owned}
// The fifth PHYSICAL home plot belongs to Tae-young in DKRC, not to seat 4.
// His current admission role may differ; report conflicts without edits.
export function fifthHillAssignment(roster:WorldResidentRoster,estates:readonly Estate[],shared:Owned){
 const tae=roster.worldId==='dkrc'&&roster.capacity===5?worldHousePlan(roster)?.find(p=>p.lot===4):undefined
 if(!tae||estates.length!==5||new Set(estates.map(e=>e.accountId)).size!==5||roster.members.some(m=>!estates.some(e=>e.accountId===m.accountId)))return undefined
 const conflicts=estates.map(e=>({accountId:e.accountId,...hillHamletConflicts(e.owned)})),common=hillHamletConflicts(shared)
 return {lot:4,ownerAccountId:tae.ownerAccountId,admissionRole:tae.admissionRole,home:hillHamletHomes[0],ok:common.ok&&conflicts.every(c=>c.ok),conflicts,shared:common}
}
