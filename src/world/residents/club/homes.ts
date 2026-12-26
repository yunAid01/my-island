import type {NewcomerId} from './people.ts'

// A row of three on the meadow south of the west lane, every door to the sun.
export const clubHomes:readonly {id:NewcomerId,x:number,z:number}[]=[{id:'jinju',x:-14.4,z:42.4},{id:'beomjin',x:-23.8,z:42.4},{id:'taeyoung',x:-33.2,z:42.4}]
export const clubDoor=(h:{x:number,z:number})=>({x:h.x,z:h.z+3.05})
export const clubBlocked=(x:number,z:number)=>clubHomes.some(h=>Math.abs(x-h.x)<2.6&&Math.abs(z-h.z)<1.95)
export const nearClubHome=(x:number,z:number)=>clubHomes.find(h=>Math.abs(x-h.x)<1.5&&z>h.z+1.9&&z<h.z+4.3)
export const clubReserved=(x:number,z:number,margin=0)=>clubHomes.some(h=>Math.abs(x-h.x)<3.4+margin&&z>h.z-2.7-margin&&z<h.z+3.6+margin)
