import test from 'node:test'
import assert from 'node:assert/strict'
import {guestPass} from '../../src/render/people/crew.ts'

test('both owners can reveal the common guest password, guests cannot request it',async()=>{
 let calls=0
 const request=async(path,init)=>{
  calls++
  assert.equal(path,'/api/game')
  assert.equal(init.method,'POST')
  assert.equal(init.redirect,'error')
  assert.equal(init.headers.Authorization,'Bearer example')
  assert.deepEqual(JSON.parse(init.body),{op:'invite'})
  return Response.json({code:'demo-only'})
 }
 for(const host of [-1,2,3])await assert.rejects(guestPass(host,'example',request))
 await assert.rejects(guestPass(0,'',request))
 assert.equal(calls,0)
 for(const host of [0,1])assert.equal(await guestPass(host,'example',request),'demo-only')
 assert.equal(calls,2)
})

test('unavailable and malformed passwords never become copyable',async()=>{
 for(const value of [null,{}, {code:''},{code:'   '},{code:42},{code:'bad\nvalue'}]){
  await assert.rejects(guestPass(0,'example',async()=>Response.json(value)))
 }
 await assert.rejects(guestPass(0,'example',async()=>new Response(null,{status:401})))
})
