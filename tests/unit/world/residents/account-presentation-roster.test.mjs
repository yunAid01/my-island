import test from 'node:test'
import assert from 'node:assert/strict'
import {accountPresentationRoster} from '../../../../src/world/residents/club/account-presentation-roster.ts'
import {worldResidentVisible,worldHousePlan} from '../../../../src/world/residents/club/world-roster.ts'
const lease={worldId:'dkrc',capacity:5,role:2,generation:8,until:5000}
const s={...lease,until:3000,active:[{role:2,generation:8},{role:4,generation:3}]}
test('active canonical seats suppress only actual active resident and preserve physical house assignment',()=>{
 const p=accountPresentationRoster(s,lease,1000);assert.ok(p)
 assert.equal(worldResidentVisible('taeyoung',p.roster),false)
 assert.equal(worldResidentVisible('seoyeon',p.roster),false)
 assert.equal(worldResidentVisible('beomjin',p.roster),true)
 assert.deepEqual(worldHousePlan(p.roster).map(p=>p.admissionRole),[0,1,4,3,2])
 const four={worldId:'healing',capacity:4,role:2,generation:1,until:5000}
 const q=accountPresentationRoster({...four,active:[{role:2,generation:1}]},four,1000);assert.ok(q)
 assert.equal(worldResidentVisible('kang',q.roster),false)
 assert.equal(worldResidentVisible('hyerin',q.roster),true)
})
test('reject wrong world, malformed, duplicate, old own generation, expired and identity leaks',()=>{
 for(const bad of [{...s,worldId:'healing'},{...s,capacity:4},{...s,until:5001},{...s,until:1000},{...s,accountId:'private'},
  {...s,active:[{role:2,generation:7}]},{...s,active:[{role:2,generation:8},{role:2,generation:8}]},
  {...s,active:[{role:2,generation:8},{role:5,generation:1}]},{...s,active:[{role:2,generation:8,accountId:'private'}]}])
  assert.equal(accountPresentationRoster(bad,lease,1000),null)
})
