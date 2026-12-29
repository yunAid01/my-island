// Offline seam proof. Only the existing disposable PGlite fixture is used.
// No HTTP listener, production flags, hosted credentials or published files.
import assert from 'node:assert/strict'
import {passwordFixture} from './db.mjs'
import {buildAccountRenderer} from '../../account-renderer-bundle.mjs'
import {accountRendererHandler} from '../../../server/account-renderer-preview.js'
import {accountCheckpointAuthority} from '../../../server/account-movement/checkpoint-authority.mjs'
import {accountPeerSnapshot} from '../../../server/account-peer-snapshot.mjs'
import {accountWireSlot,joinAccountProfile,splitAccountProfile} from '../../../server/account-profile-fields.js'

if(process.env.VERCEL_ENV==='production')throw Error('Local fixture only')
const preview=()=>({VERCEL_ENV:'preview'})
const renderer=await buildAccountRenderer()
assert.ok(renderer.length>500000&&renderer.length<=4286394)
const f=await passwordFixture(process.argv[2],{peerPilot:true,checkpointPilot:true})
const active=new Set()
let reads=0
// Test the default refusal separately. For the inner handler, inject only
// local verification, SQL RPC and an in-memory build. No provider proof implied.
const closed=accountRendererHandler({env:preview})
const local=accountRendererHandler({env:preview,config:()=>({mode:'preview'}),
 verify:(h,_,now)=>f.verify(h,now),rpc:()=>f.rpc,read:async()=>{reads++;return renderer}})
const observation={env:{...preview(),ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1',ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT:'1'},verify:f.verify}
const movement=accountCheckpointAuthority({...observation,rpc:f.checkpointRpc,
 validateProfile:(a,e,role)=>!!joinAccountProfile(a,e,accountWireSlot(role))})
const peers=accountPeerSnapshot({...observation,rpc:f.peerRpc})

async function call(handler,h,op,expected){
 const body={op}
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(code){this.code=code;return this},end(v){this.payload=v}}
 await handler({method:'POST',headers:{authorization:h,'content-type':'application/json'},body},res,body)
 assert.equal(res.code,expected)
 if(op==='account-renderer'){
  assert.equal(res.headers['Cache-Control'],'private, no-store')
  assert.ok(expected===200?res.payload===renderer:res.payload===undefined)
 }else if(expected===409)assert.equal(JSON.parse(res.payload).code,'load-required')
}
async function enter(role){
 const {login:loginId,password}=f.credentials[role]
 const result=await f.adapter.login({op:'account-login',worldId:'dkrc',loginId,password},[192,0,2,role+1].join('.'))
 assert.equal(result.status,200)
 const {token,gameReady,generation}=result.data
 const h='Bearer '+token
 active.add(h)
 const member=f.verify(h)
 assert.ok(member&&member.role===role&&member.worldId==='dkrc'&&member.generation===generation&&gameReady===false)
 return {h,member}
}
async function release(h){
 assert.equal((await f.adapter.session({op:'account-release'},h)).status,200)
 active.delete(h)
}
const row=p=>f.rpc('read',{p_nonce:p.member.nonce})
function questRoundTrip(prepared,role){
 // Detached synthetic copy only. No save or reset, including on failure.
 const slot=accountWireSlot(role)
 const state=joinAccountProfile(prepared.assets.state,prepared.estate.state,slot)
 state.quests=[{from:role,accepted:1700000000000,kind:1,topic:2,base:3,done:role%2===1}]
 const saved=splitAccountProfile(state,slot)
 assert.deepEqual(saved.assets,prepared.assets.state)
 assert.deepEqual(saved.estate,{...prepared.estate.state,quests:state.quests})
 assert.deepEqual(joinAccountProfile(saved.assets,saved.estate,slot),state)
}
const visible=async p=>{
 const result=await peers(p.h,{op:'account-peers'})
 assert.equal(result.status,200)
 return result.data.peers.map(q=>q.role).sort()
}
let step='five simultaneous admissions'
try{
 const players=[]
 for(let i=0;i<5;i++)players.push(await enter(i))
 assert.deepEqual(await f.counts(),{assets:9,estates:0,leases:5})
 step='uninitialized profile refusal'
 for(const {h} of players){
  await call(closed,h,'account-renderer',503)
  await call(f.profileHandler,h,'load-existing',409)
  await call(local,h,'account-renderer',409)
 }
 assert.equal(reads,0)
 assert.deepEqual(await f.counts(),{assets:9,estates:0,leases:5})
 console.log('PASS five signed logins; default gate 503; missing estate 409 on both existing-only reads and renderer; no code served')
 step='isolated synthetic estate setup'
 for(const p of players){
  const before=await row(p)
  assert.ok(before.assets.state&&before.assets.revision===1&&before.estate.revision===0)
  // Only in this empty synthetic DB. Never turn load-existing into a write.
  await call(f.profileHandler,p.h,'load',200)
  const prepared=await row(p)
  assert.deepEqual(prepared.assets,before.assets)
  assert.equal(prepared.estate.revision,1)
  questRoundTrip(prepared,p.member.role)
  await call(f.profileHandler,p.h,'load-existing',200)
  await call(local,p.h,'account-renderer',200)
  assert.deepEqual(await row(p),prepared)
 }
 assert.deepEqual(await f.counts(),{assets:9,estates:5,leases:5})
 assert.equal(reads,5)
 console.log('PASS five synthetic quest round trips; all other profile fields unchanged')
 console.log('PASS five prepared estates, same five leases, private ESM delivered five times, global assets unchanged; bytes',renderer.length)
 step='confirmed peer projections'
 for(const p of players)assert.equal((await movement.handle(p.h,{op:'start'})).status,200)
 for(const p of players)assert.deepEqual(await visible(p),[0,1,2,3,4].filter(i=>i!==p.member.role))
 step='exit and re-admission'
 const fifth=players[4]
 await release(fifth.h)
 await call(local,fifth.h,'account-renderer',401)
 assert.deepEqual(await visible(players[0]),[1,2,3])
 const next=await enter(4)
 assert.ok(next.member.generation>fifth.member.generation)
 await call(local,next.h,'account-renderer',200)
 await call(local,fifth.h,'account-renderer',401)
 assert.equal(reads,6)
 assert.deepEqual(await f.counts(),{assets:9,estates:5,leases:5})
 console.log('PASS all five see four confirmed peer records; exit removes fifth; same seat re-enters with new generation; old ticket denied')
}catch{
 console.error('FAIL local gate proof at',step)
 process.exitCode=1
}finally{
 for(const h of active)await release(h)
 assert.equal((await f.counts()).leases,0)
 await f.close()
}
