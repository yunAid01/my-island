import test from 'node:test'
import assert from 'node:assert/strict'
import {accountProfileClient} from '../src/app/network/account-profile-client.ts'
const now=123000,ticket={token:'aw1.synthetic.'+'a'.repeat(43),worldId:'dkrc',role:4,generation:3,expires:now+800000,gameReady:false}
const response=(status,data)=>new Response(JSON.stringify(data),{status})
const load=(revision=7,state={role:0,wardrobe:{owned:[0,1],wearing:0}})=>response(200,{worldId:'dkrc',revision,state})
test('account seat 4 uses bearer only; lost ACK retries exact CAS bytes and does not mutate snapshot',async()=>{
 const calls=[],answers=[load(),new Error('lost ACK'),response(200,{worldId:'dkrc',revision:8})]
 const c=accountProfileClient(ticket,async(url,init)=>{
  calls.push({url,...init})
  const answer=answers.shift();if(answer instanceof Error)throw answer;return answer
 },()=>now)
 const r=await c.load();assert.equal(r.kind,'loaded')
 const draft=c.snapshot().state;draft.wardrobe.wearing=1
 assert.equal(c.snapshot().state.wardrobe.wearing,0)
 assert.equal((await c.save(draft)).kind,'retry');assert.equal(c.pending(),true)
 draft.wardrobe.wearing=0
 assert.equal((await c.load()).kind,'retry')
 assert.equal((await c.save(draft)).kind,'retry')
 assert.equal((await c.retry()).kind,'saved');assert.equal(c.snapshot().state.wardrobe.wearing,1)
 assert.equal(c.snapshot().revision,8)
 assert.equal(calls.length,3);assert.equal(calls[1].body,calls[2].body)
 assert.deepEqual(JSON.parse(calls[1].body),{op:'save',revision:7,state:{role:0,wardrobe:{owned:[0,1],wearing:1}}})
 assert.ok(calls.every(x=>x.url==='/api/profile'&&x.headers.Authorization==='Bearer '+ticket.token&&x.cache==='no-store'))
})
test('conflict never auto-merges or retries with latest revision; reload is explicit',async()=>{
 let count=0
 const c=accountProfileClient(ticket,async()=>[load(),response(409,{code:'stale-profile'}),load(8)][count++],()=>now)
 await c.load();assert.equal((await c.save(c.snapshot().state)).kind,'conflict')
 assert.equal((await c.save(c.snapshot().state)).kind,'conflict');assert.equal(count,2)
 assert.equal(c.snapshot().revision,7);assert.equal((await c.load()).kind,'loaded');assert.equal(c.snapshot().revision,8)
})
test('world mismatch, invalid revision, denied and expired token fail closed with no legacy identity fallback',async()=>{
 for(const bad of [response(200,{worldId:'boksul',revision:1,state:{}}),response(200,{worldId:'dkrc',revision:0,state:{}}),response(401,{})]){
  const c=accountProfileClient(ticket,async()=>bad,()=>now)
  assert.ok(['invalid','denied'].includes((await c.load()).kind))
  assert.equal((await c.save({})).kind,'closed');assert.equal(c.snapshot(),null)
 }
 let time=now,requests=0
 const c=accountProfileClient(ticket,async()=>{requests++;return load()},()=>time)
 await c.load();time=ticket.expires
 assert.equal((await c.save({})).kind,'closed');assert.equal(requests,1)
})
test('concurrent call blocked, close during inflight never exposes profile',async()=>{
 let complete
 const c=accountProfileClient(ticket,()=>new Promise(resolve=>{complete=resolve}),()=>now)
 const request=c.load()
 assert.equal((await c.load()).kind,'busy')
 c.close();complete(load())
 assert.equal((await request).kind,'closed');assert.equal(c.snapshot(),null)
})
