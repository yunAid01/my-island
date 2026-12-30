import test from 'node:test'
import assert from 'node:assert/strict'
import {waterparkCabin,waterparkDeck,waterparkPools,waterparkGround,waterparkSwimming} from '../src/world/waterpark/waterpark.ts'
import {watercraftSite,nearBoatClubDoor,nearWatercraft,clubGateApproach,clubDock} from '../src/world/boats/watercraft-site.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {bufferedRoute} from '../src/world/land/footpath.ts'
test('boat club facade is on its reserved dry deck and the door trigger is outside its solid body',()=>{
 const c=waterparkCabin
 for(const p of waterparkPools)assert.ok(c.left>=p.right||c.right<=p.left||c.back>=p.front||c.front<=p.back)
 assert.equal(waterparkGround(c.x,c.z),null)
 assert.equal(walkingGround('home',0,watercraftSite.x,watercraftSite.z),waterparkDeck.y)
 assert.ok(nearBoatClubDoor(watercraftSite.x,watercraftSite.z))
 assert.ok(!nearBoatClubDoor(c.x,c.z))
 assert.ok(!nearWatercraft(clubGateApproach.x,clubGateApproach.z))
 for(let x=c.x-1;x<c.x+1;x+=.05)for(let z=114;z<118;z+=.05)if(nearBoatClubDoor(x,z)){
  assert.equal(walkingGround('home',0,x,z),waterparkDeck.y)
  assert.equal(waterparkSwimming(x,z),false)
 }
 assert.ok(bufferedRoute(watercraftSite,clubGateApproach,(x,z)=>walkingGround('home',0,x,z)!==null).length)
 assert.ok(nearWatercraft((clubDock.left+clubDock.right)/2,clubDock.z))
})
