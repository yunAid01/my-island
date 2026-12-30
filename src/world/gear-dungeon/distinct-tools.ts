import {canCatch,fish} from '../fishing/catalog/fishing.ts'
import {type Specialty,type Weather} from './specialty-craft.ts'
import {islandIds,tiers} from './gear.ts'
import type {Region} from '../land/terrain.ts'
type Context={region:Region,weather:Weather,hour:number}
const climate={lava:'heat',sky:'wind',ice:'snow',amazon:'rain',deep:'clear',desert:'dust',squirrel:'clear',moon:'night'} as const
const fit=(c:Specialty,x:Context,kind:string)=>c.kind===kind&&islandIds.includes(c.island)&&tiers.includes(c.tier)?c.tier/10*(x.region===c.island?1:.4)*(climate[c.island]===x.weather?1:.55):0
const roll=(n:number)=>{if(!Number.isFinite(n)||n<0||n>=1)throw new RangeError('Roll');return n}
export function insectCatch(c:Specialty,x:Context,eligible:boolean,r:number){
 roll(r);const f=fit(c,x,'insect-net'),chance=.50+.22*f
 return {caught:eligible&&r<chance,chance,seconds:1-.16*f}
}
export function scoopCatch(c:Specialty,x:Context,name:string,r:number){
 roll(r);const f=fit(c,x,'scoop-net'),chance=.52+.20*f
 const candidate=fish.find(f=>f.name===name&&f.region===x.region)
 const allowed=!!candidate&&candidate.period!=='rare'&&canCatch(name,'basic','net')
 return {caught:allowed&&r<chance,chance,seconds:1-.18*f,allowed}
}
export function mineOre(c:Specialty,x:Context,base:number,r:number,eligible=true){
 roll(r);if(!Number.isSafeInteger(base)||base<0||base>=Number.MAX_SAFE_INTEGER)throw new RangeError('Yield')
 const f=fit(c,x,'pickaxe'),bonus=.18*f
 return {units:eligible?base+Number(base>0&&r<bonus):0,seconds:1-.24*f,bonusChance:bonus}
}
