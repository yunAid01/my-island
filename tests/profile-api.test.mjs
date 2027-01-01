import {checkContentProfile} from './content-profile-roundtrip.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {fish} from '../src/world/fishing/catalog/fishing.ts'
import {validProfile} from '../server/profile-state.js'
import {setup,state,login,getToken,pass,secret,request} from './profile-api-fixture.mjs'
test('only admitted online players get expiring tokens bound to environment and role',async t=>{
 setup(t)
 t.mock.timers.enable({apis:['Date'],now:1800000000000})
 assert.equal((await login(0,'wrong')).headers['X-Island-Profile'],undefined)
 assert.equal(await getToken(-1),undefined)
 const token=await getToken(0)
 assert.ok(token&&!token.includes(secret)&&!token.includes(pass))
 assert.deepEqual(await request(token),{status:200,data:{revision:0,state:null}})
 for(const bad of [undefined,token+'x',token.slice(0,-1),'nope'])assert.equal((await request(bad)).status,401)
 process.env.VERCEL_ENV='preview'
 assert.equal((await request(token)).status,401)
 process.env.VERCEL_ENV='production'
 t.mock.timers.tick(2*86400000)
 assert.equal((await request(token)).status,401)
 delete process.env.ISLAND_SAVE_KEY
 assert.equal(await getToken(0),undefined)
 assert.equal((await request(token)).status,503)
})
test('one winner per expected revision across devices, separate slots, stable after changing entry pass',async t=>{
 setup(t)
 const token=await getToken(0),other=await getToken(0)
 const save=(token,revision,x)=>request(token,{op:'save',revision,state:{...state,spot:{...state.spot,x}}})
 for(const n of [0,1]){
  const results=await Promise.all([save(token,n,1),save(other,n,2)])
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
  assert.deepEqual(results.find(r=>r.status===200).data,{revision:n+1})
 }
 assert.deepEqual((await request(await getToken(1))).data,{revision:0,state:null})
 process.env.VERCEL_ENV='preview'
 assert.deepEqual((await request(await getToken(0))).data,{revision:0,state:null})
 process.env.VERCEL_ENV='production'
 process.env.ISLAND_PASS=pass+'-changed'
 assert.equal((await request(token)).status,401)
 const rotated=(await login(0,process.env.ISLAND_PASS)).headers['X-Island-Profile']
 const loaded=await request(rotated)
 assert.equal(loaded.data.revision,2)
 assert.deepEqual(loaded.data.state.fish,state.fish)
})
test('reject forged roles, invalid progress, oversized payloads and unrelated fields before any query',async t=>{
 setup(t)
 const token=await getToken(0),queries=fetch.mock.calls.length
 for(const change of [{role:1},{chat:'private'},{looks:[99,0,0,0,0]},{gifts:[5]},{tool:'x'},{home:{...state.home,password:'x'}},
   {fish:{귤빛돔:{total:2,count:3,best:2}}},{spot:{...state.spot,x:Infinity}}]){
  assert.equal((await request(token,{op:'save',revision:0,state:{...state,...change}})).status,400)
 }
 assert.equal((await request(token,{op:'save',revision:-1,state})).status,400)
 assert.equal((await request(token,{op:'load',large:'z'.repeat(100000)})).status,413)
 assert.equal(fetch.mock.calls.length,queries)
})
test('the pickaxe from the starting bag is accepted as the tool in hand',async t=>{
 setup(t);const token=await getToken(0)
 assert.notEqual((await request(token,{op:'save',revision:0,state:{...state,tool:'pick'}})).status,400)
 assert.notEqual((await request(token,{op:'save',revision:0,state:{...state,tool:'bugnet'}})).status,400)
})
test('the full fish catalogue and fresh home are accepted',()=>{
 const journal=Object.fromEntries(fish.map(f=>[f.name,{count:0,total:1,best:14,donated:true}]))
 assert.equal(validProfile({...state,fish:journal},0),true)
 assert.equal(validProfile({...state,looks:[2,1,2,2,3]},0),true)
})
test('harvest cursors are optional for older profiles and limited to three nonnegative integers',()=>{
 assert.equal(validProfile({...state,receipts:[3,0,2]},0),true)
 assert.equal(validProfile({...state,looks:[2,1,2,2,3],receipts:[0,0,0]},0),true)
 for(const receipts of [null,{},[1,2],[0,1,2,3],[-1,0,0],[.1,0,0],[0,'2',0],[0,Number.MAX_SAFE_INTEGER+1,0]]){
  assert.equal(validProfile({...state,receipts},0),false)
 }
})
test('failed or malformed reads never become empty profiles, errors do not expose secrets',async t=>{
 setup(t)
 const token=await getToken(0)
 for(const next of [async()=>{throw Error(secret)},async()=>Response.json([{revision:1,state:{}}]),
   async()=>Response.json({message:secret},{status:500})]){
  fetch.mock.mockImplementationOnce(next)
  assert.deepEqual(await request(token),{status:503,data:null})
 }
})

test('optional starlight keepsakes preserve the old profile wire format and reject malformed claims',()=>{
 assert.equal(validProfile(state,0),true)
 assert.equal(validProfile({...state,home:{...state.home,starlight:{lastWish:20800,pending:false,shards:3}}},0),true)
 for(const starlight of [{lastWish:-1,pending:true,shards:0},{lastWish:20800,pending:'yes',shards:0},{lastWish:20800,pending:false,shards:1.5}]){
  assert.equal(validProfile({...state,home:{...state.home,starlight}},0),false)
 }
})
test('optional cumulative attendance validates earned gifts and leaves legacy saves valid',()=>{
 assert.equal(validProfile(state,0),true)
 assert.equal(validProfile({...state,home:{...state.home,attendance:{last:20800,count:7,claims:1}}},0),true)
 assert.equal(validProfile({...state,home:{...state.home,attendance:{last:20800,count:1,claims:7}}},0),false)
})
test('legacy layout admission rejects occupied terrain without changing any save and protects subsequent writes',async t=>{
 const rows=setup(t),good=await login(0)
 assert.equal(good.headers['X-Island-Legacy-Layout'],'legacy-4')
 const token=good.headers['X-Island-Profile'],occupied={...state,home:{...state.home,decor:[['fishtub',40,-128,0]]}}
 assert.ok(validProfile(occupied,0));assert.equal((await request(token,{op:'save',revision:0,state:occupied})).status,409)
 assert.equal(rows.size,0)
 rows.set(secret+'0',{revision:1,state:occupied})
 const before=structuredClone(rows);assert.equal((await login(1)).code,503)
 assert.deepEqual(rows,before)
})
test('profile endpoint round trips older saves, all catch IDs, remote plots and clothing without crossing owners',async t=>{
 setup(t)
 await checkContentProfile({getToken,request,state})
})
