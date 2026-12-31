import test from 'node:test'
import assert from 'node:assert/strict'
import {validatedWorldRoster,worldResidentVisible,canRunDkrc,fifthHillAssignment,worldHousePlan} from '../../../../src/world/residents/club/world-roster.ts'
import {hillHamletHomes} from '../../../../src/world/residents/club/hill-hamlet.ts'
const memberships={dkrc:['jiwon','yejin','taeyoung','beomjin','seoyeon'],janghowon:['jiwon','yejin','hyoseon','hyerin'],healing:['jiwon','yejin','kyungmin','jinju'],boksul:['jiwon','yejin']}
const roster=(worldId,activeRoles=[])=>({worldId,capacity:memberships[worldId].length,members:memberships[worldId].map((accountId,role)=>({accountId,role})),activeRoles})
test('only a complete exact capacity current-world roster activates identity suppression, never aliasing seats',()=>{
 for(const worldId of Object.keys(memberships)){
  const raw=roster(worldId),all=raw.members.map(m=>m.role),offline=validatedWorldRoster(raw),online=validatedWorldRoster({...raw,activeRoles:all})
  assert.ok(offline&&online)
  for(const {accountId} of raw.members){assert.equal(worldResidentVisible(accountId,offline),true);assert.equal(worldResidentVisible(accountId,online),false)}
  assert.equal(validatedWorldRoster({...raw,capacity:raw.capacity+1}),undefined)
  assert.equal(validatedWorldRoster({...raw,members:raw.members.slice(1)}),undefined)
  assert.equal(validatedWorldRoster({...raw,activeRoles:[raw.capacity]}),undefined)
  assert.equal(validatedWorldRoster({...raw,activeRoles:[0,0]}),undefined)
 }
 const h=validatedWorldRoster(roster('healing',[2]));assert.equal(worldResidentVisible('kang',h),false,'legacy wardrobe key resolves to stable Kyungmin account')
 assert.equal(worldResidentVisible('hyerin',h),true,'other-world identity cannot hide unrelated NPC')
 const dkrc=validatedWorldRoster(roster('dkrc',[4]));assert.equal(worldResidentVisible('seoyeon',dkrc),false);assert.equal(worldResidentVisible('taeyoung',dkrc),true)
 assert.equal(canRunDkrc(dkrc),false);assert.equal(canRunDkrc(validatedWorldRoster(roster('dkrc',[0,1]))),true);assert.equal(canRunDkrc(h),false)
})
test('Tae-young fifth physical plot is not the fifth admission seat; preflight requires all owners and shared land with no mutation',()=>{
 const dkrc=validatedWorldRoster(roster('dkrc',[4])),empty=dkrc.members.map(m=>({accountId:m.accountId,owned:{decor:[],freePlots:[]}})),shared={decor:[],freePlots:[]}
 const good=fifthHillAssignment(dkrc,empty,shared)
 assert.equal(good.lot,4);assert.equal(good.admissionRole,2);assert.equal(good.ownerAccountId,'taeyoung');assert.deepEqual(good.home,hillHamletHomes[0]);assert.ok(good.ok)
 const conflict={region:'home',x:40,z:-128},estate=empty.map(e=>e.accountId==='seoyeon'?{...e,owned:{freePlots:[conflict]}}:e),old=structuredClone(estate)
 const blocked=fifthHillAssignment(dkrc,estate,shared);assert.equal(blocked.ok,false);assert.deepEqual(blocked.conflicts.find(c=>c.accountId==='seoyeon').freePlots,[0]);assert.deepEqual(estate,old)
 assert.equal(fifthHillAssignment(dkrc,empty.slice(1),shared),undefined)
 assert.equal(fifthHillAssignment(validatedWorldRoster(roster('boksul')),empty,shared),undefined)
})

test('explicit home ownership preserves lower couple lots and assigns upper left/right independently of account role',()=>{
 const expected={dkrc:['jiwon','yejin','seoyeon','beomjin','taeyoung'],janghowon:['jiwon','yejin','hyoseon','hyerin'],healing:['jiwon','yejin','kyungmin','jinju'],boksul:['jiwon','yejin']},positions=[[-214,117.6],[231,102.6],[-215,-92],[240,-68],[40,-136.6]]
 for(const [worldId,owners] of Object.entries(expected)){
  const plan=worldHousePlan(validatedWorldRoster(roster(worldId)))
  assert.deepEqual(plan.map(p=>p.ownerAccountId),owners)
  assert.deepEqual(plan.map(p=>[p.home.x,p.home.z]),positions.slice(0,owners.length))
  if(worldId==='dkrc')assert.deepEqual(plan.map(p=>p.admissionRole),[0,1,4,3,2])
 }
 const raw=roster('dkrc');raw.members[4].accountId='unmapped';assert.equal(worldHousePlan(validatedWorldRoster(raw)),undefined)
})
