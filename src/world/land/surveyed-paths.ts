import {route} from './footpath.ts'

// The lanes of a travel island never change while the island stays as it is,
// and searching for them held up every arrival. Those ways are found beforehand
// by tools/surveyed-island-paths.mjs; a way that is not in the book is searched
// for as before, with the same answer. The book follows after the start of the
// game, since nobody begins the day by needing it; until then ways are searched.
let islandLegs:Readonly<Record<string,readonly (readonly [number,number])[]>>={}
export const legsReady=import('./surveyed-path-legs.ts').then(m=>{islandLegs=m.islandLegs},()=>{})
type Point={x:number,z:number}
const name=(id:string,seed:number,a:Point,b:Point,kind:string)=>[id,seed,kind,...[a.x,a.z,b.x,b.z].map(v=>v.toFixed(3))].join(' ')
let notes:Map<string,Point[]>|undefined
/** Searches everything anew and keeps what it finds, for the tool and the test. */
export function surveyPaths<T>(work:()=>T){
 const found=notes=new Map<string,Point[]>()
 try{work()}finally{notes=undefined}
 return found
}
/** `kind` tells apart searches that treat the same two ends by different rules. */
export function lane(id:string,seed:number,kind:string,a:Point,b:Point,...how:Parameters<typeof route> extends [Point,Point,...infer Rest]?Rest:never){
 const key=name(id,seed,a,b,kind),known=notes?undefined:islandLegs[key]
 // The last step is the goal itself, as the search returns it: lanes are joined by their points.
 if(known)return known.map(([x,z],i)=>i===known.length-1?b:{x,z})
 const way=route(a,b,...how)
 notes?.set(key,way)
 return way
}
export const surveying=()=>!!notes
/** Places picked out of the whole island by a long look around, kept in the same book. */
export function places(id:string,seed:number,kind:string,look:()=>Point[]):Point[]{
 const key=[id,seed,kind].join(' '),known=notes?undefined:islandLegs[key]
 if(known)return known.map(([x,z])=>({x,z}))
 const found=look()
 notes?.set(key,found)
 return found
}
