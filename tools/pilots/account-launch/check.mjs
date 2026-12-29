// No live transport. This checks all 15 memberships through real login/lease/profile RPCs.
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {accountProfileTransaction} from '../../../server/account-profile-store.js'
import {exampleSource} from './example.mjs'
import {splitAccountProfile} from '../../../server/account-profile-fields.js'
import {exerciseLaunch} from './exercise.mjs'

const f=await passwordFixture(process.argv[2],{peerPilot:true,checkpointPilot:true,launchPilot:exerciseLaunch})
const seats={dkrc:[0,1,2,3,4],janghowon:[0,1,5,6],healing:[0,1,7,8],boksul:[0,1]}
const ids=new Map(),old=exampleSource(Array(9).fill(null))
async function privateRead(authorization){
 const res={status(code){this.code=code;return this},end(text){if(text)this.data=JSON.parse(text)}}
 await f.profileHandler({method:'POST',headers:{authorization,'content-type':'application/json'},body:{op:'load-existing'}},res)
 return res
}
async function enter(i,worldId,role,returning=false){
 const {login:loginId,password}=f.credentials[i]
 const login=()=>f.adapter.login({op:'account-login',worldId,loginId,password},'192.0.2.1')
 const r=await login()
 assert.equal(r.status,200)
 const h='Bearer '+r.data.token,m=f.verify(h)
 try{
  assert.ok(m&&m.role===role&&m.worldId===worldId)
  if(ids.has(i))assert.ok(ids.get(i)===m.accountId)
  ids.set(i,m.accountId)
  if(i===4)assert.equal((await login()).status,409)
  const profile=body=>accountProfileTransaction(m,body,f.rpc)
  const load=()=>profile({op:'load-existing'})
  const first=await load()
  assert.equal(first.status,200)
  const {state,revision}=first.data
  assert.deepEqual(await load(),first)
  const response=await privateRead(h)
  assert.equal(response.code,200)
  assert.deepEqual(response.data,{...first.data,worldId,character:old[i].character})
  assert.equal(state.home.miles,i===0&&(returning||worldId!=='dkrc')?1740:2000)
  assert.deepEqual(state.wardrobe,old[i].profile.wardrobe)
  assert.deepEqual(state.home.petRack,old[i].profile.home.petRack)
  assert.deepEqual(state.petOutfits,old[i].profile.petOutfits)
  assert.equal(state.home.plots.some(p=>p.dug),returning)
  assert.equal(state.home.built,false)
  assert.ok(!state.quests&&!state.home.shares)
  if(i===0&&worldId==='dkrc'&&!returning){
   state.home.miles=1740;state.home.plots[0].dug=true
   assert.equal((await profile({op:'save',revision,state})).status,403)
   // Emulate a trusted purchase and plot edit once, never a browser balance write.
   const {assets,estate}=splitAccountProfile(state,0)
   const saved=await f.rpc('commit',{p_nonce:m.nonce,p_operation:randomUUID(),p_asset_rev:revision,p_assets:assets,
    p_estate_rev:1,p_estate:estate,p_world_rev:null,p_world:null})
   assert.equal(saved.assetsRevision,revision+1)
   assert.deepEqual((await load()).data.state,state)
  }
 }finally{await f.adapter.session({op:'account-release'},h)}
 const expired=await privateRead(h)
 assert.equal(expired.code,401)
 assert.equal(expired.data,undefined)
}
try{
 for(const [world,indices] of Object.entries(seats))for(const [role,i] of indices.entries())await enter(i,world,role)
 await enter(0,'dkrc',0,true)
 const {login:loginId,password}=f.credentials[4]
 assert.equal((await f.adapter.login({op:'account-login',worldId:'healing',loginId,password},'192.0.2.1')).status,401)
 assert.equal(new Set(ids.values()).size,9)
 assert.deepEqual(await f.counts(),{assets:9,estates:15,leases:0})
 console.log('PASS 9 accounts / 15 seats, shared spent balance on reload and re-entry, local plots, no browser credit, zero leases')
}finally{await f.close()}
