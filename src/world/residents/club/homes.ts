import type {NewcomerId} from './people.ts'

export type HomeId=NewcomerId|'hyoseon'|'hyerin'
type Home<K extends HomeId>={id:K,x:number,z:number}
// Two rows on the lawn by the harbour, every door to the sea.
export const clubHomes:readonly Home<NewcomerId>[]=[{id:'jinju',x:68.8,z:78.9},{id:'beomjin',x:58,z:78.9},{id:'taeyoung',x:47.2,z:78.9},{id:'seoyeon',x:36.4,z:78.9}]
// In front of them live the four who are also played, as neighbours apart from
// the big homes the players themselves own.
export const friendHomes:readonly Home<'hyoseon'|'jiwon'|'yejin'|'hyerin'>[]=[{id:'hyoseon',x:42.6,z:95.4},{id:'jiwon',x:53.4,z:95.4},{id:'yejin',x:64.2,z:95.4},{id:'hyerin',x:75,z:95.4}]
export const allHomes:readonly Home<HomeId>[]=[...clubHomes,...friendHomes]
export const clubDoor=(h:{x:number,z:number})=>({x:h.x,z:h.z+3.05})
export const friendPorch=(id:'hyoseon'|'hyerin')=>{const h=friendHomes.find(h=>h.id===id)!;return {x:h.x,z:h.z+4.4}}
export const clubBlocked=(x:number,z:number)=>allHomes.some(h=>Math.abs(x-h.x)<2.6&&Math.abs(z-h.z)<1.95)
// 효선 and 혜린 open their own doors, like the first five.
const doors=allHomes.filter((h):h is Home<NewcomerId>=>h.id!=='hyoseon'&&h.id!=='hyerin')
export const nearClubHome=(x:number,z:number)=>doors.find(h=>Math.abs(x-h.x)<1.5&&z>h.z+1.9&&z<h.z+4.3)
export const clubReserved=(x:number,z:number,margin=0)=>allHomes.some(h=>Math.abs(x-h.x)<3.4+margin&&z>h.z-2.7-margin&&z<h.z+3.6+margin)
