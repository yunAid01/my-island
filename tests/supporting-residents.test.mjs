import test from 'node:test'
import assert from 'node:assert/strict'
import {supportingRoster,supportingLines} from '../src/world/talk/supporting-residents.ts'
import {newcomersDay,crewPairs} from '../src/world/residents/newcomers/day.ts'
import {newTalk} from '../src/world/residents/newcomers/talk/index.ts'
import {ids} from '../src/world/land/terrain.ts'
import {settle,residentName} from '../src/world/talk/community.ts'
import {chronicleProgress} from '../src/world/quests/island-chronicle.ts'
import {readTale,summary} from '../src/world/quests/island-tale.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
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
test('Claude newcomer schedules reuse the real walkable island on two seeds and pair books match six actual identities',()=>{
 for(const id of expeditions)for(const seed of [0,1]){
  const d=newcomersDay(id,seed)
  assert.equal(d.spots.length,9,id+' '+seed)
  const states=new Set()
  for(let t=0;t<240;t+=2)for(let i=0;i<6;i++){
   const p=d.life(i,t)
   assert.ok(d.clear(p.x,p.z),id+' '+seed+' '+i+' '+t)
   assert.notEqual(walkingGround(id,seed,p.x,p.z),null)
   states.add(p.kind)
  }
  assert.ok(states.has('walk')&&states.has('talk'))
  assert.equal(newTalk[id].stories.length,6)
  for(const match of crewPairs)for(const pair of match)assert.ok(newTalk[id].scenes[pair.join('-')].length>0)
 }
})
