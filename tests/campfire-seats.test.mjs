import test from 'node:test'
import assert from 'node:assert/strict'
import {walkingGround} from '../src/world/travel/journey.ts'
import {campfireBlocked,fireSite} from '../src/world/homestead/campfire.ts'
import {fireRestSeats,restSeatAt,restSeats} from '../src/world/homestead/rest-seats.ts'
import {townBlocked} from '../src/world/plaza/new-town.ts'
test('sixteen places round the fire face it, stay apart and leave room to stand up',()=>{
 assert.equal(fireRestSeats.length,16)
 for(const [i,s] of fireRestSeats.entries()){
  const x=s.x+Math.sin(s.yaw)*.95,z=s.z+Math.cos(s.yaw)*.95
  assert.ok(Math.hypot(x-fireSite.x,z-fireSite.z)<Math.hypot(s.x-fireSite.x,s.z-fireSite.z)-.9)
  assert.ok(!campfireBlocked(x,z)&&!townBlocked(x,z)&&walkingGround('home',0,x,z)===0)
  assert.equal(restSeatAt(s.x,s.z),s)
  for(const o of fireRestSeats.slice(i+1))assert.ok(Math.hypot(s.x-o.x,s.z-o.z)>.7)
 }
 assert.equal(new Set(restSeats.map(s=>s.x+'/'+s.z)).size,restSeats.length)
})
