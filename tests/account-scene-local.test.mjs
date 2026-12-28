import assert from 'node:assert/strict'
import test from 'node:test'
import {sceneScope} from '../server/account-scene/preview.mjs'
import {accountSceneCapacity} from '../src/app/session/account-preview-session.ts'

test('the private browser uses the same four capacities for admission and renewals',()=>{
 for(const [id,n] of Object.entries({dkrc:5,janghowon:4,healing:4,boksul:2}))assert.equal(accountSceneCapacity(id),n)
 for(const bad of ['unknown','toString','__proto__','',null])assert.equal(accountSceneCapacity(bad),0)
})
test('additional seats can be rehearsed only in the synthetic non-hosted process',()=>{
 const env={VERCEL_ENV:'preview',ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT:'1'}
 for(const [worldId,role] of [['dkrc',4],['healing',3],['boksul',1],['janghowon',3]]){
  const a={worldId,role}
  assert.equal(sceneScope('synthetic',env,{})(a),true)
  for(const host of [{VERCEL:'1'},{VERCEL_ENV:'preview'},{VERCEL_ENV:'production'},{NODE_ENV:'production'}])
   assert.equal(sceneScope('synthetic',env,host)(a),false)
  assert.equal(sceneScope('verified-preview',env,{})(a),false)
  assert.equal(sceneScope(undefined,env,{})(a),false)
  assert.equal(sceneScope('synthetic',{},{})(a),false)
 }
 const seat=sceneScope('synthetic',env,{})
 for(const [worldId,role] of [['dkrc',5],['healing',4],['boksul',2],['unknown',0],['dkrc','2']])assert.equal(seat({worldId,role}),false)
})
