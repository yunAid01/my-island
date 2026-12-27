import assert from 'node:assert/strict'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {generateKeyPairSync} from 'node:crypto'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {localPrivateEntry} from '../account-private-entry/server.mjs'
import {accountQuotaGuard} from '../../../server/account-movement/quota-guard.mjs'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {checkpointProofAuthority} from '../../../server/account-movement/checkpoint-proof.mjs'
import {accountPeerSnapshot} from '../../../server/account-peer-snapshot.mjs'
import {joinAccountProfile,accountWireSlot} from '../../../server/account-profile-fields.js'
const dir=await mkdtemp(join(tmpdir(),'island-quota-'))
const f=await passwordFixture(process.argv[2],{checkpointPilot:true,peerPilot:true,realtimePilot:true,quotaPilot:true,dbPath:join(dir,'pg')})
const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT:'1',ISLAND_ACCOUNT_CHECKPOINT_PROOF_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1',ISLAND_ACCOUNT_QUOTA_PILOT:'1',ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT:'1'}
const cfg={verify:f.verify,rpc:f.checkpointRpc,env,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))}
const {privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
const proof=checkpointProofAuthority({handle:(h,c)=>accountCheckpointAuthority(cfg).handle(h,c),verify:f.verify,privateKey,hintOnly:true,env})
const peerReader=accountPeerSnapshot({verify:f.verify,rpc:f.peerRpc,env}),calls={grant:0,read:0,move:0}
const fresh=()=>accountQuotaGuard({verify:f.verify,rpc:f.quotaRpc,env,mode:'synthetic'})
// A fresh guard object on every invocation models independent server workers.
const gate=(k,handler)=>(h,c)=>fresh().wrap(k,async(h,c)=>{calls[k]++;return handler(h,c)})(h,c)
const {server}=localPrivateEntry({fixture:f,html:await readFile(new URL('../account-private-entry/index.html',import.meta.url)),module:Buffer.from('export function open(){}'),domainPilot:{
 checkpointRealtime:true,peerObservation:true,move:gate('move',proof.move),peers:gate('read',peerReader),grant:gate('grant',f.realtimeGrant)}})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const tokens=[]
const req=async(path,token,data)=>{const r=await fetch(url+path,{method:'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined});return {status:r.status,data:await (path==='/private-entry.js'?r.text():r.json())}}
const status=()=>f.quotaRpc('quota_status',{})
async function login(i,worldId){
 const r=await req('/api/world',null,{op:'account-login',worldId,loginId:f.credentials[i].login,password:f.credentials[i].password})
 assert.equal(r.status,200);tokens.push(r.data.token);assert.equal((await req('/private-entry.js',r.data.token)).status,200);return r.data.token
}
let final
try{
 const a=await login(1,'dkrc'),b=await login(7,'healing')
 assert.equal((await status()).state,'closed')
 assert.equal((await req('/api/movement',a,{op:'start'})).status,503)
 assert.deepEqual(calls,{grant:0,read:0,move:0})
 await f.quotaPreset('synthetic')
 assert.equal((await status()).state,'ready')
 // Signed scope mismatch, wrong generation, unauthorized token denied.
 const m=f.verify('Bearer '+a)
 for(const override of [{p_world:'healing'},{p_seat:4},{p_generation:m.generation+1}]){
  await assert.rejects(f.quotaRpc('quota_reserve',{p_nonce:m.nonce,p_world:m.worldId,p_seat:m.role,p_generation:m.generation,p_kind:'move',p_mode:'synthetic',...override}),/unavailable/)
 }
 assert.equal((await req('/api/movement','forged',{op:'start'})).status,401)
 assert.deepEqual((await status()).used,{reads:0,grants:0,moves:0,messages:0,authChecks:0})
 // Two accounts in separate worlds, canonical capacity 5 + 4.
 const [ma,mb]=await Promise.all([req('/api/movement',a,{op:'start'}),req('/api/movement',b,{op:'start'})])
 assert.equal(ma.status,200);assert.equal(mb.status,200)
 // Actual moved checkpoint and signed opaque hint. Exact retry is charged
 // conservatively but returns no second hint and does not write again.
 await new Promise(r=>setTimeout(r,300))
 const batch={op:'batch',sequence:ma.data.nextSequence,steps:[[127,0]]}
 const accepted=await req('/api/movement',a,batch)
 assert.equal(accepted.status,200);assert.ok(accepted.data.checkpointHint)
 const replay=await req('/api/movement',a,batch)
 assert.equal(replay.status,200);assert.equal(replay.data.replayed,true);assert.equal(Object.hasOwn(replay.data,'checkpointHint'),false)
 const denied=await Promise.all([req('/api/movement',a,{op:'batch',sequence:1,steps:[[1,0]]}),req('/api/movement',b,{op:'batch',sequence:1,steps:[[1,0]]})])
 assert.ok(denied.every(r=>r.status===429));assert.equal(calls.move,4);assert.equal(f.stats.writes,3)
 // Two grants reserve max capacity (9 auth checks); third is denied.
 const gs=await Promise.all([req('/api/world',a,{op:'account-realtime'}),req('/api/world',b,{op:'account-realtime'})]);gs.push(await req('/api/world',a,{op:'account-realtime'}))
 assert.equal(gs.filter(r=>r.status===200).length,2);assert.equal(gs.filter(r=>r.status===429).length,1);assert.equal(calls.grant,2)
 // 8 concurrent reads across workers: exact global count4, no forwarding
 // after allocation exhausted; foreign data stays absent.
 const rs=await Promise.all(Array.from({length:8},(_,i)=>req('/api/world',i%2?a:b,{op:'account-peers'})))
 assert.equal(rs.filter(r=>r.status===200).length,4);assert.equal(rs.filter(r=>r.status===429).length,4);assert.ok(rs.filter(r=>r.status===200).every(r=>r.data.peers.length===0));assert.equal(calls.read,4)
 const used={reads:4,grants:2,moves:4,messages:19,authChecks:9}
 assert.deepEqual((await status()).used,used)
 // Actual provider observation unknown/stale/low is closed even if
 // synthetic fixture has a local allocation. No provider call occurs.
 for(const [preset,reason] of [['unknown','unknown'],['stale','stale'],['low','headroom'],['expired','expired']]){
  await f.quotaPreset(preset);assert.equal((await status()).state,reason)
  const mode=preset==='expired'?'synthetic':'verified-preview'
  const guarded=accountQuotaGuard({verify:f.verify,rpc:f.quotaRpc,env:{...env,VERCEL:mode==='synthetic'?undefined:'1',ISLAND_ACCOUNT_QUOTA_PROVIDER_VERIFIED:'1'},mode})
  const r=await guarded.wrap('read',()=>assert.fail('forwarded expired quota'))('Bearer '+a,{op:'account-peers'})
  assert.equal(r.status,503);assert.equal(r.data.reason,reason)
  assert.deepEqual((await status()).used,used)
 }
 await f.quotaPreset('verified');assert.equal((await status()).state,'ready')
 // Release is never budgeted/blocked, and revoked token cannot reserve.
 assert.equal((await req('/api/world',a,{op:'account-release'})).status,200)
 await assert.rejects(f.quotaRpc('quota_reserve',{p_nonce:m.nonce,p_world:m.worldId,p_seat:m.role,p_generation:m.generation,p_kind:'read',p_mode:'verified-preview'}),/unavailable/)
 final=await status();assert.deepEqual(final.used,used);assert.equal(final.providerLive,false);assert.equal(final.gameReady,false)
 assert.equal((await req('/api/world',b,{op:'account-release'})).status,200)
}finally{
 for(const t of tokens)await req('/api/world',t,{op:'account-release'}).catch(()=>{})
 await new Promise(resolve=>server.close(resolve));await f.close()
}
try{
 // Reopen the same actual local PostgreSQL data directory. Counters survive
 // process/connection restart, not a Map reset; the operator read is inert.
 const {PGlite}=await import(pathToFileURL(resolve(process.argv[2])).href),db=await PGlite.create(join(dir,'pg'))
 try{
  await db.exec('set role service_role')
  const reopened=async()=>(await db.query('select public.island_account_quota_status_draft() as status')).rows[0].status
  assert.deepEqual((await reopened()).used,final.used);assert.deepEqual(await reopened(),await reopened())
  console.log('PASS actual password HTTP + durable PostgreSQL quota: closed/unknown/stale/low/expired, atomic concurrent limits, cross-world scope, release, reopen',JSON.stringify(final.used))
 }finally{await db.close()}
}finally{await rm(dir,{recursive:true,force:true})}
