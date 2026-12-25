import test from 'node:test'
import assert from 'node:assert/strict'
import {fishingStoreSite as s,fishingStoreDoor as d,fishingStoreBlocked,fishingStoreReserved,nearFishingStore,nearShopClerk,shopClear} from '../src/world/fishing-store.ts'
import {walkingGround} from '../src/world/journey.ts'
import {freeGround} from '../src/world/village-decor.ts'
import {validRoomKey} from '../src/world/indoor-presence.ts'
import {settlement} from '../src/world/settlement.ts'
import {changeTackle,equippedTackle,validFishingKit} from '../src/world/fishing-kit.js'
import {validProfile} from '../server/profile-state.js'
test('harbour store has a walkable entrance, bounded interior and a shared room key',()=>{
 assert.ok(fishingStoreBlocked(s.x,s.z));assert.ok(fishingStoreReserved(s.x,s.z))
 assert.ok(!fishingStoreBlocked(d.x,d.z));assert.ok(nearFishingStore(d.x,d.z))
 assert.notEqual(walkingGround('home',0,d.x,d.z),null)
 assert.equal(freeGround(Math.round(s.x),Math.round(s.z)),false)
 assert.ok(shopClear(0,2.5));assert.ok(!nearShopClerk(0,2.5));assert.ok(nearShopClerk(0,-.75));assert.ok(!shopClear(0,-2))
 assert.ok(validRoomKey('fishing-store'))
})
test('legacy two-slot gear saves remain valid, adding net styles does not charge twice',()=>{
 let home=settlement(null);home.miles=500
 home.fishingKit={float:{owned:['leaf'],equipped:'leaf'},reel:{owned:['bronze'],equipped:'bronze'}}
 assert.ok(validFishingKit(home.fishingKit));assert.equal(equippedTackle(home,'net').id,'basic')
 assert.ok(changeTackle(home,'net','mint',true));assert.equal(home.miles,410)
 assert.equal(changeTackle(home,'net','mint',true),false)
 home=settlement(JSON.stringify(home))
 assert.equal(equippedTackle(home,'net').id,'mint');assert.equal(equippedTackle(home,'float').id,'leaf')
 assert.ok(validProfile({version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}},0))
})
