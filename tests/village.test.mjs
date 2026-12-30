import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {syncBuiltinESMExports} from 'node:module'
import {randomUUID} from 'node:crypto'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import {guestPassword} from '../server/guest-ticket.js'
import {settlement} from '../src/world/land/settlement.ts'

const pass='test-only-village-entry'
const state=i=>({version:1,role:i%2,home:settlement(null),fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}})
function response(){
 return {headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},
  end(s){this.data=s&&typeof s==='string'?JSON.parse(s):null}}
}
async function setup(t){
 process.env.ISLAND_PASS=pass
 process.env.ISLAND_SAVE_PREVIEW_KEY='3'.repeat(64)
 process.env.VERCEL_ENV='test'
 delete process.env.ISLAND_GUEST_PASS
 t.mock.method(fs,'readFile',async()=>Buffer.from('fixture'))
 syncBuiltinESMExports()
 t.after(()=>{t.mock.restoreAll();syncBuiltinESMExports()})
 const rows=new Map()
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  assert.ok(url.endsWith('/rpc/island_profile_v1'))
  const {player,expected_revision,new_state}=JSON.parse(opt.body)
  assert.ok(player===0||player===1)
  const row=rows.get(player)??{revision:0,state:null}
  if(expected_revision===null)return Response.json(row)
  if(expected_revision!==row.revision)return Response.json({conflict:true})
  assert.equal(new_state.role,player)
  assert.equal(new_state.version,1)
  assert.ok(Buffer.byteLength(JSON.stringify(new_state))<65536)
  const revision=row.revision+1
  rows.set(player,{revision,state:new_state})
  return Response.json({revision})
 })
 const tokens=[]
 for(let i=0;i<4;i++){
  const res=response()
  await game({method:'POST',body:i<2?pass:guestPassword(),headers:{'x-island-role':String(i)}},res)
  assert.equal(res.code,200)
  tokens.push(res.headers[i<2?'X-Island-Profile':'X-Island-Village'])
  assert.ok(tokens[i])
  if(i>1)assert.ok(!res.headers['X-Island-Private']&&!res.headers['X-Island-Profile'])
 }
 async function call(i,body,handler=profile){
  const res=response()
  await handler({method:'POST',body,headers:{authorization:'Bearer '+tokens[i],'content-type':'application/json'}},res)
  return {code:res.code,data:res.data}
 }
 return {rows,call}
}
const save=(i,revision,v=state(i))=>({op:'save',state:v,revision})
test('separate guest saves survive writes to the same physical row, retaining private owner mail',async t=>{
 const {call,rows}=await setup(t)
 const post={letters:[{id:'0-'+randomUUID(),text:'private',time:100}]}
 const owner={...state(0),post}
 assert.equal((await call(0,save(0,0,owner))).code,200)
 assert.deepEqual(rows.get(0).state,owner)
 assert.equal((await call(2,{op:'post'})).code,403)
 assert.equal((await call(2,{op:'invite'},game)).code,401)
 assert.equal((await call(2,save(2,0,owner))).code,400)
 assert.equal((await call(2,save(3,0))).code,400)
 assert.deepEqual((await call(2,{op:'load'})).data,{revision:0,state:null})
 const both=await Promise.all([call(0,save(0,1,owner)),call(2,save(2,0))])
 assert.deepEqual(both.map(r=>r.data),[{revision:2},{revision:1}])
 assert.equal((await call(2,save(2,0))).code,409)
 assert.deepEqual((await call(1,{op:'post'})).data,{post})
 assert.deepEqual((await call(0,{op:'load'})).data,{revision:2,state:owner})
 assert.deepEqual((await call(2,{op:'load',role:0})).data,{revision:1,state:state(2)})
 assert.equal((await call(3,{op:'post'})).code,403)
 assert.equal((await call(3,save(3,0))).code,200)
 assert.deepEqual((await call(1,{op:'load'})).data,{revision:0,state:null})
 rows.get(0).state.archiveV1='broken'
 assert.equal((await call(2,save(2,1))).code,503)
 assert.equal(rows.get(0).state.archiveV1,'broken')
})
test('ordinary mail reaches exactly author and addressee, with idempotent retries and no authority to forge or erase another outbox',async t=>{
 const {call}=await setup(t)
 for(let i=0;i<4;i++){
  const to=(i+1)%4
  const send={op:'villageSend',to,id:randomUUID(),text:'안녕 '+i}
  for(const bad of [{role:1},{id:'xx'},{to:4},{to:i},{to:-1},{text:' '},{text:'x'.repeat(161)}]){
   assert.equal((await call(i,{...send,...bad})).code,400)
  }
  for(const r of await Promise.all([call(i,send),call(i,send)]))assert.equal(r.code,200)
  for(let j=0;j<4;j++){
   const {data}=await call(j,{op:'villageRead'})
   assert.deepEqual(Object.keys(data),['letters'])
   assert.equal(data.letters.length,j===i||j===to?1:0)
   if(data.letters.length)assert.equal(data.letters[0].role,i)
  }
  const remove={op:'villageRemove',id:i+'-'+send.id}
  assert.notEqual((await call(to,remove)).code,200)
  assert.equal((await call(i,remove)).code,200)
 }
})
test('guest farm is shared with the other guest only and concurrent harvest pays once',async t=>{
 t.mock.timers.enable({apis:['Date'],now:1800000000000})
 const {call}=await setup(t)
 const farm=async(i,cmd)=>(await call(i,cmd,garden)).data
 const plots=state(2).home.plots.slice(0,4)
 plots[0]={dug:true,crop:0,watered:-1}
 assert.ok((await farm(2,{op:'seed',plots})).changed)
 const doJob=(i,op,expected)=>farm(i,{op,index:0,crop:0,expected})
 const row=await doJob(3,'water',plots[0])
 assert.equal(row.revision,2)
 t.mock.timers.tick(46000)
 const results=await Promise.all([2,3].map(i=>doJob(i,'harvest',row.plots[0])))
 assert.equal(results.filter(r=>r.changed).length,1)
 assert.equal(results.reduce((n,r)=>n+r.receipts[0],0),1)
 assert.equal((await farm(2,{op:'read'})).revision,3)
 assert.equal((await call(0,{op:'load'})).data.revision,0)
 assert.equal((await call(2,{op:'load'})).data.revision,0)
})

import cardApi from '../api/cards.js'
test('four authenticated roles can share private card tables without changing save revisions',async t=>{
 const {call,rows}=await setup(t)
 const card=(i,b)=>call(i,b,cardApi)
 const profileData=state(0)
 assert.equal((await call(0,save(0,0,profileData))).code,200)
 const room=(await card(0,{op:'create',mode:'one'})).data.room,id=room.id
 assert.equal((await card(2,{op:'read'})).data.offers[0].id,id)
 assert.ok((await card(2,{op:'join',id})).data.changed)
 const a=(await card(0,{op:'read'})).data.room
 assert.equal((await card(2,{op:'start',id,rev:a.rev})).data.changed,false)
 assert.ok((await card(0,{op:'start',id,rev:a.rev})).data.changed)
 const p=(await card(0,{op:'read'})).data.room,q=(await card(2,{op:'read'})).data.room
 assert.equal(p.game.hand.length,7);assert.equal(q.game.hand.length,7)
 assert.equal(p.game.hands,undefined);assert.equal(q.game.stock,undefined)
 assert.equal((await card(1,{op:'read'})).data.room,null)
 const c={op:'move',id,rev:p.rev,command:'draw',selection:[],suit:'S'}
 assert.equal((await card(2,c)).data.changed,false)
 const [first,second,saveResult]=await Promise.all([card(0,c),card(0,c),call(0,save(0,1,profileData))])
 assert.equal([first,second].filter(x=>x.data.changed).length,1);assert.equal(saveResult.code,200)
 const next=(await card(2,{op:'read'})).data.room
 assert.equal(next.game.turn,1);assert.equal(next.game.handCounts[0],8)
 assert.deepEqual((await call(0,{op:'load'})).data,{state:profileData,revision:2})
 const guestProfile=state(2);assert.equal((await call(2,save(2,0,guestProfile))).code,200)
 assert.equal((await card(2,{op:'read'})).data.room.rev,next.rev)
 assert.equal((await card(2,{op:'leave',id})).data.changed,true)
 assert.deepEqual((await call(2,{op:'load'})).data,{revision:1,state:guestProfile})
 assert.equal((await card(0,{op:'read'})).data.room,null)
 assert.ok(rows.get(0).state.archiveV1)
 const res=response();await cardApi({method:'POST',body:{op:'read'},headers:{'content-type':'application/json'}},res);assert.equal(res.code,401)
})
