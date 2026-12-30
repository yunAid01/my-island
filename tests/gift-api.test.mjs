import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {syncBuiltinESMExports} from 'node:module'
import game from '../api/game.js'
import profile from '../api/profile.js'
import {guestPassword} from '../server/guest-ticket.js'
import {settlement} from '../src/world/land/settlement.ts'

const pass='password-for-tests-only'
const state={version:1,role:0,home:settlement(null),fish:{귤빛돔:{count:1,total:1,best:32}},gifts:[],tool:'rod',spot:{zone:'home',seed:0,x:-.86,z:1.6,yaw:0}}
function response(){
 return {headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},
  end(data){this.data=data;return this}}
}
async function login(role=0,body=pass){
 const res=response()
 await game({method:'POST',headers:{'x-island-role':String(role)},body},res)
 return res
}
async function request(token,body={op:'load'}){
 const res=response()
 await profile({method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body},res)
 assert.equal(res.headers['Cache-Control'],'private, no-store')
 return {status:res.code,data:res.data?JSON.parse(res.data):null}
}
function setup(t){
 Object.assign(process.env,{ISLAND_PASS:pass,ISLAND_SAVE_KEY:'a'.repeat(64),VERCEL_ENV:'production'})
 t.mock.method(fs,'readFile',async()=>Buffer.from('fixture game'));syncBuiltinESMExports()
 t.after(()=>{t.mock.restoreAll();syncBuiltinESMExports()})
 const rows=new Map()
 t.mock.method(globalThis,'fetch',async(_,options)=>{
  const {player,expected_revision,new_state}=JSON.parse(options.body),old=rows.get(player)
  if(expected_revision===null)return Response.json(old??{revision:0,state:null})
  if(expected_revision!==(old?.revision??0))return Response.json({conflict:true})
  rows.set(player,{revision:expected_revision+1,state:new_state})
  return Response.json({revision:expected_revision+1})
 })
 return rows
}
test('gift barrels are shared by all four seats and survive repeats, races and later saves',async t=>{
 const rows=setup(t),tokens=await Promise.all([0,1,2,3].map(async role=>(await login(role,role<2?pass:guestPassword())).headers[role<2?'X-Island-Profile':'X-Island-Village'])),read=(spots={})=>({op:'giftRead',seen:0,spots})
 assert.equal((await request('nope',read())).status,401)
 assert.equal((await request(tokens[0],{op:'giftRead',seen:0})).status,400)
 assert.equal((await request(tokens[0],read({fishtub:[8,17,0]}))).status,200)
 const put={op:'giftPut',seen:0,seq:1,barrel:'0-fishtub',good:'fish:귤빛돔',n:2}
 await request(tokens[1],put);const twice=await request(tokens[1],put)
 assert.equal(twice.data.waiting.length,1);assert.equal(twice.data.waiting[0].from,1)
 const take={op:'giftTake',seen:0,from:1,seq:1},both=await Promise.all([request(tokens[2],take),request(tokens[3],take)])
 assert.deepEqual(both.map(r=>r.data.mine.length).sort(),[0,1])
 assert.equal((await request(tokens[0],{op:'save',revision:0,state})).data.revision,1)
 assert.deepEqual((await request(tokens[0])).data.state,state)
 const winner=both[0].data.mine.length?2:3
 assert.equal((await request(tokens[winner],read())).data.mine.length,1)
 assert.equal((await request(tokens[winner],{...read(),seen:1})).data.mine.length,0)
 assert.ok(rows.size>0)
})
test('found presents are counted per seat on the old island and keep every save intact',async t=>{
 setup(t);const tokens=await Promise.all([0,1].map(async role=>(await login(role)).headers['X-Island-Profile']))
 assert.equal((await request(tokens[0],{op:'save',revision:0,state:{...state,home:{...state.home,presents:0}}})).data.revision,1)
 const paid=await Promise.all([0,1].map(()=>request(tokens[0],{op:'presentClaim',seen:0})))
 assert.deepEqual(paid.map(r=>r.data.paid),[1,1])
 assert.equal((await request(tokens[0],{op:'presentClaim',seen:1})).data.paid,1)
 assert.deepEqual((await request(tokens[1],{op:'presentRead'})).data,{paid:0,left:0})
 assert.equal((await request(tokens[0])).data.state.home.presents,0)
 assert.equal((await request(tokens[0],{op:'save',revision:1,state:{...state,home:{...state.home,presents:-1}}})).status,400)
})
