import {capeAt,capeShifts,firstCape} from './capes.ts'
import {headlandOutside} from '../sports/headland.ts'
import type {Region} from '../land/terrain.ts'

// The four home islands were moved out to sea with everything on them. Saved
// ornaments, beds and places keep the numbers they were saved with, counted
// from where each island first stood. Nothing in a save is rewritten, so no
// shift can run twice and older clients still read the same numbers.
type Point={x:number,z:number}
// The far end of the sports ground lies where the fourth island first stood, so
// its places are saved further south, on numbers that were always open sea.
const south=117,overOld=(x:number,z:number)=>x>130&&headlandOutside(x,z)<15&&firstCape(x,z)>=0
export function toWorld(x:number,z:number):Point{
 if(overOld(x,z-south))return {x,z:z-south}
 const s=capeShifts[firstCape(x,z)]
 return s?{x:x+s[0],z:z+s[1]}:{x,z}
}
// Undefined over the open water where a home island used to be: a save there
// would mean a place on the island itself.
export function toSaved(x:number,z:number):Point|undefined{
 if(overOld(x,z))return {x,z:z+south}
 const s=capeShifts[capeAt(x,z)]
 return s?{x:x-s[0],z:z-s[1]}:firstCape(x,z)<0?{x,z}:undefined
}
export const worldIn=(id:Region,p:Point):Point=>id==='home'?toWorld(p.x,p.z):p
export const savedIn=(id:Region,p:Point):Point|undefined=>id==='home'?toSaved(p.x,p.z):p
