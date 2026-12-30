import {nearPoints} from '../land/near.ts'
// The north green: everyone meets round one fire.
export const fireSite={x:0,z:-23.4,ring:5.6} as const
// Eight log seats leave the lane through the middle open at both ends.
export const fireSeats=[-1,1].flatMap(s=>[-.84,-.28,.28,.84].map(a=>({x:fireSite.x+s*Math.cos(a)*4.2,z:fireSite.z+Math.sin(a)*4.2,yaw:-s*Math.PI/2+s*a})))
const nearSeat=nearPoints(fireSeats.map(p=>[p.x,p.z]))
export function campfireBlocked(x:number,z:number){
 if(Math.abs(x-fireSite.x)>fireSite.ring||Math.abs(z-fireSite.z)>fireSite.ring)return false
 return Math.hypot(x-fireSite.x,z-fireSite.z)<1.3||nearSeat(x,z,.78)
}
export const nearCampfire=(x:number,z:number,margin=0)=>Math.hypot(x-fireSite.x,z-fireSite.z)<fireSite.ring+margin

// Inward-facing bench orientation for the seated campfire pilot.
export const fireYaw=(p:{x:number,z:number})=>Math.atan2(fireSite.x-p.x,fireSite.z-p.z)
