import {hillHamletHomes as homes,hillHamletSolid,hillHamletCore,hillHamletFootprint} from './hill-footprint.js'
export {hillHamletHomes,hillYard,hillFarm,hamletLanes,hillHamletSolid,hillHamletFootprint,hillHamletConflicts} from './hill-footprint.js'
export type {HillHomeId} from './hill-footprint.js'
export type HillHamletMode=0|4|5
// Local preview seat 4 is physical lot index, not an actual admission role.
export const hillHousePlan=(mode:4|5)=>homes.map(h=>({...h,occupancy:mode===5&&h.id==='taeyoung'?'future-member' as const:'npc' as const,seat:mode===5&&h.id==='taeyoung'?4:null}))
// Legacy connected activation is supplied by the private server admission;
// no new account seat or actual world is activated by this presentation mode.
let preview:HillHamletMode=0
export const selectHillHamlet=(mode:HillHamletMode)=>{preview=mode}
export const hillHamletMode=()=>preview
export const hillResidentVisible=(id:string,mode:HillHamletMode,activeMembers:readonly string[]=[])=>!(mode===5&&id==='taeyoung')&&!activeMembers.includes(id)
export const hillHome=(id:string)=>homes.find(h=>h.id===id)
export const hillHamletReserved=(x:number,z:number,margin=0)=>preview!==0&&hillHamletFootprint(x,z,margin)
// Once 태영 lives there as a member the yard is a lawn to dig and furnish like any
// home island; only the houses and the ways to their doors stay taken.
export const hillHamletTaken=(x:number,z:number,margin=0)=>preview===5?hillHamletCore(x,z,margin):hillHamletReserved(x,z,margin)
export function hillHamletDoor(x:number,z:number){
 return homes.find(h=>Math.hypot(x-h.door.x,z-h.door.z)<1.35&&!hillHamletSolid(x,z))
}
