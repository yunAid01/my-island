import type {PetId} from '../pets/pet-looks.ts'

// Which pets stay at the pet house and which walk along with their owner.
// Kept by name, so a pet that joins the family later finds its own place.
export type Companion=PetId|'siru'
/** So many walk along at once, and 시루 besides: boats and cars have room for these. */
export const most=4
/** They came to live here at the pet house, until their owner takes them along. */
const settled:readonly string[]=['nyang','tosil','mongsil']
/** For pets that were always at the house: nobody let them loose at any one moment. */
export const always=1_700_000_000
export type Choice={loose?:number,stay?:readonly string[]}
/** Names only. One this page has never heard of is simply nobody here. */
export const validStay=(v:unknown):v is string[]=>Array.isArray(v)&&v.length<=16&&
 v.every((id,i)=>typeof id==='string'&&/^[a-z]{2,12}$/.test(id)&&v.indexOf(id)===i)
/** `loose` without a list comes from before there was a choice: everybody stays. */
export const staysHome=(c:Choice,id:string)=>c.stay?c.stay.includes(id):c.loose!==undefined||settled.includes(id)
/** Where everyone is. Whoever finds no room beside the owner waits at the house. */
export function sortPets<Id extends string>(c:Choice&{daycare?:readonly string[]},pets:readonly Id[]){
 const along:Id[]=[],home:Id[]=[],school:Id[]=[]
 let walking=0
 for(const id of pets){
  if(c.daycare?.includes(id))school.push(id)
  else if(staysHome(c,id)||id!=='siru'&&walking>=most)home.push(id)
  else{along.push(id);if(id!=='siru')walking++}
 }
 return {along,home,school}
}
/** Who rides the school bus on its run `k`. With more pets than seats they take turns. */
export const crew=(k:number,places:readonly number[],seats:number)=>{
 const n=places.length,from=n>seats?((k*seats)%n+n)%n:0
 return places.filter((_,i)=>(i-from+n)%n<seats)
}
