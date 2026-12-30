import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {keeperFigure,prepareKeepers,visitShop} from '../../src/render/people/shop-crew.ts'
import {shopCrew} from '../../src/world/shops/shop-crew.ts'
test('approaching a shop only prepares its indoor meshes and never creates an outdoor actor',()=>{
 const builds=[],warm=prepareKeepers(Object.values(shopCrew),animal=>{builds.push(animal);return builds.length>=2})
 warm.tick(0,{x:500,z:500})
 assert.deepEqual(builds,[])
 warm.tick(1,shopCrew.cafe)
 assert.deepEqual(builds,['raccoon'])
 warm.tick(2,shopCrew.cafe)
 warm.tick(3,shopCrew.cafe)
 assert.equal(builds.filter(v=>v==='raccoon').length,2)
 assert.ok(!builds.includes('mole'))
})
test('each distinct shop employee still serves behind the counter with rotating greetings',()=>{
 for(const [key,member] of Object.entries(shopCrew)){
  const room=new T.Scene()
  const worker=keeperFigure(room,key)
  assert.equal(worker.model,room.getObjectByName('animal-'+member.animal))
  assert.equal(room.children.length,1)
 }
 assert.equal(new Set(Object.values(shopCrew).map(d=>d.animal)).size,5)
 const a=visitShop('cafe'),b=visitShop('cafe')
 assert.notEqual(a,b)
})
