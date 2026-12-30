import test from 'node:test'
import assert from 'node:assert/strict'
import {allMailPosts,mailPosts,mailNames,mailStop,mailboxAt,mailboxBlocked} from '../src/world/mail/mailbox.ts'
import {mainHomes} from '../src/world/homes/main-homes.ts'
import {ground} from '../src/world/travel/journey.ts'
import {blocksYard} from '../src/world/homes/yard.ts'
import {route} from '../src/world/land/footpath.ts'
import {plotCenters} from '../src/world/farming/fields.ts'
import {homeLots,settle} from '../src/world/talk/community.ts'
import {lanes,visitorMark,walkAt} from '../src/world/residents/life/neighbor-walk.ts'
import {garageBlocked} from '../src/world/vehicles/village-garage.ts'
import {nurseryBlocked} from '../src/world/homes/boksul-yard.ts'
import {tailorBlocked} from '../src/world/shops/tailor-shop.ts'
import {freeGround} from '../src/world/plaza/village-decor.ts'

test('the post and the porch have separate approach zones on either side',()=>{
 for(const [owner,{x,z}] of mainHomes.slice(0,2).entries()){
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
 for(const owner of [-1,4,1.5,NaN])assert.throws(()=>mailStop(owner),RangeError)
})

test('a fully decorated first row leaves both the entrance and posting position walkable',()=>{
 const row=[0,1,2,3,5,6,7,8].map(c=>[c,0,1])
 const walkable=(x,z)=>ground('home',0,x,z)!==null&&!mailboxBlocked(x,z)&&
  !blocksYard(row,0,x,z)&&!blocksYard(row,1,x,z)
 for(const [owner,{door}] of mainHomes.slice(0,2).entries()){
  const stop=mailStop(owner)
  assert.ok(route({x:0,z:0},stop,walkable).length)
  assert.ok(route(stop,door,walkable).length)
  assert.equal(mailboxAt(door.x,door.z),undefined)
 }
})

test('online posts are beside the correct cottage without taking over greetings or doors',()=>{
 assert.deepEqual(mailNames,['윤꾸익','박꾸익','효선','혜린'])
 assert.equal(mailPosts.length,2)
 assert.deepEqual(allMailPosts.slice(0,2),mailPosts)
 assert.deepEqual(allMailPosts.map(p=>p.owner),[0,1,2,3])
 const {residents}=settle('home',0)
 for(const {owner,x,z} of allMailPosts.slice(2)){
  assert.equal(mailboxAt(x,z),undefined)
  assert.ok(!mailboxBlocked(x,z))
  assert.equal(mailboxAt(x,z,true),owner)
  assert.ok(mailboxBlocked(x,z,true))
  const lot=residents.find(r=>r.name===mailNames[owner])
  assert.ok(Math.hypot(lot.x-x,lot.z-z)<5.6)
  assert.ok(z>lot.z)
  assert.ok(!freeGround(Math.round(x),Math.round(z)))
  for(const lane of lanes){
   for(const p of [visitorMark(lane,0),visitorMark(lane,1),{x:lane.x,z:lane.z+1.95}])
    assert.equal(mailboxAt(p.x,p.z,true),undefined)
   const dx=Math.max(0,Math.abs(x-lane.x)-1.35)
   const dz=Math.max(0,Math.abs(z-lane.z+1.8)-1.12)
   assert.ok(Math.hypot(dx,dz)>=2,'door and mail prompts are separate')
   for(let i=0;i<64;i++){
    const p=walkAt(lane,lane.period*i/64)
    assert.equal(mailboxAt(p.x,p.z,true),undefined)
   }
  }
 }
})

test('all four online boxes are reachable for both delivery and pickup',()=>{
 const pass=(x,z)=>ground('home',0,x,z)!==null&&!mailboxBlocked(x,z,true)&&
  !garageBlocked(x,z)&&!nurseryBlocked(x,z)&&!tailorBlocked(x,z)&&
  homeLots.slice(0,3).every(([a,b])=>Math.abs(x-a)>=2.04||Math.abs(z-b)>=1.86)
 for(const {x,owner} of allMailPosts){
  const stop=mailStop(owner)
  for(const goal of [stop,{x,z:stop.z}]){
   assert.equal(mailboxAt(goal.x,goal.z,true),owner)
   assert.ok(pass(goal.x,goal.z))
   for(const start of [{x:0,z:2},...allMailPosts.map(p=>mailStop(p.owner))])
    assert.deepEqual(route(start,goal,pass).at(-1),goal)
  }
 }
})
