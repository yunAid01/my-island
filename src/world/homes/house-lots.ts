import {validAvatar,type Avatar} from '../wardrobe/avatar.ts'
import {fourWorlds,isFourWorld,memberNames,type FourWorldId,type MemberId} from '../accounts/four-worlds.js'

// Who lives on which lot. A seat number of the four worlds is also the lot;
// outside them the two legacy pairs keep their own four homes.
const legacy:readonly MemberId[]=['jiwon','yejin','hyoseon','hyerin']
let world:FourWorldId|undefined
export function selectMembers(id?:string){world=isFourWorld(id)?id:undefined}
export const memberWorld=()=>world
export const memberCount=()=>world?fourWorlds[world].members.length:legacy.length
export const memberAt=(role:number):MemberId|undefined=>(world?fourWorlds[world].members:legacy)[role]
export const memberName=(role:number)=>{const id=memberAt(role);return id?memberNames[id]:''}
// Characters drawn from scratch rather than worn as a portrait: 0 지원, 1 예진, 2 효선, 3 혜린.
export const characterSeat=(role:number)=>legacy.indexOf(memberAt(role)!)
// The portrait an account wears until it picks another one.
export function ownPortrait(role:number):Avatar|undefined{
 const id=world&&memberAt(role)
 return validAvatar(id)&&characterSeat(role)<0?id:undefined
}
// The old island admits four seats; a world with five members admits five.
export const seatLimit=()=>Math.max(legacy.length,memberCount())
export const isSeat=(n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<seatLimit()
export const perSeat=<T>(value:T):T[]=>Array<T>(seatLimit()).fill(value)
// The old island keeps two people in one save group, who share a front door.
// In the four worlds everybody else's door is a neighbour's door.
export const otherHousehold=(a:number,b:number)=>world?a!==b:Math.floor(a/2)!==Math.floor(b/2)
// Second local seat of the last pair when a world has an odd number of members.
export const vacant=(role:number)=>!!world&&!memberAt(role)
