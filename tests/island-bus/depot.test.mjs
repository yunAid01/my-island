import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout} from '../../src/world/city/city.ts'
import {harborBoatShop} from '../../src/world/harbor-town/boat-shop.ts'
import {restSeatAt} from '../../src/world/homestead/rest-seats.ts'
import {bufferedRoute} from '../../src/world/land/footpath.ts'
import {freeGround} from '../../src/world/plaza/village-decor.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {bays,depotBlocked,depotSeats,hall,platform,standZ,ticketSpot,yard} from '../../src/world/island-bus/lines/depot.ts'

setWestStationLayout(true)
const ground=(x,z)=>walkingGround('home',0,x,z),open=(x,z)=>ground(x,z)!==null&&!depotBlocked(x,z)
test('the yard is one firm floor without a step from the pier to the hall',()=>{
 for(let x=yard.left+.3;x<yard.right-.3;x+=.4)for(let z=88;z<95.4;z+=.4){
  const y=ground(x,z);assert.notEqual(y,null,`${x} ${z}`)
  for(const [a,b] of [[.2,0],[0,.2]])assert.ok(Math.abs((ground(x+a,z+b)??y)-y)<.06,`step at ${x} ${z}`)
 }
})
test('one walks from the pier to the counter, the bench, each platform and the boat shop',()=>{
 const from={x:0,z:88}
 for(const to of [ticketSpot,harborBoatShop.door,{x:hall.x+1.5,z:hall.z+.6},...bays.map(b=>({x:b+platform.off-.35,z:91.4}))])assert.ok(bufferedRoute(from,to,open).length,JSON.stringify(to))
})
test('walls and counter hold, and there is room to stand up from every seat',()=>{
 for(let x=-hall.wide;x<=hall.wide;x+=.2)assert.ok(depotBlocked(hall.x+x,hall.z-hall.deep+.1))
 assert.ok(depotBlocked(hall.x-3,hall.z)&&!depotBlocked(ticketSpot.x,ticketSpot.z))
 for(const s of depotSeats){assert.equal(restSeatAt(s.x,s.z),s);assert.ok(open(s.x+Math.sin(s.yaw)*.95,s.z+Math.cos(s.yaw)*.95),'no room to stand up')}
})
test('nothing is planted or put down on the yard',()=>{
 for(const [x,z] of [...bays.map(b=>[b,standZ]),[hall.x,hall.z]])assert.ok(!freeGround(Math.round(x),Math.round(z)))
})
