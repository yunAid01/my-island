import test from 'node:test'
import assert from 'node:assert/strict'
import {supportingRoster,supportingLines} from '../src/world/supporting-residents.ts'
import {supportingSites,visibleSupporters,supportVisibleLimit} from '../src/world/supporting-sites.ts'
import {ids} from '../src/world/terrain.ts'
import {settle,residentName} from '../src/world/community.ts'
import {chronicleProgress} from '../src/world/island-chronicle.ts'
import {readTale,summary} from '../src/world/island-tale.ts'
import {walkingGround} from '../src/world/journey.ts'
const expeditions=ids.filter(id=>id!=='home')
test('six real supporting personalities per expedition, preserving the four saved core clue identities',()=>{
 const allNames=new Set()
 for(const id of expeditions){
  const native=[0,1,2,3].map(i=>residentName(id,i)),roster=supportingRoster(id)
  assert.equal(roster.length,6)
  assert.equal(settle(id,0).residents.length,4,'base roster and monster indexing unchanged')
  const names=new Set([...native,...roster.map(r=>r.name)])
  assert.equal(names.size,10)
  for(const [i,r] of roster.entries()){
   assert.ok(!allNames.has(r.name));allNames.add(r.name)
   assert.ok(names.has(r.friend),id+' missing relation '+r.friend)
   assert.ok(r.first.length>30&&r.turn.length>35)
   assert.deepEqual(supportingLines(id,i,[]),[r.first])
   const own=[0,1,2,3].map(n=>id+'-'+n),partner=chronicleProgress(id,[]).partner
   assert.equal(supportingLines(id,i,own.slice(0,2)).length,i<3?2:1)
   assert.deepEqual(supportingLines(id,i,[...own,partner+'-0',partner+'-1']),[r.first,r.turn])
  }
 }
 assert.equal(allNames.size,48)
 assert.equal(summary(readTale(null)).total,0)
})
test('support residents get six separated reachable roadside places on both tested seeds',()=>{
 for(const id of expeditions)for(const seed of [0,1]){
  const places=supportingSites(id,seed)
  assert.equal(places.length,6,id+' '+seed)
  for(const [i,p] of places.entries()){
   assert.notEqual(walkingGround(id,seed,p.x,p.z),null)
   assert.ok(places.slice(0,i).every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=4.4))
   const visible=visibleSupporters(places,p)
   assert.equal(visible[0].index,i)
   assert.ok(visible.length<=supportVisibleLimit)
  }
 }
})
