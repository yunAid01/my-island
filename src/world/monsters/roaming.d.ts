export type RoamingSpot={x:number,z:number,patrol:number}
export const stay:number
export function eraOf(slot:number,seconds:number):number
export function sinceMove(slot:number,seconds:number):{past:number,left:number}
export function roamingSpot(region:string,slot:number,generation:number,seconds:number):RoamingSpot|undefined
export function likelySpots(region:string,slot:number,generation:number,seconds:number,slack?:number):RoamingSpot[]
export function backIn(worth:number):number
export function livesOn(region:string,slot:number,generation:number,seconds:number,from:{x:number,z:number},random?:()=>number):number
