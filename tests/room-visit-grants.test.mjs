import test from 'node:test'
import assert from 'node:assert/strict'
import profile from '../api/profile.js'
import {issueProfile} from '../server/profile-token.js'
import {issueVisitor} from '../server/guest-ticket.js'
import {openProfile} from '../src/render/online/profile.ts'
import {stageOwnerRoom} from '../src/render/room/room-sync-pilot.ts'
import {roomDefaults} from '../src/world/homes/room-decor.ts'
import {firstSpace} from '../src/world/furniture/furniture.ts'
import {housePlan} from '../src/world/homes/house-plan.ts'
test('preview endpoint binds read consent to request identity; two visitors refresh only committed narrow revisions',async t=>{
 const old={...process.env}
 Object.assign(process.env,{VERCEL_ENV:'preview',ISLAND_ROOM_SYNC_PILOT:'1',ISLAND_PASS:'test-password-only',ISLAND_GUEST_PASS:'guest-test-password-only',ISLAND_SAVE_KEY:'a'.repeat(64),ISLAND_SAVE_PREVIEW_KEY:'b'.repeat(64)})
 t.after(()=>{for(const key of Object.keys(process.env))if(!(key in old))delete process.env[key];Object.assign(process.env,old)})
 t.mock.timers.enable({apis:['Date'],now:1800000000000})
 const rows=new Map();let reads=0
 t.mock.method(globalThis,'fetch',async(_url,opts)=>{
  const {access_key,player,expected_revision,new_state}=JSON.parse(opts.body)
  assert.equal(access_key,'b'.repeat(64));const row=rows.get(player)??{revision:0,state:null}
  if(expected_revision===null){reads++;return Response.json(row)}
  if(expected_revision!==row.revision)return Response.json({conflict:true})
  rows.set(player,{revision:row.revision+1,state:new_state});return Response.json({revision:row.revision+1})
 })
 const tokens=[issueProfile('0'),issueProfile('1'),issueVisitor('2'),issueVisitor('3')]
 async function send(token,body){
  const res={setHeader(){},status(n){this.code=n;return this},end(raw){this.data=raw?JSON.parse(raw):null;return this}}
  await profile({method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body},res)
  return {code:res.code,data:res.data}
 }
 const call=(seat,body)=>send(tokens[seat],body)
 async function visit(viewer,owner){
  const {data:{challenge}}=await call(viewer,{op:'room-challenge',owner})
  const {data:{grant}}=await call(owner,{op:'room-approve',challenge,viewer})
  return {challenge,grant}
 }
 const store={getItem:()=>null,setItem(){}}
 const owner=await openProfile(0,async body=>(await call(0,body)).data,store,()=>{})
 const {home}=owner.state;home.furniture=[3];home.furnitureRooms={}
 const piece=firstSpace(housePlan(0),[],3),finish={...roomDefaults(0),desk:2,wall:3}
 assert.ok(stageOwnerRoom(home,0,0,0,{...finish,pieces:[piece]}));owner.change()
 const a=await visit(1,0),b=await visit(2,0)
 const read=(viewer,grant,after=0)=>call(viewer,{op:'room-read',owner:0,grant,after})
 assert.equal((await read(1,a.grant)).data.snapshot,null)
 await owner.flush()
 const first=(await read(1,a.grant)).data.snapshot
 assert.deepEqual(first,(await read(2,b.grant)).data.snapshot)
 assert.deepEqual(first.rooms[0],{room:0,finish,pieces:[piece]})
 assert.deepEqual(Object.keys(first).sort(),['level','owner','revision','rooms','world'])
 assert.equal((await read(1,a.grant,first.revision)).data.snapshot,null)
 const count=reads
 for(const attempt of [read(2,a.grant),read(3,a.grant),read(1,a.grant+'x'),call(3,{op:'room-approve',challenge:a.challenge,viewer:1}),call(0,{op:'room-approve',challenge:a.challenge,viewer:2})])assert.equal((await attempt).code,403)
 t.mock.timers.tick(1)
 assert.equal((await send(issueProfile('1'),{op:'room-read',owner:0,grant:a.grant,after:0})).code,403,'new session must receive fresh consent')
 assert.equal(reads,count)
 const moved={...piece,x:piece.x+.5,turn:1}
 assert.ok(stageOwnerRoom(home,0,0,0,{...finish,wall:4,pieces:[moved]}));owner.change()
 assert.deepEqual((await read(1,a.grant)).data.snapshot,first)
 await owner.flush()
 const next=(await read(1,a.grant,first.revision)).data.snapshot
 assert.deepEqual(next,(await read(2,b.grant,first.revision)).data.snapshot)
 assert.deepEqual(next.rooms[0].pieces,[moved]);assert.equal(next.rooms[0].finish.wall,4)
 const reloaded=await openProfile(0,async body=>(await call(0,body)).data,store,()=>{})
 assert.equal(reloaded.state.home.roomFinishes[0].wall,4)
 const after=reads;t.mock.timers.tick(300001)
 assert.equal((await read(1,a.grant)).code,403);assert.equal(reads,after)
 delete process.env.ISLAND_ROOM_SYNC_PILOT
 assert.equal((await call(0,{op:'room-sync-status'})).code,404)
 assert.equal(reads,after)
 process.env.ISLAND_ROOM_SYNC_PILOT='1'
 process.env.VERCEL_ENV='production'
 assert.equal((await send(issueProfile('0'),{op:'room-sync-status'})).code,404)
 assert.equal(reads,after,'production never reads room storage even with the flag')
})
