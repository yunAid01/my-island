import test from 'node:test'
import assert from 'node:assert/strict'
import {parkClear,parkGoal} from '../src/world/theme-park.ts'
import {route} from '../src/world/footpath.ts'
import {parkAttendants,nearParkAttendant,nearParkHost,parkGreeting,parkReply} from '../src/world/park-social.ts'

test('park attendants stand off the passenger routes on clear ground',()=>{
 for(const a of parkAttendants){
  assert.ok(parkClear(a.x,a.z))
  assert.ok(route({x:0,z:13},parkGoal(a.site),parkClear).length)
  assert.equal(nearParkAttendant(a)?.site,a.site)
 }
 assert.equal(nearParkAttendant({x:0,z:13}),undefined)
})
test('park characters select nearest host only in speaking range',()=>{
 const hosts=[{x:0,z:0},{x:3,z:0}]
 assert.equal(nearParkHost({x:2.5,z:0},hosts),1)
 assert.equal(nearParkHost({x:10,z:0},hosts),-1)
})
test('each host greeting rotates without immediate repetition; choices affect replies',()=>{
 for(let i=0;i<4;i++){
  assert.equal(new Set([0,1,2,3].map(n=>parkGreeting(i,n))).size,4)
  assert.notEqual(parkReply(i,0,0),parkReply(i,1,0))
 }
})
