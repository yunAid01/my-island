import test from 'node:test'
import assert from 'node:assert/strict'
import {mailStop,mailboxAt,mailboxBlocked} from '../src/world/mailbox.ts'
import {houses} from '../src/world/walk.ts'
import {ground,span} from '../src/world/journey.ts'
import {blocksYard} from '../src/world/yard.ts'
import {route} from '../src/world/footpath.ts'
import {plotCenters} from '../src/world/fields.ts'

test('the post and the porch have separate approach zones on either side',()=>{
 for(const [owner,h] of houses.entries()){
  const x=h*span,z=-4*span
  const stop=mailStop(owner)
  assert.equal(mailboxAt(stop.x,stop.z),owner)
  assert.equal(mailboxBlocked(stop.x,stop.z),false)
  assert.ok(Math.hypot(x-stop.x,z+4.45-stop.z)>2.65)
  for(let i=0;i<48;i++){
   const a=i*Math.PI/24
   const u=x+2.65*Math.cos(a),v=z+4.45+2.65*Math.sin(a)
   assert.equal(mailboxAt(u,v),undefined)
   assert.equal(mailboxBlocked(u,v),false)
  }
 }
 for(const [x,z] of plotCenters){
  assert.equal(mailboxAt(x,z),undefined)
  assert.equal(mailboxBlocked(x,z),false)
 }
 assert.throws(()=>mailStop(2),RangeError)
})

test('a fully decorated first row leaves both the entrance and posting position walkable',()=>{
 const row=[0,1,2,3,5,6,7,8].map(c=>[c,0,1])
 const walkable=(x,z)=>ground('home',0,x,z)!==null&&!mailboxBlocked(x,z)&&
  !blocksYard(row,0,x,z)&&!blocksYard(row,1,x,z)
 for(const [owner,h] of houses.entries()){
  const door={x:h*span,z:-4*span+4.91}
  const stop=mailStop(owner)
  assert.ok(route({x:0,z:0},stop,walkable).length)
  assert.ok(route(stop,door,walkable).length)
  assert.equal(mailboxAt(door.x,door.z),undefined)
 }
})
