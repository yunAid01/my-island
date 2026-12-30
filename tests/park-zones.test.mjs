import test from 'node:test'
import assert from 'node:assert/strict'
import {zooSite,flowerSite,zooBlocked,flowerBlocked,zooAnimals,flowerBeds} from '../src/world/park/park-zones.ts'
import {parkClear,parkGoal} from '../src/world/park/theme-park.ts'
import {route} from '../src/world/land/footpath.ts'
import {parkTrees,nearTree} from '../src/world/park/park-timber.ts'
test('the zoo paddock and the flower beds are solid, their viewing spots reachable from the dock',()=>{
 assert.equal(parkClear(zooSite.x,zooSite.z),false)
 for(const b of flowerBeds)assert.equal(parkClear(b.x,b.z),false)
 assert.equal(parkClear(flowerSite.x,flowerSite.z),true,'the festival centre is a walkable plaza')
 for(const site of [16,17]){
  const g=parkGoal(site)
  assert.ok(parkClear(g.x,g.z),'goal '+site+' is clear')
  assert.ok(route({x:0,z:13},g,parkClear).length,'goal '+site+' is reachable')
  assert.equal(nearTree(g),-1,'goal '+site+' is not mistaken for a woodcutting spot')
 }
})
test('the zones keep clear of paths, choppable trees and the island edge',()=>{
 for(const t of parkTrees){assert.equal(zooBlocked(t.x,t.z),false);assert.equal(flowerBlocked(t.x,t.z),false)}
 assert.ok(zooSite.x-zooSite.hx>-63&&flowerSite.x+flowerSite.hx<63)
 assert.ok(zooAnimals.length>=3)
 for(const a of zooAnimals)assert.ok(Math.abs(a.x-zooSite.x)<zooSite.hx&&Math.abs(a.z-zooSite.z)<zooSite.hz)
})
