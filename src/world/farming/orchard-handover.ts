import {fruitTrees,orchardCost,orchardSites,type FruitTree,type Orchard} from './orchard.ts'
import {changeFruit} from '../shops/provisions.ts'
import {wholeRow} from '../timber/woods-save.js'
import type {Settlement} from '../land/settlement.ts'

// Counters behind the eight of the farm: seeds planted, fruit kept and fruit sold
// by kind, then trees felled. A save whose `receipts` reach this far has handed
// its own orchard over.
const kinds=fruitTrees.length,from=8
export const groveCounts=from+kinds*3+1
export type GroveHandover={moved:number,seeds:number,miles:number}
/** One's own trees, one for each of the twelve places. */
export const ownTrees=(s:Settlement):(FruitTree|null)[]=>orchardSites.map((_,i)=>s.orchard?.trees[i]??null)
/** Trees that found no room come back as a seed, with the fruit that hung on them; so does the price of the north half. */
export function handOrchard(s:Settlement,moved:readonly number[],now:number):GroveHandover{
 const own=s.orchard,seeds=wholeRow(own?.seeds);let back=0
 own?.trees.forEach((t,i)=>{
  if(!t||moved.includes(i))return
  seeds[t.kind]!++;back++
  if(t.ready<=now)changeFruit(s,t.kind,'store')
 })
 const miles=own?.trees.length===orchardSites.length?orchardCost:0
 s.miles=Math.min(Number.MAX_SAFE_INTEGER,s.miles+miles)
 s.orchard={seeds,trees:orchardSites.map(()=>null)}
 return {moved:moved.length,seeds:back,miles}
}
/** Settles what the server counted since the last look. */
export function payGrove(s:Settlement,more:readonly number[]){
 const seeds=s.orchard?.seeds
 fruitTrees.forEach((fruit,i)=>{
  if(seeds)seeds[i]=Math.max(0,(seeds[i]??0)-more[from+i]!)
  for(let n=more[from+kinds+i]!;n>0;n--)changeFruit(s,i,'store')
  s.miles+=more[from+kinds*2+i]!*fruit.sale
 })
 const felled=more[groveCounts-1]!
 s.wood+=felled*3;s.miles+=felled*30
}
/** The save's copy of the shared trees; the seeds stay one's own. */
export const mirrorGrove=(s:Settlement,trees:Orchard['trees'])=>{s.orchard={seeds:wholeRow(s.orchard?.seeds),trees:trees.map(t=>t&&{...t})}}
