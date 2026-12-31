import {mileageShopDoor,mileageShopSite,nearMileageShop} from '../../src/world/shops/mileage-shop.ts'
import {hillFishingGoal} from '../../src/world/homestead/hill-park.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {station,stationDoor,nearStation} from '../../src/world/city/city.ts'
import {skylineSite} from '../../src/world/sky/skyline.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import {mapGuides,guideLabels,compactMapMarkers,groupGuides,mainHomeGuide,guideGlow} from '../../src/render/isle-map.ts'
import {barbecueCenter,barbecueSpot,nearBarbecue} from '../../src/world/plaza/barbecue.ts'
import {tailorCenter,tailorSpot} from '../../src/world/shops/tailor-shop.ts'
import {yardCenter,yardSpot} from '../../src/world/homes/boksul-yard.ts'
import {retreatSites,nearRetreat} from '../../src/world/travel/retreat-sites.ts'
import {ids} from '../../src/world/land/terrain.ts'
import {townDoor,nearTown} from '../../src/world/plaza/new-town.ts'
import {fishingStoreSite,fishingStoreDoor,nearFishingStore} from '../../src/world/fishing/market/fishing-store.ts'

test('the barbecue pin marks the grill but walking stops at the counter',()=>{
 const guides=mapGuides('home',0)
 const guide=guides.find(g=>g.key==='barbecue')
 assert.equal(guide.key,'barbecue')
 assert.equal(guide.label,'바비큐장')
 assert.deepEqual(guide.marker,barbecueCenter)
 assert.deepEqual(guide.goal,barbecueSpot)
 assert.ok(nearBarbecue(guide.goal.x,guide.goal.z))
})

test('home routes mark all new buildings and railway and stop at reachable doors',()=>{
 const guides=mapGuides('home',0)
 assert.equal(guides.length,36)
 const front=guides.find(g=>g.key==='frontPort');assert.equal(front.label,'리스항구');assert.notEqual(walkingGround('home',0,front.goal.x,front.goal.z),null)
 const mileage=guides.find(g=>g.key==='mileageShop')
 assert.deepEqual(mileage.marker,mileageShopSite);assert.deepEqual(mileage.goal,mileageShopDoor)
 assert.ok(nearMileageShop(mileage.goal.x,mileage.goal.z))
 const pier=guides.find(g=>g.key==='hillPier')
 assert.deepEqual(pier.goal,hillFishingGoal);assert.deepEqual(pier.marker,hillFishingGoal)
 assert.notEqual(walkingGround('home',0,pier.goal.x,pier.goal.z),null)
 const pets=guides.find(g=>g.key==='pets')
 assert.deepEqual(pets.goal,townDoor('pets'));assert.equal(nearTown(pets.goal.x,pets.goal.z),'pets')
 const tackle=guides.find(g=>g.key==='fishingStore')
 assert.deepEqual(tackle.marker,fishingStoreSite);assert.deepEqual(tackle.goal,fishingStoreDoor);assert.ok(nearFishingStore(tackle.goal.x,tackle.goal.z))
 const rail=guides.find(g=>g.key==='station')
 assert.equal(rail.label,'언덕항구')
 assert.deepEqual(rail.marker,station)
 assert.deepEqual(rail.goal,stationDoor)
 assert.ok(nearStation(rail.goal.x,rail.goal.z))
 assert.equal(guides.find(g=>g.key==='botta').label,'보따 마을')
 assert.equal(guides.find(g=>g.key==='garage').label,'탈것 판매장')
 const tailor=guides.find(g=>g.key==='tailor'),yard=guides.find(g=>g.key==='nursery')
 assert.equal(tailor.label,'바늘꽃 옷집')
 assert.deepEqual(tailor.marker,tailorCenter)
 assert.deepEqual(tailor.goal,tailorSpot)
 assert.equal(yard.label,'유치원')
 assert.deepEqual(yard.marker,yardCenter)
 assert.deepEqual(yard.goal,yardSpot)
 const labels=guideLabels('home',guides,[{u:180,v:168,w:14,h:14}])
 assert.equal(labels.length,guides.length)
 for(const [i,a] of labels.entries())for(const b of labels.slice(i+1)){
  assert.ok(Math.abs(a.u-b.u)>=a.w+b.w||Math.abs(a.v-b.v)>=a.h+b.h)
 }
})

test('each expedition guide marks the current seed and reaches the correct front step',()=>{
 for(const island of ids.slice(1))for(const seed of [0,1,99]){
  const sites=retreatSites(island,seed),guides=mapGuides(island,seed)
  const site=skylineSite(island,seed)
  assert.deepEqual(guides.map(g=>g.label),['별장','텃밭','던전 포털',site.name])
  assert.deepEqual(guides[3].goal,site.goal)
  assert.equal(guides[3].marker.x,site.x)
  assert.equal(guides[3].marker.z,site.z)
  for(const {key,marker,goal} of guides.slice(0,3)){
   assert.deepEqual(marker,sites[key])
   assert.equal(nearRetreat(sites,goal.x,goal.z),key)
  }
  const occupied=[{u:180,v:300,w:82,h:40}]
  const labels=guideLabels(island,guides,occupied)
  assert.equal(labels.length,4)
  for(const box of labels){
   assert.ok(box.u>=box.w&&box.u+box.w<=360&&box.v>=box.h&&box.v+box.h<=360)
   for(const b of occupied)assert.ok(Math.abs(b.u-box.u)>=b.w+box.w||Math.abs(b.v-box.v)>=b.h+box.h)
   occupied.push(box)
  }
 }
})

test('village close-up spaces out the street and keeps guides inside the card',()=>{
 const guides=mapGuides('home',0)
 const labels=guideLabels('home',guides,[{u:180,v:172,w:14,h:14}],true)
 assert.equal(labels.length,guides.length)
 for(const a of labels){
  assert.ok(a.u-a.w>=0&&a.u+a.w<=360)
  assert.equal(a.pin.u,180+a.guide.marker.x*2.25)
  assert.equal(a.pin.v,145+a.guide.marker.z*2.25)
 }
})

test('compact markers retain every facility and use stable grouped numbering across zoom',()=>{
 const guides=[...mapGuides('home',0),mainHomeGuide(0)]
 const groups=groupGuides(guides)
 assert.equal(groups.length,3)
 for(const town of [false,true]){
  const markers=compactMapMarkers('home',guides,town)
  assert.equal(markers.length,guides.length)
  assert.deepEqual(markers.map(m=>m.number),Array.from({length:guides.length},(_,i)=>i+1))
  assert.equal(new Set(markers.map(m=>m.guide.key)).size,guides.length)
  for(const [i,m] of markers.entries()){
   assert.ok(m.u>=11&&m.u<=349&&m.v>=11&&m.v<=349)
   for(const n of markers.slice(i+1))assert.ok(Math.hypot(m.u-n.u,m.v-n.v)>=19.99)
  }
 }
})
test('map and list glow pulse ranges gently and reduced-motion is steady',()=>{
 assert.equal(guideGlow(0,true),1)
 assert.ok(guideGlow(425,true)<.01)
 assert.equal(guideGlow(850,true),1)
 for(const ms of [0,200,500,2000]){
  assert.ok(guideGlow(ms,true)>=0&&guideGlow(ms,true)<=1)
  assert.equal(guideGlow(ms,false),.6)
 }
})