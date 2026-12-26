import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {browserFixture} from '../../tools/browser-check/fixture.mjs'
test('browser fixture isolates CAS and restores process resources',async()=>{
 const previousFetch=globalThis.fetch,previousPass=process.env.ISLAND_PASS,previousKey=process.env.ISLAND_SAVE_PREVIEW_KEY
 const fixture=browserFixture(0)
 try{
  if(!fixture.server.listening)await once(fixture.server,'listening')
  assert.equal(fixture.server.address().address,'127.0.0.1')
  const send=body=>fetch('https://synthetic.invalid/rest/v1/rpc/island_profile_v1',{method:'POST',body:JSON.stringify(body)}).then(r=>r.json())
  assert.deepEqual(await send({player:0,expected_revision:null}),{revision:0,state:null})
  assert.deepEqual(await send({player:0,expected_revision:0,new_state:{synthetic:true}}),{revision:1})
  assert.deepEqual(await send({player:0,expected_revision:0,new_state:{synthetic:false}}),{conflict:true})
  assert.deepEqual(fixture.saves.get(0),{revision:1,state:{synthetic:true}})
  assert.equal(fixture.field.plots.length,4)
  assert.equal((await previousFetch('http://127.0.0.1:'+fixture.server.address().port+'/api/profile',{method:'POST'})).status,401)
 }finally{await fixture.close()}
 assert.equal(globalThis.fetch,previousFetch);assert.equal(process.env.ISLAND_PASS,previousPass)
 assert.equal(process.env.ISLAND_SAVE_PREVIEW_KEY,previousKey);assert.equal(fixture.server.listening,false)
})
