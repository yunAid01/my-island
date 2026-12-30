import test from 'node:test'
import assert from 'node:assert/strict'
import {aquariumPlans,expandAquarium} from '../src/world/fishing/aquarium/aquarium-project.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {donate,record,fish} from '../src/world/fishing/catalog/fishing.ts'
import {validProfile} from '../server/profile-state.js'

test('two expansions consume only the quoted resources and preserve all gifts and their records',()=>{
 const state={version:1,role:0,home:settlement(null),fish:{},gifts:[],tool:'net',spot:{zone:'home',seed:0,x:0,z:0,yaw:0}}
 for(const [level,plan] of aquariumPlans.entries()){
  const s=state.home
  s.miles=plan.miles;s.wood=plan.wood
  const before=structuredClone(s)
  assert.ok(!expandAquarium(s,level,plan.species-1))
  assert.deepEqual(s,before)
  s.wood--
  assert.ok(!expandAquarium(s,level,plan.species))
  s.wood++;s.miles--
  assert.ok(!expandAquarium(s,level,plan.species))
  s.miles++
  for(const f of fish.slice(Object.keys(state.fish).length,plan.species)){
   record(state.fish,f.name,10)
   assert.ok(donate(state.fish,f.name))
  }
  assert.ok(expandAquarium(s,level,Object.keys(state.fish).length))
  assert.deepEqual([s.aquarium,s.wood,s.miles],[level+1,0,0])
  assert.ok(!expandAquarium(s,level,100))
  assert.ok(validProfile(state,0))
  assert.deepEqual(settlement(JSON.stringify(s)),s)
  assert.ok(Object.values(state.fish).every(e=>e.donated&&e.total===1&&e.count===0))
 }
 for(const n of [3,-1,.1,'1',null]){
  state.home.aquarium=n
  assert.equal(validProfile(state,0),false)
  assert.equal(settlement(JSON.stringify(state.home)).aquarium,undefined)
 }
})
