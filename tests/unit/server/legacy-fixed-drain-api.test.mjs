import test from 'node:test'
import assert from 'node:assert/strict'
import garden from '../../../api/garden.js'
import {issueProfile} from '../../../server/profile-token.js'
import {issueVisitor} from '../../../server/guest-ticket.js'
import {settlement} from '../../../src/world/land/settlement.ts'
import {pack,unpack} from '../../../server/village-rows.js'
const beds=()=>[{dug:true,crop:1,watered:-1},...Array.from({length:3},()=>({dug:false,crop:-1,watered:-1}))]
test('legacy preview drain fences new planting for both roles while original guest harvest and receipt still commit',async t=>{
 const flags={VERCEL_ENV:'preview',ISLAND_PASS:'synthetic-drain-pass-only',ISLAND_SAVE_PREVIEW_KEY:'a'.repeat(64),
  ISLAND_GUEST_PASS:'synthetic-guest-pass-only',ISLAND_COMMON_FARM_PILOT:'1',ISLAND_FIXED_FARM_PILOT:'1',ISLAND_FIXED_GARDEN_DRAIN:'1'}
 const previous=Object.fromEntries(Object.keys(flags).map(k=>[k,process.env[k]]))
 Object.assign(process.env,flags)
 t.after(()=>{for(const [k,v] of Object.entries(previous)){if(v===undefined)delete process.env[k];else process.env[k]=v}})
 t.mock.timers.enable({apis:['Date'],now:1800000000000})
 const home=settlement(null),state={version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}}
 const data={owner:{revision:1,state},visitor:{revision:1,state:structuredClone(state)},letters:[],farm:{revision:1,plots:beds(),receipts:[[0,0,0],[0,0,0]]}}
 let old={revision:1,state:pack(0,data,1)},requests=0
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  requests++
  const body=JSON.parse(options.body)
  if(url.endsWith('island_garden_v1')){
   assert.equal(body.player,0);assert.equal(body.command.op,'read')
   return Response.json({revision:1,now:Date.now(),changed:false,plots:beds(),receipts:[0,0,0]})
  }
  assert(url.endsWith('island_profile_v1'))
  if(body.expected_revision===null)return Response.json(old)
  assert.equal(body.expected_revision,old.revision)
  old={revision:old.revision+1,state:body.new_state};return Response.json({revision:old.revision})
 })
 const owner=issueProfile('0'),guest=issueVisitor('2')
 async function call(token,body){
  const res={setHeader(){},status(code){this.code=code;return this},end(data){this.data=data}}
  await garden({method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body},res)
  return {code:res.code,data:res.data?JSON.parse(res.data):undefined}
 }
 for(const token of [owner,guest]){
  assert.equal((await call(token,{op:'seed',plots:beds()})).code,409)
  for(const op of ['dig','plant'])assert.equal((await call(token,{op,index:0,crop:1,expected:beds()[0]})).code,409)
 }
 assert.equal(requests,0)
 assert.equal((await call(owner,{op:'read'})).code,200)
 const wet=await call(guest,{op:'water',index:0,crop:1,expected:beds()[0]})
 assert(wet.data.changed)
 t.mock.timers.tick(80000)
 const caught=await call(guest,{op:'harvest',index:0,crop:1,expected:wet.data.plots[0]})
 assert(caught.data.changed);assert.deepEqual(caught.data.receipts,[0,1,0])
 const replay=await call(guest,{op:'harvest',index:0,crop:1,expected:wet.data.plots[0]})
 assert.equal(replay.data.changed,false);assert.deepEqual(replay.data.receipts,[0,1,0])
 const saved=unpack(0,old)
 assert.equal(saved.farm.plots[0].crop,-1);assert.deepEqual(saved.farm.receipts,[[0,1,0],[0,0,0]])
 assert.deepEqual(saved.owner.state,state)
})
