import {furnitureRecommendations} from './furniture-recommendations.ts'

export const showroomEntry={x:0,z:3.5} as const
export const showroomBounds={x:1.65,minZ:-2.65,maxZ:3.5} as const
export const showroomSlots=Array.from({length:6},(_,slot)=>({
 slot,x:slot<3?-3.08:3.08,z:-2.14+slot%3*2.28
}))
export type ShowroomTarget={kind:'catalog'}|{kind:'display',slot:number,index:number}
export const showroomClear=(x:number,z:number)=>Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<=showroomBounds.x&&z>=showroomBounds.minZ&&z<=showroomBounds.maxZ
export function showroomTarget(x:number,z:number,display:readonly number[]):ShowroomTarget|undefined{
 if(!showroomClear(x,z))return
 // The two sides of the wide aisle never compete for the same prompt.
 if(Math.abs(x)<.85&&z<-1.95)return {kind:'catalog'}
 if(Math.abs(x)<.95)return
 const side=Math.sign(x)
 const slot=showroomSlots.find(s=>Math.sign(s.x)===side&&Math.abs(s.z-z)<1.0)
 if(slot&&display[slot.slot]!==undefined)return {kind:'display',slot:slot.slot,index:display[slot.slot]!}
}
export function showroomDisplay(now:number){return furnitureRecommendations(now)}
