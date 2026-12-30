import test from 'node:test'
import assert from 'node:assert/strict'
import {shopCrew,shopGreeting,nearSupplies} from '../src/world/shops/shop-crew.ts'
import {ground} from '../src/world/travel/journey.ts'
import {harbor} from '../src/world/harbor/harbor.ts'
test('five distinct shop owners have shop-specific rotating dialogue',()=>{
 assert.equal(Object.keys(shopCrew).length,5)
 assert.equal(new Set(Object.values(shopCrew).map(x=>x.name)).size,5)
 for(const key of Object.keys(shopCrew)){
  const lines=[0,1,2].map(i=>shopGreeting(key,i))
  assert.equal(new Set(lines).size,3)
  assert.ok(lines.every(x=>x.startsWith(shopCrew[key].name+' 점장')))
  assert.equal(shopGreeting(key,3),lines[0])
 }
 const p=harbor('home',0),z=p.start+13.3
 assert.ok(nearSupplies(p.x,z))
 assert.equal(ground('home',0,p.x,z),p.y)
 assert.equal(nearSupplies(p.x,p.start+3),false)
})