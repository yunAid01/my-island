import test from 'node:test'
import assert from 'node:assert/strict'
import {animalResidents,animalDialogue,animalWorld} from '../../../../src/world/residents/roster/animal-residents.ts'
import {lanes} from '../../../../src/world/residents/life/neighbor-walk.ts'
import {residents} from '../../../../src/world/residents/roster/neighbors.ts'

test('each friend world owns its distinct five animal identities, never legacy couple occupants',()=>{
 const worlds=['gang-park-park-min','hyoseon-hyerin']
 const all=worlds.flatMap(id=>{
  assert.equal(animalWorld(id),true)
  const roster=animalResidents(id)
  assert.equal(roster.length,lanes.length)
  assert.equal(roster.length,5)
  return roster
 })
 for(const key of ['id','name','species'])assert.equal(new Set(all.map(r=>r[key])).size,10)
 const legacy=residents.map(([r])=>r)
 assert.ok(all.every(r=>legacy.every(old=>r.id!==old.id&&r.name!==old.name)))
 for(const id of ['kkuik','legacy','__proto__',undefined])assert.equal(animalResidents(id),undefined)
})
test('animal residents speak own varied coherent exchanges',()=>{
 for(const world of ['gang-park-park-min','hyoseon-hyerin'])for(const resident of animalResidents(world)){
  const talk=animalDialogue(resident)
  const exchanges=resident.stories.map(()=>talk())
  assert.deepEqual(exchanges,resident.stories)
  assert.equal(new Set(exchanges.map(a=>a.join(' '))).size,resident.stories.length)
  assert.ok(exchanges.flat().every(line=>typeof line==='string'&&line.length>=8))
  assert.deepEqual(talk(),exchanges[0])
  assert.equal(resident.treats.length,2)
 }
})