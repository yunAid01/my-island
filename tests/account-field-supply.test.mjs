import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {accountFieldSupplies} from '../server/account-farm/supplies.mjs'
import {initialAccountProfile,splitAccountProfile} from '../server/account-profile-fields.js'
const actor={accountId:randomUUID(),worldId:'dkrc',role:4,generation:1,nonce:randomUUID(),expires:50000}
const buy={op:'supply',item:'seed',crop:0,revision:1}
function setup(miles=2000){
 const p=initialAccountProfile(0)
 p.home.miles=miles;p.home.plots[7].dug=true
 const {assets,estate}=splitAccountProfile(p,0)
 const row={identity:{accountId:actor.accountId,worldId:'dkrc',role:4},assets:{state:assets,revision:1},estate:{state:estate,revision:2}}
 const writes=[]
 const cfg={verify:()=>actor,clock:()=>100,env:{VERCEL_ENV:'preview',ISLAND_ACCOUNT_FARM_PILOT:'1'},rpc:async(name,args)=>{
  assert.equal(args.p_nonce,actor.nonce)
  if(name==='read')return structuredClone(row)
  assert.equal(name,'commit')
  if(args.p_asset_rev!==row.assets.revision)return {conflict:true}
  writes.push(args)
  row.assets={state:args.p_assets,revision:args.p_asset_rev+1}
  return {assetsRevision:row.assets.revision}
 }}
 const run=(c,overrides)=>accountFieldSupplies({...cfg,...overrides})('local',c)
 return {run,row,writes}
}
test('field supply commands derive account, prices and inventory from the server and only mutate global assets',async()=>{
 const {run,row,writes}=setup(),before=structuredClone(row.estate)
 assert.equal((await run(buy)).status,200)
 assert.deepEqual(row.assets.state.home.seeds,[1,0,0])
 assert.equal(row.assets.state.home.miles,1995)
 assert.equal((await run(buy)).status,409)
 assert.equal((await run({op:'supply',item:'can',revision:2})).status,200)
 assert.equal(row.assets.state.home.miles,1955)
 assert.equal(row.assets.state.tool,'can')
 assert.equal((await run({op:'supply',item:'shovel',revision:3})).status,200)
 assert.equal(row.assets.state.tool,'shovel')
 assert.equal((await run({op:'supply',item:'can',revision:4})).status,200)
 assert.equal(row.assets.state.home.miles,1955)
 assert.deepEqual(row.estate,before)
 for(const w of writes)for(const k of ['p_world_rev','p_world','p_estate_rev','p_estate'])assert.equal(w[k],null)
})
test('a sword is a local expedition choice only and never changes owned gear or balances',async()=>{
 const {run,row,writes}=setup(),before=structuredClone(row.assets.state)
 const c={op:'supply',item:'sword',revision:1}
 const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_FARM_PILOT:'1',ISLAND_LOCAL_VOYAGE:'1',ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT:'1'}
 assert.equal((await run(c)).status,400)
 for(const patch of [{VERCEL:'1'},{ISLAND_LOCAL_VOYAGE:'0'},{ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT:'0'}])
  assert.equal((await run(c,{env:{...env,...patch}})).status,400)
 assert.equal((await run({...c,gear:[1,1,1]},{env})).status,400)
 assert.equal(writes.length,0)
 assert.equal((await run(c,{env})).status,200)
 assert.deepEqual(row.assets.state,{...before,tool:'sword'})
 assert.equal((await run(c,{env})).status,409)
 assert.equal(writes.length,1)
})
test('no writes on invalid identity, account scope, denied command or insufficient balance',async()=>{
 const {run,row,writes}=setup(4)
 for(const change of [{worldId:'healing'},{price:0},{role:0},{revision:0},{crop:4},{item:'shovel'}, {item:'gold'}])
  assert.equal((await run({...buy,...change})).status,400)
 assert.equal((await run(buy)).status,409)
 assert.equal((await run(buy,{env:{}})).status,404)
 assert.equal((await run(buy,{verify:()=>null})).status,401)
 assert.equal((await run(buy,{clock:()=>actor.expires})).status,401)
 row.identity.role=1
 assert.equal((await run(buy)).status,403)
 assert.equal(writes.length,0)
})
test('two simultaneous seed requests with the same receipt revision can debit only once',async()=>{
 const {run,row,writes}=setup()
 const results=await Promise.all([run(buy),run(buy)])
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
 assert.equal(writes.length,1)
 assert.equal(row.assets.state.home.miles,1995)
})
