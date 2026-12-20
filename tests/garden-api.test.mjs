import test from 'node:test'
import assert from 'node:assert/strict'
import garden from '../api/garden.js'
import {issueProfile} from '../server/profile-token.js'

const empty={dug:false,crop:-1,watered:-1}
const plots=[empty,{...empty,dug:true},{dug:true,crop:0,watered:-1},{dug:true,crop:2,watered:1100000000000}]
const initial={receipts:[0,0,0],revision:0,plots:null,changed:false,now:1800000000000}
const ready={...initial,receipts:[2,0,6],revision:1,plots,changed:true}
const seed={op:'seed',plots}
const harvest={op:'harvest',index:3,crop:2,expected:plots[3]}
function setup(t){
 process.env.VERCEL_ENV='preview'
 process.env.ISLAND_PASS='fixture-for-garden-tests'
 process.env.ISLAND_SAVE_PREVIEW_KEY='b'.repeat(64)
 delete process.env.ISLAND_SAVE_KEY
 t.mock.method(globalThis,'fetch',async()=>Response.json(initial))
 return issueProfile('1')
}
async function send(token,body,method='POST'){
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(data){this.data=data}}
 await garden({method,headers:{authorization:'Bearer '+token,'content-type':'application/json'},body},res)
 assert.equal(res.headers['Cache-Control'],'private, no-store')
 return [res.code,res.data?JSON.parse(res.data):null]
}
test('garden forwards only authenticated commands and returns the atomic result for both roles',async t=>{
 const token=setup(t)
 assert.deepEqual(await send(token,{op:'read'}),[200,initial])
 fetch.mock.mockImplementation(async()=>Response.json(ready))
 assert.deepEqual(await send(token,seed),[200,ready])
 for(const [index,op] of ['dig','plant','water','harvest'].entries()){
  const command={op,index,crop:2,expected:plots[index]}
  assert.deepEqual(await send(token,command),[200,ready])
  const [url,options]=fetch.mock.calls.at(-1).arguments
  assert.equal(url,'https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/island_garden_v1')
  assert.equal(options.redirect,'error')
  assert.deepEqual(JSON.parse(options.body),{player:1,access_key:process.env.ISLAND_SAVE_PREVIEW_KEY,command})
 }
 const stale={...ready,changed:false}
 fetch.mock.mockImplementation(async()=>Response.json(stale))
 assert.deepEqual(await send(issueProfile('0'),harvest),[200,stale])
 assert.equal(JSON.parse(fetch.mock.calls.at(-1).arguments[1].body).player,0)
})
test('garden prevents invalid commands and unauthorized writes before contacting the database',async t=>{
 const token=setup(t)
 assert.deepEqual(await send(token,seed,'GET'),[405,null])
 assert.deepEqual(await send('bad',seed),[401,null])
 assert.deepEqual(await send(token,'x'.repeat(8192)),[413,null])
 for(const bad of [null,{op:'read',player:1},{op:'clear'},{...seed,plots:plots.slice(1)},
  {...seed,plots:[empty,empty,empty,null]},{...harvest,index:4},{...harvest,index:-1},
  {...harvest,crop:3},{...harvest,expected:{...empty,watered:-2}},{...harvest,expected:{...empty,secret:'x'}}]){
  assert.deepEqual(await send(token,bad),[400,null])
 }
 assert.equal(fetch.mock.calls.length,0)
})
test('malformed garden results never grant a harvest or become an empty field',async t=>{
 const token=setup(t)
 for(const bad of [{...ready,revision:0},{...ready,plots:null},{...ready,plots:[empty]},{...ready,now:0},
  {...ready,receipts:[1,2]},{...ready,receipts:[0,0,-1]},{...ready,receipts:null},
  {...ready,receipts:[[0,0,0],[1,2,3]]},{...ready,changed:1},{...ready,changed:'false'},{...ready,revision:1.1},null]){
  fetch.mock.mockImplementationOnce(async()=>Response.json(bad))
  assert.deepEqual(await send(token,harvest),[503,null])
 }
 fetch.mock.mockImplementationOnce(async()=>{throw Error('broken connection')})
 assert.deepEqual(await send(token,harvest),[503,null])
})
