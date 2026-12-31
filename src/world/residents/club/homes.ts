import type {NewcomerId} from './people.ts'
import {hillHamletHomes,hillHamletMode,hillHamletSolid,hillHamletReserved,hillHamletTaken,hillHamletDoor} from './hill-hamlet.ts'

export type HomeId=NewcomerId|'hyoseon'|'hyerin'
type Home<K extends HomeId>={id:K,x:number,z:number}
// 진주 on the lawn by the harbour. The other three live on the hill; only the layout
// from before the hill still needs homes for them, on 보따's first lot.
export const clubHomes:readonly Home<NewcomerId>[]=[{id:'jinju',x:68.8,z:78.9},{id:'beomjin',x:17.4,z:54},{id:'taeyoung',x:11.3,z:54},{id:'seoyeon',x:5.2,z:54}]
// In front of them live the four who are also played, as neighbours apart from
// the big homes the players themselves own.
export const friendHomes:readonly Home<'hyoseon'|'jiwon'|'yejin'|'hyerin'>[]=[{id:'hyoseon',x:42.6,z:95.4},{id:'jiwon',x:53.4,z:95.4},{id:'yejin',x:64.2,z:95.4},{id:'hyerin',x:75,z:95.4}]
export const allHomes:readonly Home<HomeId>[]=[...clubHomes,...friendHomes]
export const currentClubHomes=()=>hillHamletMode()?clubHomes.map(h=>hillHamletHomes.find(near=>near.id===h.id)??h):clubHomes
export const currentAllHomes=()=>[...currentClubHomes(),...friendHomes]
export const clubDoor=(h:{x:number,z:number,door?:{x:number,z:number}})=>h.door??({x:h.x,z:h.z+3.05})
export const friendPorch=(id:'hyoseon'|'hyerin')=>{const h=friendHomes.find(h=>h.id===id)!;return {x:h.x,z:h.z+4.4}}
// The homes that stay by the harbour when three of the friends live on the hill.
const harbourHomes=allHomes.filter(h=>!hillHamletHomes.some(near=>near.id===h.id))
const oldHomes=()=>hillHamletMode()?harbourHomes:allHomes
export const clubBlocked=(x:number,z:number)=>!!hillHamletMode()&&hillHamletSolid(x,z)||oldHomes().some(h=>Math.abs(x-h.x)<2.6&&Math.abs(z-h.z)<1.95)
// 효선 and 혜린 open their own doors, like the first five.
const doors=allHomes.filter((h):h is Home<NewcomerId>=>h.id!=='hyoseon'&&h.id!=='hyerin')
export const nearClubHome=(x:number,z:number)=>{
 if(hillHamletMode()){
  const h=hillHamletDoor(x,z)
  if(h)return h.id==='taeyoung'&&hillHamletMode()===5?undefined:h
 }
 return doors.find(h=>(!hillHamletMode()||!hillHamletHomes.some(near=>near.id===h.id))&&Math.abs(x-h.x)<1.5&&z>h.z+1.9&&z<h.z+4.3)
}
const nearOldHome=(x:number,z:number,margin:number)=>oldHomes().some(h=>Math.abs(x-h.x)<3.4+margin&&z>h.z-2.7-margin&&z<h.z+3.6+margin)
export const clubReserved=(x:number,z:number,margin=0)=>hillHamletReserved(x,z,margin)||nearOldHome(x,z,margin)
/** The same for what players dig and set out: a member's own yard is free. */
export const clubTaken=(x:number,z:number,margin=0)=>hillHamletTaken(x,z,margin)||nearOldHome(x,z,margin)
