import {mkdtempSync,unlinkSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import {localResourceStore,ids} from '../tools/pilots/shared-resources/store.mjs'
import {redeem,catalog,fresh,propose,ledger} from '../tools/pilots/shared-resources/rules.mjs'
const T=1700000000000,group='gang-park-park-min',read={op:'read'}
const take=(id,generation=0)=>({op:'take',id,generation})
test('four-player contention grants one resource only, each seat sees the same world state',()=>{
 const db=localResourceStore(':memory:')
 try{
  const before=Array.from({length:4},(_,seat)=>db.transact({group,seat},read,T))
  const results=before.map((_,seat)=>db.transact({group,seat},take(ids[2]),T))
  assert.deepEqual(results.map(r=>r.changed),[true,false,false,false])
  for(let seat=0;seat<4;seat++){
   const current=db.transact({group,seat},read,T)
   assert.equal(current.resources[ids[2]].until,T+3600000)
   assert.equal(current.home.wood,before[seat].home.wood+(seat===0?3:0))
   assert.deepEqual(current.home.plots,before[seat].home.plots)
   assert.deepEqual(current.home.cut,before[seat].home.cut)
   assert.deepEqual(current.home.forage.picked,before[seat].home.forage.picked)
  }
  assert.equal(db.transact({group:'owners',seat:0},read,T).resources[ids[2]].until,0)
  assert.throws(()=>db.transact({group:'hyoseon-hyerin',seat:3},read,T))
  assert.equal(db.transact({group,seat:2},take(ids[2]),T+3600001).changed,false,'old generation never rewards again after regrowth')
  assert.equal(db.transact({group,seat:2},take(ids[2],1),T+3600001).changed,true)
 }finally{db.close()}
})
test('flower and mushroom cooldowns independent; retries do not duplicate receipts',()=>{
 const db=localResourceStore(':memory:')
 try{
  const a={group,seat:0},b={group,seat:3}
  const before=db.transact(a,read,T)
  assert.equal(db.transact(a,take(ids[0]),T).changed,true)
  assert.equal(db.transact(b,take(ids[0]),T).changed,false)
  assert.equal(db.transact(b,take(ids[1]),T).changed,true)
  const again=db.transact(a,take(ids[0]),T+1)
  assert.equal(again.home.forage.flower,before.home.forage.flower+1)
  assert.equal(again.resources[ids[0]].until,T+900000)
  assert.equal(db.transact(a,take(ids[3]),T).changed,false,'wrong region')
  assert.equal(db.transact(a,take('invented'),T).changed,false)
  assert.equal(db.transact(a,take(ids[0],1),T+899999).changed,false)
  assert.equal(db.transact(a,take(ids[0],1),T+900000).changed,true)
  assert.equal(db.transact(a,read,T+900000).receipt.flower,2)
 }finally{db.close()}
})
test('server-owned catalog and pose validation reject forged resource, wrong tool and distant player',()=>{
 const sites=catalog([{region:'lava',seed:8,kind:'tree',slot:4,x:3,z:4}])
 const state=fresh(4,sites),id=[...sites.keys()][0],pose={region:'lava',seed:8,x:3,z:4},home={axe:true}
 assert.equal(propose(state,sites,0,take(id),{home:{axe:false},pose},T),null)
 assert.equal(propose(state,sites,0,take(id),{home,pose:{...pose,x:8}},T),null)
 assert.equal(propose(state,sites,0,take(id),{home,pose:{...pose,seed:9}},T),null)
 const next=propose(state,sites,0,take(id),{home,pose},T)
 assert.equal(next.receipts[0].lava,1)
 assert.equal(next.receipts[0].wood,3)
 assert.throws(()=>catalog([{region:'home',seed:1,kind:'tree',slot:2,x:0,z:0}]))
})
test('receipt redemption is idempotent, rejects rollback and preserves legacy inventory',()=>{
 const home={wood:10,miles:20,cut:[111],plots:[{crop:1}],forage:{flower:3,mushroom:2,timber:Array(8).fill(0),picked:{2:777}}}
 const initial=ledger(),receipt={...initial,wood:3,miles:30,flower:1,lava:1}
 const first=redeem(home,initial,receipt),again=redeem(first.home,first.ack,receipt)
 assert.deepEqual(again,first)
 assert.equal(first.home.forage.timber[0],1)
 assert.deepEqual(first.home.forage.picked,home.forage.picked)
 assert.deepEqual(first.home.plots,home.plots)
 assert.equal(redeem(first.home,first.ack,initial),null)
})

test('two independent local DB connections and reopen after lost response preserve exactly one reward',()=>{
 const dir=mkdtempSync(join(tmpdir(),'kkuik-resource-pilot-')),file=join(dir,'resources.sqlite')
 let first,other
 try{
  first=localResourceStore(file);other=localResourceStore(file)
  const a={group,seat:0},b={group,seat:1}
  const baseline=first.transact(a,read,T)
  first.transact(a,take(ids[2]),T)
  assert.equal(other.transact(b,take(ids[2]),T).changed,false)
  first.close();first=undefined;other.close();other=undefined
  first=localResourceStore(file)
  assert.equal(first.transact(a,take(ids[2]),T+1).changed,false)
  const restored=first.transact(a,read,T+1)
  assert.equal(restored.home.wood,baseline.home.wood+3)
  assert.equal(restored.receipt.wood,3)
 }finally{first?.close();other?.close();unlinkSync(file);rmdirSync(dir)}
})
