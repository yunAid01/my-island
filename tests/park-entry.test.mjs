import test from 'node:test'
import assert from 'node:assert/strict'
import {parkAttendants} from '../src/world/park/park-social.ts'
import {parkClear,parkGoal} from '../src/world/park/theme-park.ts'
import {parkEntryPosts,parkEntryClear} from '../src/world/park/park-entry.ts'
import {route} from '../src/world/land/footpath.ts'

test('entry structures stay beside attendants and preserve all attraction approaches',()=>{
 const open=()=>true,clear=(x,z)=>parkClear(x,z)&&parkEntryClear(x,z,open)
 for(const a of parkAttendants){
  for(const p of parkEntryPosts(a)){
   assert.ok(parkClear(p.x,p.z),'post on existing obstruction: '+a.site)
   assert.equal(parkEntryClear(p.x,p.z,open),false)
   assert.equal(parkEntryClear(p.x,p.z,()=>false),true)
  }
  assert.ok(clear(a.x,a.z),'attendant '+a.site)
  const goal=parkGoal(a.site)
  assert.ok(clear(goal.x,goal.z),'goal '+a.site)
  assert.ok(route({x:0,z:13},goal,clear).length,'route '+a.site)
 }
 for(const site of [6,7,14])assert.ok(route({x:0,z:13},parkGoal(site),clear).length)
})

test('each attraction has its own queue gate style and sign, user plots share the classic tent',async()=>{
 const {queueStyle,parkEntryPostOffsets}=await import('../src/world/park/park-entry.ts')
 const rides=[4,8,10,11,12,13,15].map(queueStyle)
 assert.equal(new Set(rides.map(s=>s.style)).size,rides.length,'every ride gate is different')
 for(const s of rides)assert.ok(s.sign.length>=2&&s.sign.length<=8,s.sign)
 for(const site of [0,1,2,3])assert.equal(queueStyle(site).style,'tent')
 assert.equal(parkEntryPostOffsets.length,2,'gates reuse the two existing posts; no new collision')
})
