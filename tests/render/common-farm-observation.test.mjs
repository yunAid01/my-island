import test from 'node:test'
import assert from 'node:assert/strict'
import {commonFarmClient} from '../../src/render/farming/common-farm-client.ts'
import {visibleCommonPlots} from '../../src/world/farming/personal-farm-view.ts'
const plot=(x,crop=-1)=>({region:'home',seed:0,x,z:-39,dug:true,crop,watered:-1})
const settle=()=>new Promise(resolve=>setImmediate(resolve))
test('preview observers refresh shared plot outside menu, throttle and reject stale/wrong-world data',async t=>{
 let now=1000,revision=0,plots=[],world='kkuik',reads=0
 t.mock.method(globalThis,'fetch',async (_url,opts)=>{
  assert.equal(JSON.parse(opts.body).op,'read')
  reads++;return Response.json({world,revision,plots,changed:false,now:now+50,profileRevision:1})
 })
 const clients=Array.from({length:4},(_,seat)=>commonFarmClient({locked:()=>false},'synthetic-'+seat,()=>now))
 for(const c of clients)c.tick(false,false);assert.equal(reads,0)
 for(const c of clients)c.tick(false);await settle()
 assert.equal(reads,4);assert.ok(clients.every(c=>c.snapshot().revision===0))
 revision=1;plots=[plot(-30,0)]
 for(let i=0;i<60;i++)for(const c of clients)c.tick(true)
 assert.equal(reads,4);now+=1800
 for(const c of clients)c.tick(true);await settle()
 assert.equal(reads,8);assert.ok(clients.every(c=>c.snapshot().plots[0].crop===0))
 now+=4000;for(const c of clients)c.tick(true);assert.equal(reads,8);assert.equal(clients[0].now(),now+50)
 revision=0;await assert.rejects(clients[0].read(),/invalid common field/);assert.equal(clients[0].snapshot().revision,1)
 world='gang-park-park-min';revision=2
 await assert.rejects(clients[1].read(),/invalid common field/);assert.equal(clients[1].snapshot().revision,1)
})
test('common and personal projections coexist without mutating ledgers or duplicating overlap',()=>{
 const personal=[plot(-27,2),plot(-30,1)],shared=[plot(-30,0),plot(-33,3)],before=JSON.stringify([personal,shared])
 assert.deepEqual(visibleCommonPlots(personal,shared),[personal[0],personal[1],shared[1]])
 assert.equal(JSON.stringify([personal,shared]),before)
})
