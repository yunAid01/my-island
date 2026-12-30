import test from 'node:test'
import assert from 'node:assert/strict'
import {forgeSite,nearForge,forgeBlocked,clearForge} from '../src/world/forge/forge-site.ts'
import {ground} from '../src/world/travel/journey.ts'
import {depthAt} from '../src/world/land/basins.ts'
import {ids} from '../src/world/land/terrain.ts'
import {islandTrees,treeBlocked} from '../src/world/land/island-trees.ts'
import {skylineSite,skylineBlocked} from '../src/world/sky/skyline.ts'
import {settle} from '../src/world/talk/community.ts'
import {retreatSites,retreatBlocked,nearRetreat} from '../src/world/travel/retreat-sites.ts'
import {islandPaths} from '../src/world/land/island-paths.ts'
import {expeditionGuides} from '../src/render/isle-map.ts'

test('one dry, accessible forge per expedition, with a clear working apron and unchanged legacy lots',()=>{
 for(const id of ids.slice(1))for(const seed of [0,13,99]){
  const village=settle(id,seed),site=forgeSite(id,seed),trees=islandTrees(id,seed)
  const buildings=retreatSites(id,seed),monument=skylineSite(id,seed)
  assert.deepEqual(settle(id,seed),village)
  assert.equal(forgeSite(id,seed),site)
  assert.ok(nearForge(site,site.goal.x,site.goal.z))
  assert.ok(!nearForge(site,site.x,site.z-2.5))
  assert.ok(!forgeBlocked(site,site.goal.x,site.goal.z))
  assert.ok(!nearRetreat(buildings,site.goal.x,site.goal.z))
  assert.ok(forgeBlocked(site,site.x,site.z))
  const spot={x:site.x,z:site.z,zone:id,seed}
  assert.deepEqual(clearForge(spot),{...spot,...site.goal})
  assert.equal(clearForge({...spot,zone:'home'}).z,site.z)
  for(let j=-7;j<=14;j++)for(let i=-11;i<=11;i++){
   const x=site.x+i*.2,z=site.z+j*.2
   assert.ok(ground(id,seed,x,z)!==null&&!depthAt(id,x,z))
   assert.ok(!treeBlocked(trees,x,z)&&!skylineBlocked(monument,x,z)&&!retreatBlocked(buildings,x,z))
   assert.ok(!village.residents.some(h=>Math.abs(x-h.x)<1.67&&Math.abs(z-h.z+1.45)<1.42))
  }
  const guide=expeditionGuides(id,seed,false).find(g=>g.key==='forge')
  assert.equal(guide.label,'희귀 무기 제작소')
  assert.deepEqual(guide.goal,site.goal)
  const roads=islandPaths(id,seed),start=roads.stops.find(s=>s.key==='port').goal
  const path=roads.follow(start,site.goal,(x,z)=>!forgeBlocked(site,x,z)&&ground(id,seed,x,z)!==null)
  assert.deepEqual(path.at(-1),site.goal)
 }
})
