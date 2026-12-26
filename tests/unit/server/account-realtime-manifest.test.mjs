import test from 'node:test'
import assert from 'node:assert/strict'
import {memberTopicReceiver} from '../../../tools/pilots/account-admission/postgres/realtime-manifest.mjs'
const base=1800000000,topic=(world,seat,generation=1)=>`island-member-v2:preview:${world}:${seat}:${generation}:00000000-0000-0000-0000-${String(seat+1).padStart(12,'0')}`
const peers=Array.from({length:5},(_,seat)=>({topic:topic('dkrc',seat),seat,generation:1,expires:base+20}))
const manifest={ok:true,writeTopic:peers[4].topic,peers}
const body={zone:'home',seed:0,x:1,y:0,z:1,yaw:0,wave:false,action:'',age:0}
test('only trusted provider topic selects canonical role including fifth seat; forged claims and serials fail',()=>{
 const r=memberTopicReceiver('dkrc',4,{clock:()=>base*1000});assert(r.install(manifest))
 for(const p of peers.slice(0,4))assert.deepEqual(r.receive(p.topic,{serial:1,body}),{role:p.seat,generation:p.generation,serial:1,body})
 assert.equal(r.receive(peers[0].topic,{serial:1,body}),null)
 for(const packet of [{serial:2,body,role:4},{serial:2,body:{...body,role:4}},{serial:2,body:{...body,garden:0}},{serial:3,body:{...body,x:Infinity}},{serial:2,body,generation:3}])assert.equal(r.receive(peers[0].topic,packet),null)
 assert.equal(r.receive(topic('healing',0),{serial:2,body}),null);assert.equal(r.receive(peers[4].topic,{serial:1,body}),null)
 assert.deepEqual(r.receive(peers[0].topic,{serial:2,body}),{role:0,generation:1,serial:2,body})
})
test('new authoritative manifest replaces removed sender and rejects stale generation packet; expiry and invalid refresh fail closed',()=>{
 let now=base*1000;const r=memberTopicReceiver('dkrc',4,{clock:()=>now});assert(r.install(manifest))
 const premature={...peers[0],topic:topic('dkrc',0,2),generation:2}
 assert(!r.install({...manifest,peers:[premature,...peers.slice(1)]}),'old JWT quarantine is still active')
 assert(r.install(manifest));now+=23000
 const renewed=peers.map(p=>({...p,expires:base+43})),changed={...renewed[0],topic:topic('dkrc',0,2),generation:2}
 const fresh={...manifest,peers:[changed,...renewed.slice(1)]}
 assert(r.install(fresh));assert.equal(r.receive(peers[0].topic,{serial:10,body}),null);assert.equal(r.receive(changed.topic,{serial:1,body}).generation,2)
 assert(!r.install({...fresh,peers:renewed}));assert.equal(r.receive(changed.topic,{serial:2,body}),null)
 assert(r.install(fresh));assert(!r.install({...fresh,writeTopic:peers[0].topic}));assert.equal(r.receive(changed.topic,{serial:2,body}),null)
 assert(r.install(fresh));now+=21000;assert.equal(r.receive(changed.topic,{serial:20,body}),null);assert(!r.install(fresh))
})
test('duplicate seats, out-of-world topic and role overflow are never installed',()=>{
 const r=memberTopicReceiver('dkrc',4,{clock:()=>base*1000});for(const replacement of [{...peers[0],topic:topic('healing',0)},{...peers[0],seat:1},{...peers[0],generation:3},{...peers[0],expires:base+999},{...peers[0],seat:5,topic:topic('dkrc',5)}])assert(!r.install({...manifest,peers:[replacement,...peers.slice(1)]}))
 assert(!memberTopicReceiver('__proto__',0,{clock:()=>base*1000}).install(manifest))
})
