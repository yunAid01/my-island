import assert from 'node:assert/strict'
import test from 'node:test'
import {shops,storeBlocked,atStore,duty,order} from '../src/world/plaza/high-street.ts'
import {ground} from '../src/world/travel/journey.ts'
import {route} from '../src/world/land/footpath.ts'
import {freeGround} from '../src/world/plaza/village-decor.ts'
test('neither display case nor counter can be covered or walked through',()=>{
 for(const s of shops){
  assert.ok(storeBlocked(s.x,s.z))
  assert.ok(!freeGround(Math.round(s.x),Math.round(s.z)))
  assert.equal(atStore(s.door.x,s.door.z),s)
  assert.ok(route({x:0,z:1},s.door,(x,z)=>!storeBlocked(x,z)&&ground('home',0,x,z)!==null).length)
 }
})
test('four friends take turns at midnight in Korea, café orders spend miles once',()=>{
 const start=Date.parse('2026-12-23T23:59:59+09:00')
 assert.notEqual(duty(start),duty(start+1000))
 assert.equal(new Set([0,1,2,3].map(i=>duty(start+i*864e5))).size,4)
 const balance={miles:5}
 assert.equal(order(balance,'tea'),true)
 assert.equal(order(balance,'cookie'),false)
 assert.equal(balance.miles,0)
})
