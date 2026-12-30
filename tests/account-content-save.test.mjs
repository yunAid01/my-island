import test from 'node:test'
import assert from 'node:assert/strict'
import {initialAccountProfile,splitAccountProfile,joinAccountProfile} from '../server/account-profile-fields.js'
import {accountProfileTransaction} from '../server/account-profile-store.js'
import {decorShop} from '../src/world/plaza/village-decor.ts'
const member={accountId:'fixture-a',worldId:'one',role:2,nonce:'session-fixture'}
const zeros=n=>Array(n).fill(0)
function make(n){
 const s=initialAccountProfile(0)
 s.home.insects={counts:zeros(n),total:zeros(n),ready:zeros(n),donated:[]}
 return s
}
test('isle sales and claims follow the global wallet across worlds',()=>{
 const p=make(24)
 p.home.isles={'done.roll-call':20817,'fish.carp':1}
 const split=splitAccountProfile(p,0)
 assert.ok(split)
 assert.deepEqual(split.assets.home.isles,p.home.isles)
 assert.equal(split.estate.home.isles,undefined)
 assert.deepEqual(joinAccountProfile(split.assets,split.estate,0),p)
 const other=joinAccountProfile(split.assets,null,0)
 assert.ok(other)
 assert.deepEqual(other.home.isles,p.home.isles)
 assert.equal(other.home.miles,p.home.miles)
 assert.equal(other.home.insects.ready.length,24)
})
test('expanded counts keep a second estate’s six cooldowns without mutating the source',()=>{
 const old=make(6),next=make(24)
 old.home.insects.ready[1]=777
 next.home.insects.counts[22]=next.home.insects.total[22]=2
 const {assets}=splitAccountProfile(next,0),{estate}=splitAccountProfile(old,0)
 const joined=joinAccountProfile(assets,estate,0)
 assert.deepEqual(joined?.home.insects.ready,[0,777,...zeros(22)])
 assert.equal(joined.home.insects.counts[22],2)
 assert.equal(estate.home.insects.ready.length,6)
 estate.home.insects.ready.push(3)
 assert.equal(joinAccountProfile(assets,estate,0),null)
})
import {purchaseBench} from '../tools/pilots/content-save/bench-command.mjs'
function fixture(){
 const state=make(6)
 const {assets,estate}=splitAccountProfile(state,0)
 const row={identity:member,assets:{revision:7,state:assets},estate:{revision:3,state:estate}}
 let writes=0
 async function rpc(op,p){
  assert.equal(p.p_nonce,member.nonce)
  if(op==='read')return structuredClone(row)
  assert.equal(op,'commit')
  assert.equal(p.p_world,null);assert.equal(p.p_world_rev,null)
  if(p.p_asset_rev!==row.assets.revision||p.p_estate_rev!==row.estate.revision)return {conflict:true}
  row.assets={revision:row.assets.revision+1,state:p.p_assets}
  row.estate={revision:row.estate.revision+1,state:p.p_estate}
  writes++
  return {assetsRevision:row.assets.revision,estateRevision:row.estate.revision}
 }
 return {rpc,row,writes:()=>writes}
}
const cmd={op:'buy-bench',revision:7,estateRevision:3}
test('same role slot never authorizes another account or world, and clients cannot set balances or attach photos',async()=>{
 const f=fixture()
 for(const change of [{accountId:'different'},{worldId:'other'},{role:0}])
  assert.equal((await purchaseBench({...member,...change},cmd,f.rpc)).status,403)
 for(const field of ['worldId','role','owner','photo','miles','price','wallet','state'])
  assert.equal((await purchaseBench(member,{...cmd,[field]:1},f.rpc)).status,400)
 const profile=joinAccountProfile(f.row.assets.state,f.row.estate.state,0)
 profile.home.miles++
 assert.equal((await accountProfileTransaction(member,{op:'save',revision:7,state:profile},f.rpc)).status,403)
 assert.equal(f.writes(),0)
})
test('simultaneous and repeated purchases spend one server price for one estate item',async()=>{
 const f=fixture(),buy=()=>purchaseBench(member,cmd,f.rpc)
 const results=await Promise.all([buy(),buy()])
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
 assert.equal((await buy()).status,409)
 assert.equal(f.writes(),1)
 const {assets,estate}=f.row
 const copy=joinAccountProfile(assets.state,estate.state,0)
 assert.equal(copy.home.miles,130-decorShop.find(d=>d.kind==='bench').price)
 assert.deepEqual(copy.home.decor,[['bench']])
 assert.equal(joinAccountProfile(assets.state,null,0).home.decor,undefined)
})
test('no empty save fallback, insufficient funds or estate-only conflict cannot charge',async()=>{
 for(const change of [f=>f.row.assets.state=null,f=>f.row.assets.state.home.miles=0,f=>f.row.estate.revision++]){
  const f=fixture()
  change(f)
  assert.equal((await purchaseBench(member,cmd,f.rpc)).status,409)
  assert.equal(f.writes(),0)
 }
})

test('a lost receipt does not double charge when retried with the original revisions',async()=>{
 const f=fixture()
 const lost=async(op,args)=>{
  const reply=await f.rpc(op,args)
  if(op==='commit')throw Error('lost')
  return reply
 }
 assert.equal((await purchaseBench(member,cmd,lost)).status,503)
 assert.equal((await purchaseBench(member,cmd,f.rpc)).status,409)
 assert.equal(f.writes(),1)
})
