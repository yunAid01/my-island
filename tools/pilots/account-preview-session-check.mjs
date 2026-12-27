import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {issueAccountPreview,verifyAccountPreview} from '../../server/account-preview-token.js'
import {openAccountPreviewSession} from '../../src/app/session/account-preview-session.ts'
const now=10000,clock=()=>now,config={mode:'preview',origin:'https://synthetic-preview.invalid',signingKey:randomBytes(32).toString('hex')}
const member={accountId:randomUUID(),worldId:'dkrc',role:4,nonce:randomUUID(),expires:now+900000,generation:7}
const token=issueAccountPreview(config,member,now),ticket={token,worldId:'dkrc',role:4,expires:member.expires,generation:7,gameReady:false}
const lease={worldId:'dkrc',role:4,capacity:5,generation:7,until:now+45000}
function fixture(overrides={}){
 let released=0,opens=0
 const transport={publish:async()=> 'accepted',renew:async()=>lease,release:async()=>{released++},events:async()=>[],acknowledge:async()=>true}
 const adapter={async open(t){
  opens++
  const verified=verifyAccountPreview('Bearer '+t.token,config,now)
  if(!verified)return null
  return {mode:'read-only-account-preview',budgetVerified:true,lease,profile:{worldId:'dkrc',revision:3,state:{private:'not rendered'}},avatar:'seoyeon',transport,snapshot:async()=>({...lease,peers:[]}),...overrides}
 }}
 return {adapter,counts:()=>({released,opens})}
}
test('valid signed preview account obtains literal seat 4 and strips mutable profile before scene',async()=>{
 const f=fixture(),opened=await openAccountPreviewSession(ticket,f.adapter,clock)
 assert.equal(opened.lease.role,4);assert.equal(opened.avatar,'seoyeon')
 assert.deepEqual(Object.keys(opened).sort(),['avatar','lease','snapshot','transport'])
 assert.equal((await opened.snapshot()).capacity,5);assert.deepEqual(f.counts(),{released:0,opens:1})
})
test('unknown budget, different world/role/generation, persisted profile unavailable and readiness flags fail closed',async()=>{
 for(const changes of [{budgetVerified:false},{mode:'play'},{lease:{...lease,role:0}},{lease:{...lease,generation:8}},{lease:{...lease,worldId:'healing'}},{lease:{...lease,until:now-1}},{profile:{worldId:'healing',revision:3,state:{}}},{profile:null}]){
  const f=fixture(changes)
  await assert.rejects(openAccountPreviewSession(ticket,f.adapter,clock))
  assert.deepEqual(f.counts(),{released:1,opens:1})
 }
 for(const changes of [{gameReady:true},{role:5},{expires:now-1},{token:'local1.test'}]){
  const f=fixture()
  await assert.rejects(openAccountPreviewSession({...ticket,...changes},f.adapter,clock))
  assert.deepEqual(f.counts(),{released:0,opens:0})
 }
 const f=fixture()
 await assert.rejects(openAccountPreviewSession({...ticket,token:token.slice(0,-1)+(token.endsWith('A')?'B':'A')},f.adapter,clock))
 assert.deepEqual(f.counts(),{released:0,opens:1})
})
test('batched mode exact approval and port isolation',async()=>{
 const batchMovement={read:async()=>({status:200,data:{}}),send:async()=>({status:200,data:{}})}
 const f=fixture({mode:'batched-account-preview',batchMovement})
 const opened=await openAccountPreviewSession(ticket,f.adapter,clock)
 assert.equal(opened.batchMovement,batchMovement)
 for(const changes of [{mode:'batched-account-preview'},{batchMovement},{mode:'batched-account-preview',batchMovement,movement:{read(){},move(){}}}]){
  const bad=fixture(changes);await assert.rejects(openAccountPreviewSession(ticket,bad.adapter,clock))
  assert.equal(bad.counts().released,1)
 }
})
test('farm port only available on exact explicit batch connection',async()=>{
 const farm={read:async()=>({status:200,data:{}}),send:async()=>({status:200,data:{}})}
 const batchMovement={read:async()=>({status:200,data:{}}),send:async()=>({status:200,data:{}})}
 const ok=fixture({mode:'batched-account-preview',batchMovement,farm})
 assert.equal((await openAccountPreviewSession(ticket,ok.adapter,clock)).farm,farm)
 const wrong=fixture({farm});await assert.rejects(openAccountPreviewSession(ticket,wrong.adapter,clock))
 assert.equal(wrong.counts().released,1)
})
test('resource port exclusive to separately approved batch mode',async()=>{
 const resource={read:async()=>({status:200,data:{}}),send:async()=>({status:200,data:{}})}
 const batchMovement={read:async()=>({status:200,data:{}}),send:async()=>({status:200,data:{}})}
 const ok=fixture({mode:'batched-account-preview',batchMovement,resource})
 assert.equal((await openAccountPreviewSession(ticket,ok.adapter,clock)).resource,resource)
 for(const changes of [{resource},{mode:'batched-account-preview',batchMovement,resource,farm:resource}]){
  const bad=fixture(changes);await assert.rejects(openAccountPreviewSession(ticket,bad.adapter,clock));assert.equal(bad.counts().released,1)
 }
})
