import test from 'node:test'
import assert from 'node:assert/strict'
import {watercraft,craftOrder,validWatercraft,ownsWatercraft,buyWatercraft,equipWatercraft,equippedWatercraft} from '../src/world/boats/watercraft.js'
import {watercraftSite,nearBoatClubDoor} from '../src/world/boats/watercraft-site.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {validProfile} from '../server/profile-state.js'
import {walkingGround} from '../src/world/travel/journey.ts'
test('free starter, sequential boat purchases, re-equipping and old browser save compatibility',()=>{
 let home=settlement(null);home.miles=3000
 assert.equal(equippedWatercraft(home),'raft');assert.ok(ownsWatercraft(home,'raft'))
 assert.equal(buyWatercraft(home,'yacht'),false)
 for(const id of craftOrder.slice(1)){
  const before=home.miles
  assert.ok(buyWatercraft(home,id))
  assert.equal(home.miles,before-watercraft[id].price)
  assert.equal(equippedWatercraft(home),id)
  assert.equal(buyWatercraft(home,id),false)
  home=settlement(JSON.stringify(home));assert.equal(equippedWatercraft(home),id);assert.ok(ownsWatercraft(home,id))
 }
 assert.ok(equipWatercraft(home,'raft'));assert.equal(equippedWatercraft(home),'raft')
 assert.ok(equipWatercraft(home,'banana'));assert.equal(equippedWatercraft(home),'banana')
 assert.ok(validProfile({version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}},0))
})
test('reject unowned, unaffordable, invalid, sparse and reordered records without touching other state',()=>{
 const home=settlement(null),before=structuredClone(home)
 for(const id of ['raft','motorboat','yacht','__proto__','constructor',null,12]){
  assert.equal(buyWatercraft(home,id),false);assert.equal(equipWatercraft(home,id),id==='raft')
  // Equipping the free craft may create the optional empty kit, unlike a purchase.
  delete home.watercraft
  assert.deepEqual(home,before)
 }
 for(const bad of [null,{}, {owned:['motorboat'],equipped:'motorboat'},{owned:['banana','banana'],equipped:'banana'},{owned:['banana'],equipped:'yacht'},{owned:['raft'],equipped:'raft'},{owned:['banana'],equipped:'banana',extra:1},{owned:Array(1),equipped:'raft'}]){
  assert.equal(validWatercraft(bad),false)
  const saved={...home,watercraft:bad}
  assert.equal(settlement(JSON.stringify(saved)).watercraft,undefined)
  assert.equal(validProfile({version:1,role:0,home:saved,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}},0),false)
 }
 assert.equal(equipWatercraft(home,'banana'),false)
})
test('launch marker is on an existing walkable harbour lookout, not the ocean',()=>{
 assert.ok(nearBoatClubDoor(watercraftSite.x,watercraftSite.z))
 assert.notEqual(walkingGround('home',0,watercraftSite.x,watercraftSite.z),null)
 assert.equal(nearBoatClubDoor(watercraftSite.x+3,watercraftSite.z),false)
})
