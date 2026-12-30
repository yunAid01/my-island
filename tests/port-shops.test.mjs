import test from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/land/terrain.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {ground} from '../src/world/travel/journey.ts'
import {stores,counter,trade,atCounter} from '../src/world/shops/port-shops.ts'
test('every harbor has a reachable counter and unique souvenir',()=>{
 assert.equal(new Set(ids.map(id=>stores[id].gift)).size,ids.length)
 for(const id of ids)for(let seed=0;seed<100;seed++){
  const p=counter(id,seed)
  assert.ok(atCounter(id,seed,p))
  assert.equal(ground(id,seed,p.x,p.z),p.y)
  assert.ok(!atCounter(id,seed,{...p,z:p.z+7}))
 }
})
test('old saves can collect badges once, restock and trade without overdrawing',()=>{
 const s=settlement('{"miles":130}')
 for(const id of ids){
  const shop=stores[id]
  s.miles=0
  assert.ok(!trade(s,id,'gift'))
  s.miles=shop.price
  assert.ok(trade(s,id,'gift'))
  assert.equal(s.miles,0)
  s.miles=200
  assert.ok(!trade(s,id,'gift'))
  assert.equal(s.miles,200)
  const before=s.wood+s.worms
  assert.ok(trade(s,id,'supply'))
  assert.equal(s.wood+s.worms,before+shop.wood+shop.worms)
  const miles=s.miles
  s.stock[shop.crop]=1
  assert.ok(trade(s,id,'sell'))
  assert.equal(s.miles,miles+shop.offer)
  assert.ok(!trade(s,id,'sell'))
 }
 assert.deepEqual(settlement(JSON.stringify(s)).badges,ids)
})
