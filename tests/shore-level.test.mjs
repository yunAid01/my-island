import test from 'node:test'
import assert from 'node:assert/strict'
import {shoreLevel} from '../src/world/land/shore-level.ts'
import {seaSeats,tower} from '../src/world/homestead/lighthouse.ts'
import {lighthouse} from '../src/world/harbor-town/lighthouse.ts'
import {hillFishingGoal} from '../src/world/homestead/hill-park.ts'
import {capes,capeGap} from '../src/world/homestead/capes.ts'

const at=(x,z)=>shoreLevel('home',0,x,z)
test('surf builds from the meadow to the east beach, with no ocean in ponds or rivers',()=>{
 assert.equal(at(107,0),0)
 assert.ok(at(120,0)>0&&at(120,0)<at(128,0)&&at(128,0)>.6)
 for(const [x,z] of [[0,0],[28,0],[15,22],[-73,0],[-61,0]])assert.equal(at(x,z),0)
 for(const id of ['deep','sky','moon'])assert.equal(shoreLevel(id,9,125,0),0)
})
test('the northern fishing pier, both lighthouse views and all four seats have surf',()=>{
 assert.ok(at(hillFishingGoal.x,hillFishingGoal.z)>.8)
 assert.ok(at(lighthouse.x,lighthouse.z+3.6)>.6)
 for(const p of [tower,...seaSeats])assert.ok(at(p.x,p.z)>.6)
})
test('each outlying island has an audible outer beach',()=>{
 for(const {x,z} of capes){
  let u=x
  while(capeGap(u,z)>3)u+=Math.sign(x)
  assert.ok(at(u,z)>.6)
 }
})
