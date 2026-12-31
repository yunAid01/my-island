import test from 'node:test'
import assert from 'node:assert/strict'
import {harborBoatShop,nearHarborBoatShop} from '../src/world/harbor-town/boat-shop.ts'
import {ticketSpot} from '../src/world/island-bus/lines/depot.ts'
import {domeHouses} from '../src/world/harbor-town/quay.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {harbor} from '../src/world/harbor/harbor.ts'
import {bufferedRoute} from '../src/world/land/footpath.ts'
test('purchase shop uses exactly the first original house, on connected dry quay, right beside the bus terminal',()=>{
 assert.equal(harborBoatShop.formerName,'돛 고치는 집')
 assert.equal(domeHouses.length,1)
 const p=harborBoatShop.door
 assert.ok(nearHarborBoatShop(p.x,p.z));assert.equal(walkingGround('home',0,p.x,p.z),-.56)
 assert.ok(bufferedRoute({x:0,z:harbor('home',0).start+15.4},p,(x,z)=>walkingGround('home',0,x,z)!==null).length)
 assert.equal(nearHarborBoatShop(harborBoatShop.x,harborBoatShop.z),false)
 assert.equal(nearHarborBoatShop(ticketSpot.x,ticketSpot.z),false)
})
