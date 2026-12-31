import test from 'node:test'
import assert from 'node:assert/strict'
import {homeFooting,isleHomes} from '../src/world/residents/roster/isle-homes.ts'
import {newcomersDay} from '../src/world/residents/newcomers/day.ts'
import {settle} from '../src/world/talk/community.ts'
import {islandTrees} from '../src/world/land/island-trees.ts'
import {retreatReserved,retreatSites} from '../src/world/travel/retreat-sites.ts'
import {forgeReserved,forgeSite} from '../src/world/forge/forge-site.ts'
import {skylineReserved,skylineSite} from '../src/world/sky/skyline.ts'
import {ids} from '../src/world/land/terrain.ts'

const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const closest=list=>Math.min(...list.flatMap((p,i)=>list.slice(i+1).map(q=>gap(p,q))))
test('the four homes of every travel island stand far apart on level, free ground, and the first addresses are kept',()=>{
 for(const id of ids.slice(1))for(const seed of [0,1,50,99]){
  const first=JSON.stringify(settle(id,seed)),homes=isleHomes(id,seed),name=id+'/'+seed
  assert.deepEqual(homes.map(h=>h.name),settle(id,seed).residents.map(h=>h.name))
  assert.ok(closest(homes)>55,name+' '+closest(homes))
  for(const h of homes){
   const z=h.z-1.45
   assert.ok(homeFooting(id,seed,h.x,z),name)
   assert.ok(!islandTrees(id,seed).some(t=>Math.hypot(t.x-h.x,t.z-z)<4))
   assert.ok(!retreatReserved(retreatSites(id,seed),h.x,z)&&!forgeReserved(forgeSite(id,seed),h.x,z)&&!skylineReserved(skylineSite(id,seed),h.x,z))
  }
  assert.equal(JSON.stringify(settle(id,seed)),first)
 }
})
test('the six newcomers have a corner each, away from the houses',()=>{
 for(const id of ids.slice(1)){
  const all=[...isleHomes(id,0),...newcomersDay(id,0).homes]
  assert.ok(closest(all)>17,id+' '+closest(all))
 }
})
