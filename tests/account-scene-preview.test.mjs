import test from 'node:test'
import assert from 'node:assert/strict'
import {sceneRequested,sceneSettings,sceneRoute,sceneSeat,sceneLogin} from '../server/account-scene/preview.mjs'
import {accountPreviewOperation} from '../server/account-preview.js'
import {accountProfileHandler} from '../server/account-profile-http.js'
import {buildAccountRenderer} from '../tools/account-renderer-bundle.mjs'
import world from '../api/world.js'

test('scene is opt-in and never enables production, unverified preview or arbitrary seats',async()=>{
 const request={VERCEL_ENV:'preview',ISLAND_ACCOUNT_SCENE_PREVIEW:'1'}
 for(const env of [{},{VERCEL_ENV:'preview'},{...request,VERCEL_ENV:'production'}]){
  assert.equal(sceneRequested(env),false);assert.equal(sceneSettings(env),null)
 }
 assert.equal(sceneRequested(request),true)
 assert.equal(sceneSettings(request),null)
 const candidate={worldId:'dkrc',loginId:'fixture_0000000000_1'}
 assert.ok(sceneLogin(candidate))
 assert.ok(!sceneLogin({...candidate,worldId:'janghowon'}))
 assert.ok(!sceneLogin({...candidate,loginId:'ordinary'}))
 assert.equal(sceneSeat({worldId:'dkrc',role:1}),true)
 assert.equal(sceneSeat({worldId:'janghowon',role:2}),true)
 for(const [worldId,role] of [['dkrc',4],['janghowon',1],['healing',0],['dkrc','0']])assert.equal(sceneSeat({worldId,role}),false)
 const body={op:'account-scene-move',command:{op:'start'}}
 assert.deepEqual(accountPreviewOperation(body),body)
 const res={setHeader(){},status(code){this.code=code;return this},end(){}}
 await world({method:'POST',body,headers:{}},res)
 assert.equal(res.code,404)
})
test('closed or wrong-scope session cannot obtain code, grants, snapshots or movement',async()=>{
 let calls=0
 const denied=()=>{calls++;throw Error('Not reachable')}
 const call=async(verify,access,body)=>{
  const res={status(code){this.code=code;return this},end(){}}
  const handler=sceneRoute({verify,access,renderer:denied,runtime:{move:denied,peers:denied,grant:denied}})
  await handler({headers:{}},res,body)
  return res.code
 }
 const actor=()=>({role:1,worldId:'dkrc'})
 for(const op of ['account-renderer','account-realtime','account-peers','account-scene-move']){
  assert.equal(await call(()=>null,denied,{op}),401)
  assert.equal(await call(()=>({worldId:'healing',role:0}),denied,{op}),403)
  assert.equal(await call(actor,async()=>false,{op}),403)
 }
 for(const command of [{op:'read'},{op:'start',role:0},{op:'action'},{op:'move'}])
  assert.equal(await call(actor,async()=>true,{op:'account-scene-move',command}),400)
 assert.equal(calls,0)
})
test('staged scene can only load existing records after a synthetic access check',async()=>{
 const handler=accountProfileHandler({env:()=>({VERCEL_ENV:'preview',ISLAND_ACCOUNT_SCENE_PREVIEW:'1'}),config:()=>({}),verify:()=>({}),rpc:()=>()=>{throw Error('No writes')}})
 for(const op of ['save','load']){
  const res={status(code){this.code=code;return this},end(){}}
  await handler({method:'POST',headers:{'content-type':'application/json'},body:{op}},res)
  assert.equal(res.code,403)
 }
})
test('private bundle exposes the bounded scene separately from legacy adapter',async()=>{
 const code=await buildAccountRenderer()
 const source=code.toString()
 assert.match(source.slice(source.lastIndexOf('export{')),/^export\{[^}]* as openScene[,}]/)
})
