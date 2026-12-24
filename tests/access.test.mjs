import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {syncBuiltinESMExports} from 'node:module'
import game from '../api/game.js'

test('missing configuration, GET, invalid roles and invalid passwords fail closed without touching the private bundle',async t=>{
 const keys=["ISLAND_PASS","ISLAND_GUEST_PASS","ISLAND_SAVE_KEY","ISLAND_SAVE_PREVIEW_KEY","VERCEL_ENV"]
 const env=Object.fromEntries(keys.filter(k=>Object.hasOwn(process.env,k)).map(k=>[k,process.env[k]]))
 t.after(()=>{for(const key of keys){
  if(Object.hasOwn(env,key))process.env[key]=env[key];else delete process.env[key]
 };t.mock.restoreAll();syncBuiltinESMExports()})
 process.env.VERCEL_ENV='test'
 delete process.env.ISLAND_PASS
 delete process.env.ISLAND_SAVE_KEY
 delete process.env.ISLAND_SAVE_PREVIEW_KEY
 process.env.ISLAND_GUEST_PASS='guest-test-fixture-only'
 t.mock.method(fs,'readFile',async()=>Buffer.from('private-protected-test-fixture'))
 syncBuiltinESMExports()
 async function denied(req,status){
  const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(data){this.data=data}}
  await game(req,res)
  assert.equal(res.code,status)
  assert.equal(res.data,undefined)
  assert.equal(res.headers['Cache-Control'],'private, no-store')
  assert.equal(res.headers['X-Content-Type-Options'],'nosniff')
  assert.ok(!Object.keys(res.headers).some(h=>h.startsWith('X-Island-')))
  assert.equal(fs.readFile.mock.calls.length,0)
 }
 await denied({method:'POST'},503)
 const pass=process.env.ISLAND_PASS='unit-test-fixture-only'
 const guest=process.env.ISLAND_GUEST_PASS
 for(const role of ['choose','0','1','2','3','-1']){
  await denied({method:'GET',headers:{'x-island-role':role},body:pass},405)
  await denied({method:'POST',headers:{'x-island-role':role},body:'wrong'},401)
 }
 for(const role of ['2','3','4','other'])await denied({method:'POST',headers:{'x-island-role':role},body:pass},401)
 for(const role of [undefined,'-1','0','1'])await denied({method:'POST',headers:{'x-island-role':role},body:guest},401)
 await denied({method:'POST',headers:{'x-island-role':'choose','content-type':'application/json'},body:'not-json'},400)
})