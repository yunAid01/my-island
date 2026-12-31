import test from 'node:test'
import assert from 'node:assert/strict'
import {depthAt} from '../src/world/land/basins.ts'
import {ground} from '../src/world/travel/journey.ts'
import {harbor} from '../src/world/harbor/harbor.ts'
import {assertHomeRoute} from './support/home-walk-fixture.mjs'
import {shops} from '../src/world/plaza/high-street.ts'
import {flowerDoor} from '../src/world/shops/flower-shop.ts'
import {orchardDoor,produceDoor} from '../src/world/farming/produce-market.ts'
import {fishMarketDoor} from '../src/world/fishing/market/fish-market.ts'
import {barbecueSpot} from '../src/world/plaza/barbecue.ts'
import {tailorSpot} from '../src/world/shops/tailor-shop.ts'
import {stageCenter,stageSeats} from '../src/world/plaza/concert.ts'
import {yardCenter,yardSpot} from '../src/world/homes/boksul-yard.ts'
import {townDoor} from '../src/world/plaza/new-town.ts'
import {garageSpot} from '../src/world/vehicles/village-garage.ts'
import {stationDoor,stationBlocked} from '../src/world/city/city.ts'
import {fishingStoreSite,fishingStoreDoor} from '../src/world/fishing/market/fishing-store.ts'
import {nearMeadow} from '../src/world/farming/meadow.ts'
import {storeBlocked} from '../src/world/plaza/high-street.ts'
test('harbor services have independent dry entrances and reachable routes',()=>{
 const dock=harbor('home',0)
 const locations=[yardCenter,fishingStoreSite]
 for(const p of locations)assert.ok(Math.hypot(p.x-dock.x,p.z-dock.start)<40,'harbor district')
 for(const [name,goal] of [['nursery',yardSpot],['station',stationDoor],['tackle',fishingStoreDoor],['fish market',fishMarketDoor],['produce',produceDoor],['orchard',orchardDoor],...stageSeats.map((p,i)=>['concert '+i,p])])
  assertHomeRoute({x:0,z:dock.start},goal,name)
 for(const [name,goal] of [...shops.map(s=>[s.id,s.door]),['flower',flowerDoor],['tailor',tailorSpot],['vehicle shop',garageSpot],['hammer shop',townDoor('hammers')],['barbecue',barbecueSpot]])
  assertHomeRoute({x:0,z:2},goal,name)
 assert.ok(stageCenter.x>0)
 for(let x=stageCenter.x-5;x<=stageCenter.x+5;x++)for(let z=stageCenter.z-3;z<=stageCenter.z+3;z++){
  assert.equal(ground('home',0,x,z),0)
  assert.ok(!depthAt('home',x,z),'stage must not sit within visually shallow water')
  assert.ok(!nearMeadow(x,z)&&!storeBlocked(x,z)&&!stationBlocked(x,z))
 }
})
 
test('home forage wire slots retain the exact pre-layout habitat order',async()=>{
 const {habitat}=await import('../src/world/land/biome.ts')
 const {createHash}=await import('node:crypto')
 const hash=createHash('sha256').update(JSON.stringify(habitat('home',0).map(({y,...p})=>p))).digest('hex')
 assert.equal(hash,'18ef1288dd878014ec0c37462c2f83a43b113ecf9e72c3b90899760ed7228ed7')
})