import test from 'node:test'
import assert from 'node:assert/strict'
import {openProfile} from '../../../src/render/online/profile.ts'
import handler from '../../../api/common-farm.js'

async function rig(){
 let row={revision:0,state:null},cache=new Map()
 const p=await openProfile(0,async body=>{
  if(body.op==='load')return structuredClone(row)
  if(body.revision!==row.revision)return {conflict:true}
  row={revision:row.revision+1,state:structuredClone(body.state)}
  return {revision:row.revision}
 },{getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)},()=>{})
 p.change();await p.flush()
 const award=revision=>{
  assert.equal(revision,row.revision)
  row.state.home.miles+=20;row.revision++
  return {changed:true,home:structuredClone(row.state.home),profileRevision:row.revision}
 }
 return {p,award,row:()=>structuredClone(row)}
}
test('common field reply adopts exact profile revision in-place and subsequent save retains resource credit',async()=>{
 const {p,award,row}=await rig(),home=p.state.home,initial=home.miles
 await p.externalFarm(async revision=>award(revision))
 assert.equal(p.state.home,home);assert.equal(home.miles,initial+20)
 assert.equal(p.revision(),row().revision)
 p.state.gifts.push(1);p.change();await p.flush()
 assert.equal(row().state.home.miles,initial+20)
})
test('lost reply or edit during common transaction fails closed; no stale upload',async()=>{
 const {p,award,row}=await rig()
 await assert.rejects(p.externalFarm(async revision=>{award(revision);throw Error('reply lost')}))
 await p.check();assert(p.locked())
 assert.equal(row().state.home.miles,150)
 const second=await rig()
 await assert.rejects(second.p.externalFarm(async revision=>{
  const reply=second.award(revision);second.p.state.gifts.push(2);second.p.change();return reply
 }))
 assert(second.p.locked());await second.p.flush()
 assert.equal(second.row().state.home.miles,150);assert.deepEqual(second.row().state.gifts,[])
})
test('production disables common farm before any network or authentication',async t=>{
 const old=process.env.VERCEL_ENV,flag=process.env.ISLAND_COMMON_FARM_PILOT
 t.after(()=>{if(old===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=old
  if(flag===undefined)delete process.env.ISLAND_COMMON_FARM_PILOT;else process.env.ISLAND_COMMON_FARM_PILOT=flag})
 process.env.VERCEL_ENV='production';process.env.ISLAND_COMMON_FARM_PILOT='1'
 t.mock.method(globalThis,'fetch',()=>{throw Error('Network must not run')})
 const res={setHeader(){},status(n){this.code=n;return this},end(){}}
 await handler({method:'POST'},res);assert.equal(res.code,404)
})
