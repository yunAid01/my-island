import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fish,choose,Cast,restore,record,release} from '../src/world/fishing.ts'
test('day, night and rare species are distinct at all six sea piers',()=>{
 assert.equal(new Set(fish.map(f=>f.name)).size,18)
 for(const id of ['home','ice','lava','desert','amazon','squirrel']){
  assert.notEqual(choose(id,6,.5),choose(id,18,.5))
  assert.equal(choose(id,21,.06).period,'rare')
  assert.equal(choose(id,5,.5).period,'night')
 }
 for(const id of ['moon','deep','sky'])assert.equal(choose(id,9,0),undefined)
})
test('only a single strike inside the bite window can land a fish',()=>{
 for(const [offset,result] of [[-.01,'miss'],[0,'caught'],[1.39,'caught'],[1.41,'miss']]){
  const cast=new Cast(5,.5)
  assert.equal(cast.phase(5.2),'cast')
  assert.equal(cast.phase(6),'wait')
  assert.equal(cast.phase(cast.bite),'bite')
  assert.equal(cast.strike(cast.bite+offset),result)
  assert.equal(cast.strike(cast.bite+offset),'idle')
 }
 const expired=new Cast(1,0)
 assert.equal(expired.phase(9),'miss')
})
test('bag, lifetime discoveries and personal records survive reload and release',()=>{
 const a=restore(null),b=restore(null),id=fish[0].name
 record(a,id,32);record(a,id,19)
 assert.equal(b[id],undefined)
 const saved=restore(JSON.stringify(a))
 assert.deepEqual(saved[id],{count:2,total:2,best:32})
 assert.ok(release(saved,id));assert.ok(release(saved,id));assert.ok(!release(saved,id))
 assert.deepEqual(restore(JSON.stringify(saved))[id],{count:0,total:2,best:32})
 assert.deepEqual(restore('broken'),{})
 assert.deepEqual(restore(JSON.stringify({[id]:{count:-1,best:0,total:1}})),{})
})
