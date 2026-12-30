import {createHash} from 'node:crypto'
import {trees} from '../../../src/world/land/walk.ts'
import {span} from '../../../src/world/land/scale.ts'
import {forageSites,logBook} from '../../../src/world/nature/forage.ts'
import {islandTrees} from '../../../src/world/land/island-trees.ts'
import {ground} from '../../../src/world/travel/journey.ts'
import {catalog,regions} from './rules.mjs'

// Server-trusted seeds, one immutable registered expedition per island in this
// prototype. Never accept arbitrary seeds from a claim or reuse a slot ID.
export const fixedSeeds=Object.freeze(Object.fromEntries(regions.slice(1).map(id=>[id,0])))
export function actualCatalog(seeds=fixedSeeds){
 if(Object.keys(seeds).length!==8||!regions.slice(1).every(id=>Object.hasOwn(seeds,id)&&Number.isSafeInteger(seeds[id])&&seeds[id]>=0))throw Error('Bad trusted seed catalog')
 const sites=[
  ...trees.map(([x,z],slot)=>({region:'home',seed:0,kind:'tree',slot,x:x*span,z:z*span})),
  ...forageSites().map(site=>({region:'home',seed:0,...site})),
  // The registered catalogue holds the first woods; trees of the later outer land are numbered after them.
  ...regions.slice(1).flatMap(region=>islandTrees(region,seeds[region]).filter(({x,z})=>ground(region,seeds[region],x,z)!==null).map(({x,z},slot)=>({region,seed:seeds[region],kind:'tree',slot,x,z})))
 ]
 // Receipt order must equal the deployed personal timber pouch's append-only order.
 if(logBook.map(item=>item.id).join()!==regions.slice(1).join())throw Error('Timber receipt order mismatch')
 const entries=catalog(sites),fingerprint=createHash('sha256').update(JSON.stringify([...entries.values()])).digest('hex')
 return {entries,fingerprint}
}
