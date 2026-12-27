import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {accountPreviewResidents} from '../../src/app/scenes/account-preview-residents.ts'
import {lanes,walkAt} from '../../src/world/residents/life/neighbor-walk.ts'
import {excursionPass} from '../../src/world/residents/life/resident-ground.ts'
import {groupRunTiming} from '../../src/world/residents/club/group-run.ts'
import {clubStay} from '../../src/world/residents/club/days.ts'
import {residentCanRest} from '../../src/world/residents/life/resident-rail.ts'

const ids=['jiwon','yejin','taeyoung','beomjin','seoyeon']
const lease={worldId:'dkrc',role:2,capacity:5,generation:7,until:1000}
const roster=activeRoles=>({worldId:'dkrc',capacity:5,members:ids.map((accountId,role)=>({accountId,role})),activeRoles})
const current=view=>[...view.actors].filter(([,actor])=>actor.root.visible).map(([id])=>id).sort()
test('member understudy uses canonical identity and physical lot, not admission role',()=>{
 const scene=new T.Scene(),view=accountPreviewResidents(scene,lease)
 view.draw(1,10);assert.deepEqual(current(view),[])
 assert.equal(view.setRoster(roster([0,2,3]),lease,100,10),true)
 view.draw(1,10);assert.deepEqual(current(view),['seoyeon','yejin'])
 const actor=view.actors.get('seoyeon'),uuid=actor.root.uuid,p=walkAt(lanes[2],.01)
 assert.deepEqual(actor.root.position.toArray(),[p.x,p.y,p.z])
 assert.equal(view.setRoster(roster([0,2,3,4]),lease,100,20),true)
 view.draw(2,20);assert.deepEqual(current(view),['yejin'])
 assert.equal(view.setRoster(roster([0,2,3]),lease,100,30),true)
 view.draw(3,30);assert.equal(view.actors.get('seoyeon').root.uuid,uuid)
 assert.equal(scene.children.filter(o=>o.name==='account-understudy-seoyeon').length,1)
 view.draw(3,100);assert.deepEqual(current(view),[])
})
test('missing, invalid, mismatched or stale roster cannot spawn duplicates',()=>{
 const view=accountPreviewResidents(new T.Scene(),lease)
 for(const [value,claim,until] of [[undefined,lease,100],[roster([0,3]),lease,100],[roster([2]),{...lease,generation:8},100],[roster([2]),lease,1001],[roster([2]),lease,10],[{...roster([2]),members:roster([2]).members.slice(1)},lease,100]]){
  assert.equal(view.setRoster(roster([2]),lease,100,0),true);view.draw(1,0)
  assert.equal(view.setRoster(value,claim,until,10),false);view.draw(1,10);assert.deepEqual(current(view),[])
 }
})
test('all five familiar plaza walking lanes remain dry and off rail',()=>{
 for(const lane of lanes)for(let i=0;i<64;i++){
  const {x,z}=walkAt(lane,lane.period*i/64)
  assert.equal(excursionPass(x,z),true);assert.equal(residentCanRest(x,z),true)
 }
})
test('the other three worlds never borrow DKRC or legacy guest seat identities',()=>{
 for(const [worldId,accounts] of [['janghowon',['jiwon','yejin','hyoseon','hyerin']],['healing',['jiwon','yejin','kyungmin','jinju']],['boksul',['jiwon','yejin']]]){
  const claim={worldId,capacity:accounts.length,role:0,generation:1,until:100}
  const view=accountPreviewResidents(new T.Scene(),claim)
  const membership={worldId,capacity:accounts.length,members:accounts.map((accountId,role)=>({accountId,role})),activeRoles:[0]}
  assert.equal(view.setRoster(membership,claim,50,0),true)
  view.draw(1,0);assert.deepEqual(current(view),accounts.slice(1).sort())
  assert.equal(view.setRoster({...membership,activeRoles:accounts.map((_,role)=>role)},claim,50,5),true)
  view.draw(2,5);assert.deepEqual(current(view),[])
 }
})

test('DKRC group only runs with three offline runner members and no rendered peer duplicate',()=>{
 const claim={...lease,role:1,until:1000000}
 const view=accountPreviewResidents(new T.Scene(),claim)
 assert.equal(view.setRoster(roster([1]),claim,999000,10),true)
 assert.equal(view.group(),true)
 view.draw(1,10,[1,4]);assert.ok(!current(view).includes('seoyeon'))
 assert.equal(view.setRoster(roster([1,4]),claim,999000,20),true)
 view.draw(2,20);assert.equal(view.group(),false);assert.ok(!current(view).includes('seoyeon'))
 assert.equal(view.setRoster(roster([1]),claim,999000,30),true)
 view.draw(3,30);assert.equal(view.group(),true);assert.ok(current(view).includes('seoyeon'))
 const time=(groupRunTiming(clubStay*3).run+12)*1000
 view.draw(4,time)
 const flag=view.actors.get('beomjin').root.getObjectByName('dkrc-running-flag')
 assert.ok(flag?.visible)
 view.draw(5,time,[1,4]);assert.equal(flag.visible,false)
 assert.ok(!current(view).includes('seoyeon'))
 view.draw(4,999000);assert.equal(view.group(),false);assert.deepEqual(current(view),[])
})
