// Display-only resident keys. Actual account ownership and auth remain UUID
// + world + membership on server. Never publish this as an admission roster.
import type {AccountWorld,WorldResidentRoster} from './world-roster.ts'
import {validatedWorldRoster} from './world-roster.ts'
const keys={dkrc:['jiwon','yejin','taeyoung','beomjin','seoyeon'],janghowon:['jiwon','yejin','hyoseon','hyerin'],
 healing:['jiwon','yejin','kyungmin','jinju'],boksul:['jiwon','yejin']} as const
export type PresentationLease={worldId:string,capacity:number,role:number,generation:number,until:number}
function exact(o:unknown,fields:readonly string[]):o is Record<string,unknown>{
 return !!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===fields.length&&fields.every(k=>Object.hasOwn(o,k))
}
const positive=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>0
export function accountPresentationRoster(raw:unknown,lease:PresentationLease,now=Date.now()):{roster:WorldResidentRoster,until:number}|null{
 if(!exact(raw,['worldId','capacity','role','generation','until','active'])||!Number.isFinite(now)||
  !positive(lease.until)||!positive(lease.generation)||raw.worldId!==lease.worldId||raw.role!==lease.role||
  raw.generation!==lease.generation||raw.capacity!==lease.capacity||!positive(raw.until)||raw.until<=now||raw.until>now+21000||raw.until>lease.until)return null
 const world=raw.worldId as AccountWorld
 if(!Object.hasOwn(keys,world)||keys[world].length!==lease.capacity||!Array.isArray(raw.active)||raw.active.length>lease.capacity)return null
 const active=raw.active
 if(!active.every(p=>exact(p,['role','generation'])&&Number.isInteger(p.role)&&Number(p.role)>=0&&Number(p.role)<lease.capacity&&positive(p.generation))||
   new Set(active.map(p=>p.role)).size!==active.length||!active.some(p=>p.role===lease.role&&p.generation===lease.generation))return null
 const roster=validatedWorldRoster({worldId:world,capacity:lease.capacity,
  members:keys[world].map((accountId,role)=>({accountId,role})),activeRoles:active.map(p=>p.role)})
 return roster?{roster,until:raw.until}:null
}
