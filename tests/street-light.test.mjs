import test from 'node:test'
import assert from 'node:assert/strict'
import {streetCorner,streetLight,storeBlocked} from '../src/world/plaza/high-street.ts'

test('one street light fades at Korean dusk and dawn without obstructing the promenade',()=>{
 const light=h=>streetLight((h-9)*3600000)
 assert.deepEqual([0,5,6,7,12,17,18,19,23].map(light),[1,1,.5,0,0,0,.5,1,1])
 assert.ok(storeBlocked(streetCorner.x,streetCorner.z))
 for(const x of [-1,0,1,1.49])assert.ok(!storeBlocked(x,streetCorner.z))
})

import {streetLamps} from '../src/world/plaza/high-street.ts'
import {ground} from '../src/world/travel/journey.ts'
import {freeGround} from '../src/world/plaza/village-decor.ts'
test('several promenade lamps are on dry ground and their bases are reserved',()=>{
 assert.ok(streetLamps.length>=6)
 for(const p of streetLamps){
  assert.ok((ground('home',0,p.x,p.z)??-2)>-.3)
  assert.ok(storeBlocked(p.x,p.z))
  assert.ok(!freeGround(Math.round(p.x),Math.round(p.z)))
 }
})
