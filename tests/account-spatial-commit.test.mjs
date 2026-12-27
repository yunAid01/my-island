import test from 'node:test'
import assert from 'node:assert/strict'
import {commitSpatial} from '../server/account-movement/spatial-commit.mjs'
const args={p_nonce:'nonce',p_operation:'op',p_asset_rev:2,p_assets:{},p_estate_rev:null,p_estate:null,p_world_rev:4,p_world:{}}
const env={ISLAND_ACCOUNT_CHECKPOINT_PILOT:'1'}
test('spatial commit uses exact caller checkpoint independently, no generic fallback',async()=>{
 const rpc=async(name,body)=>({name,body})
 const r=await Promise.all([5,9].map(checkpointRevision=>commitSpatial(rpc,{checkpointRevision},env,args)))
 assert.deepEqual(r.map(x=>[x.name,x.body.p_expected]),[['movement_action',5],['movement_action',9]])
 assert.ok(r.every(x=>!Object.hasOwn(x.body,'p_estate')))
 await assert.rejects(commitSpatial(rpc,null,env,args),/checkpoint/)
 await assert.rejects(commitSpatial(rpc,{checkpointRevision:0},env,args),/checkpoint/)
 await assert.rejects(commitSpatial(rpc,{checkpointRevision:1},env,{...args,p_estate:{}}),/checkpoint/)
})
test('sticky pilot compatibility and nonspatial redemption are separate',async()=>{
 const rpc=async(name,body)=>({name,body})
 assert.deepEqual(await commitSpatial(rpc,{}, {},args),{name:'commit',body:args})
 assert.deepEqual(await commitSpatial(rpc,null,env,args,false),{name:'commit',body:args})
 assert.equal((await commitSpatial(rpc,{checkpointRevision:4},{},args)).name,'movement_action')
})
