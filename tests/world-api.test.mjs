import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {syncBuiltinESMExports} from 'node:module'
import {randomUUID} from 'node:crypto'
import game from '../api/game.js'
import profile from '../api/profile.js'
import garden from '../api/garden.js'
import cards from '../api/cards.js'
import worldApi from '../api/world.js'
import {invitation} from '../server/world-membership.js'
import {settlement} from '../src/world/land/settlement.ts'
const gang='gang-park-park-min',hye='hyoseon-hyerin',key='c'.repeat(64)
const pass='test-only-legacy-keep-safe'
const state=(role,miles)=>({version:1,role:role%2,home:{...settlement(null),miles},fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}})
const response=()=>({headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(s){this.data=s&&typeof s==='string'?JSON.parse(s):null}})
function setup(t){
 process.env.ISLAND_PASS=pass
 process.env.ISLAND_SAVE_PREVIEW_KEY=key
 process.env.ISLAND_WORLD_PILOT='1'
 process.env.ISLAND_WORLD_JWT_SECRET='local-only-world-mock-key-do-not-use'
 process.env.VERCEL_ENV='test'
 t.mock.method(fs,'readFile',async()=>Buffer.from('fixture'))
 syncBuiltinESMExports()
 t.after(()=>{t.mock.restoreAll();syncBuiltinESMExports()})
 const rows=new Map(),leases=new Map()
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  const p=JSON.parse(opt.body),world=p.world_id??'legacy',lk=world+':'+p.player
  assert.equal(p.access_key,key)
  if(url.endsWith('/rpc/island_world_lease_v1')){
   const old=leases.get(lk),matching=old===p.session_id
   if(p.operation==='release'){if(matching)leases.set(lk,'released');return Response.json({ok:true})}
   const ok=matching||p.operation==='claim'&&!old
   if(ok)leases.set(lk,p.session_id)
   return Response.json({ok})
  }
  if(url.endsWith('/rpc/island_world_profile_v1')&&leases.get(lk)!==p.session_id)return new Response(null,{status:403})
  assert.ok(url.endsWith('/rpc/island_world_profile_v1')||url.endsWith('/rpc/island_profile_v1'))
  const id=world+':'+(p.slot??p.player)
  const old=rows.get(id)??{revision:0,state:null}
  if(p.expected_revision===null)return Response.json(old)
  if(p.expected_revision!==old.revision)return Response.json({conflict:true})
  rows.set(id,{revision:old.revision+1,state:p.new_state})
  return Response.json({revision:old.revision+1})
 })
 async function enter(world,seat,code=world==='legacy'?pass:invitation(key,'test',world,seat),choose=false){
  const r=response()
  await game({method:'POST',body:code,headers:{'x-island-role':choose?'choose':String(seat),...(world==='legacy'?{}:{'x-island-world':world})}},r)
  return r
 }
 async function call(token,body,handler=profile){
  const r=response()
  await handler({method:'POST',body,headers:{authorization:'Bearer '+token,'content-type':'application/json'}},r)
  return r
 }
 const token=r=>r.headers['X-Island-Profile']??r.headers['X-Island-Village']
 return {enter,call,token,rows,leases}
}
test('nine synthetic seats, independent world access, saves, garden, mail and cards',async t=>{
 const {enter,call,token,rows}=setup(t)
 const players=[...Array.from({length:2},(_,i)=>['legacy',i]),...Array.from({length:4},(_,i)=>[gang,i]),...Array.from({length:3},(_,i)=>[hye,i])]
 const admitted=await Promise.all(players.map(([w,i])=>enter(w,i)))
 assert.deepEqual(admitted.map(x=>x.code),Array(9).fill(200))
 const [l0,l1,a0,a1,a2,a3,b0,b1,b2]=admitted.map(token)
 assert.equal(new Set(admitted.slice(2,6).map(x=>x.headers['X-Island-Room'])).size,1)
 assert.notEqual(admitted[2].headers['X-Island-Room'],admitted[6].headers['X-Island-Room'])
 assert.equal(admitted[2].headers['X-Island-Private'],undefined)
 assert.equal((await enter(gang,0)).code,409)
 assert.equal((await enter(gang,4,'bad')).code,401)
 assert.equal((await enter(hye,3,invitation(key,'test',gang,3))).code,401)
 assert.equal((await enter(hye,0,invitation(key,'test',gang,0))).code,401)
 assert.deepEqual((await enter(hye,1,invitation(key,'test',hye,1),true)).data,{group:'world',seat:1})
 for(const [i,tok] of [l0,l1,a0,a1,a2,a3,b0,b1,b2].entries()){
  const role=players[i][1],r=await call(tok,{op:'save',revision:0,state:state(role,100+i)})
  assert.equal(r.code,200)
 }
 for(const [i,tok] of [l0,l1,a0,a1,a2,a3,b0,b1,b2].entries()){
  const r=await call(tok,{op:'load'})
  assert.equal(r.code,200)
  assert.equal(r.data.state.home.miles,100+i)
 }
 assert.equal(rows.size,6)
 for(const tok of [a0,a1,a2,a3,b0,b1,b2])assert.equal((await call(tok,{op:'post'})).code,403)
 const beds=Array.from({length:4},()=>({dug:false,crop:-1,watered:-1}))
 assert.equal((await call(a0,{op:'seed',plots:beds},garden)).code,200)
 assert.equal((await call(b0,{op:'read'},garden)).data.revision,0)
 assert.ok((await call(a3,{op:'read'},garden)).data.revision>0)
 const letter={op:'villageSend',to:1,id:randomUUID(),text:'world A only'}
 assert.equal((await call(a0,letter)).code,200)
 assert.equal((await call(a1,{op:'villageRead'})).data.letters.length,1)
 assert.equal((await call(b1,{op:'villageRead'})).data.letters.length,0)
 assert.equal((await call(l1,{op:'villageRead'})).data.letters.length,0)
 assert.equal((await call(b0,{...letter,to:3})).code,400)
 const room=await call(a0,{op:'create',mode:'one'},cards)
 assert.equal(room.code,200)
 assert.equal((await call(a1,{op:'read'},cards)).data.offers.length,1)
 assert.equal((await call(b1,{op:'read'},cards)).data.offers.length,0)
 assert.equal((await call(l1,{op:'read'},cards)).data.offers.length,0)
 assert.equal((await call(a0,{op:'renew'},worldApi)).code,200)
 assert.equal((await call(a0,{op:'release'},worldApi)).code,200)
 assert.equal((await call(a0,{op:'load'})).code,503)
 assert.equal((await call(a0,{op:'renew'},worldApi)).code,409)
})
test('production cannot enter or accept pilot token even with pilot env flag',async t=>{
 const {enter,call,token}=setup(t)
 const r=await enter(gang,0)
 assert.equal(r.code,200)
 const old=process.env.VERCEL_ENV
 process.env.VERCEL_ENV='production'
 process.env.ISLAND_SAVE_KEY='d'.repeat(64)
 try{
  assert.equal((await enter(gang,0)).code,503)
  assert.equal((await call(token(r),{op:'load'})).code,401)
 }finally{process.env.VERCEL_ENV=old;delete process.env.ISLAND_SAVE_KEY}
})
test('non-couple legacy experimental post is hidden and survives unrelated profile save',async t=>{
 const {enter,call,token,rows}=setup(t)
 const a0=token(await enter(gang,0))
 const oldPost={letters:[{id:'0-'+randomUUID(),text:'old hidden synthetic post',time:100}]}
 rows.set(gang+':0',{revision:1,state:{...state(0,102),post:oldPost}})
 assert.equal((await call(a0,{op:'post'})).code,403)
 assert.equal((await call(a0,{op:'load'})).data.state.post,undefined)
 assert.equal((await call(a0,{op:'save',revision:1,state:{...state(0,102),post:oldPost}})).code,400)
 assert.equal((await call(a0,{op:'save',revision:1,state:state(0,102)})).code,200)
 assert.equal((await call(a0,{op:'load'})).data.state.post,undefined)
 assert.deepEqual(rows.get(gang+':0').state.post,oldPost)
})
