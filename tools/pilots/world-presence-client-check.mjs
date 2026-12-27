import test from 'node:test'
import assert from 'node:assert/strict'
import {previewPresence,publicBody} from '../../src/app/network/world-presence-client.ts'
import {syntheticRegistry,createAdmission} from './account-admission/admission.mjs'
import {memoryRateLimit} from './account-admission/rate-limit.mjs'
import {syntheticPresence} from './account-admission/presence.mjs'
import {localWorldTransport} from './world-presence-transport.mjs'
const pose=(x=0,action='',age=0)=>({zone:'home',seed:0,x,y:0,z:0,yaw:0,wave:false,action,age})
test('five actual client instances, acknowledged action ordering, no extra worlds or private alias',async()=>{
 let now=100000
 const clock=()=>now,{records,passwords}=await syntheticRegistry()
 const admission=await createAdmission({records,clock,limiter:memoryRateLimit({accountMax:30,clientMax:60})})
 const presence=syntheticPresence(admission,{clock})
 const broker=localWorldTransport(presence,{now:clock,limit:{rate:35,capacity:40,monthly:10000},identity:h=>admission.verify(h)?.accountId})
 async function join(accountId,worldId){
  const login=await admission.login({accountId,worldId,password:passwords.get(accountId)},accountId)
  assert.equal(login.status,200)
  const header='Bearer '+login.token,lease=broker.claim(header)
  if(!lease)return null
  const client=previewPresence(lease,{
   publish:async(p,e)=>broker.publish(header,p,e),renew:async()=>broker.renew(header),
   release:async()=>broker.release(header),events:async()=>broker.pending(header),acknowledge:async e=>broker.ack(header,e)
  },clock)
  return {header,client,lease}
 }
 const all=[]
 for(const id of ['jiwon','yejin','taeyoung','beomjin','seoyeon'])all.push(await join(id,'dkrc'))
 assert.deepEqual(all.map(a=>a.lease.role),[0,1,2,3,4])
 assert.equal(await join('jiwon','boksul'),null)
 const outside=await join('hyoseon','janghowon')
 const tick=async()=>{now+=1000;for(const {client} of [...all,outside])await client.flush()}
 for(const {client,lease} of [...all,outside])assert.ok(client.update({...pose(lease.role),garden:17,plot:2,homeTank:['private'],role:0}))
 await tick()
 for(const a of all){
  assert.ok(a.client.ingest(broker.snapshot(a.header)))
  assert.equal(a.client.others().length,4)
  assert.ok(a.client.others().every(p=>p.role!==a.lease.role&&!('garden' in p.body)&&!('role' in p.body)))
 }
 assert.ok(outside.client.ingest(broker.snapshot(outside.header)));assert.equal(outside.client.others().length,0)
 const actor=all[4].client
 assert.ok(actor.update(pose(4,'dig')));assert.ok(actor.update(pose(4,'water')));assert.ok(actor.update(pose(4,'')))
 await tick();await tick();await tick()
 assert.equal(actor.pending(),0)
 for(const a of all.slice(0,4)){
  const received=[]
  assert.ok(await a.client.receive(e=>{if(e.role===4)received.push(e.body.action);return true}))
  assert.deepEqual(received,['','dig','water',''])
  assert.equal(broker.pending(a.header).length,0)
 }
 assert.ok(await all[4].client.stop()===undefined)
 assert.ok(all[0].client.ingest(broker.snapshot(all[0].header)))
 assert.equal(all[0].client.others().length,3)
})
test('unknown provider budget fails closed and caller sees retained action',async()=>{
 const lease={worldId:'test',role:4,capacity:5,generation:1,until:10000}
 const client=previewPresence(lease,{publish:async()=> 'blocked',renew:async()=>null,release:async()=>{},events:async()=>[],acknowledge:async()=>true},()=>0)
 assert.equal(client.update(pose(0,'chop')),true)
 assert.equal(await client.flush(),false)
 assert.equal(client.ready(),false);assert.equal(client.pending(),1)
 assert.equal(client.update(pose(0,'dig')),false)
 assert.deepEqual(publicBody({...pose(),plot:0,garden:1,role:0,petOutfits:{},homeTank:['private']}),pose())
})
