import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bottaCenter,bottaHomes,bottaBlocked,bottaReserved,bottaSpot,nearBotta} from '../src/world/residents/botta/botta-village.ts'
import {garageReserved} from '../src/world/vehicles/village-garage.ts'
import {nurseryReserved} from '../src/world/homes/boksul-yard.ts'
import {tailorReserved} from '../src/world/shops/tailor-shop.ts'
import {barbecueReserved} from '../src/world/plaza/barbecue.ts'
import {nearStage} from '../src/world/plaza/concert.ts'
import {ground} from '../src/world/travel/journey.ts'
import {depthAt} from '../src/world/land/basins.ts'
import {homeLots} from '../src/world/talk/community.ts'
import {route} from '../src/world/land/footpath.ts'
import {fields} from '../src/world/farming/fields.ts'

test('the village has a separate dry site clear of the garage, nursery, farms and homes',()=>{
 for(let u=-9.5;u<=9.5;u+=.5)for(let v=-5.5;v<=5.5;v+=.5){
  const x=bottaCenter.x+u,z=bottaCenter.z+v
  assert.equal(ground('home',0,x,z),0)
  assert.equal(depthAt('home',x,z),undefined)
  assert.ok(bottaReserved(x,z))
  for(const reserved of [garageReserved,nurseryReserved,tailorReserved,barbecueReserved,nearStage])assert.ok(!reserved(x,z))
  assert.ok(fields.every(p=>Math.abs(p.x-x)>4||Math.abs(p.z-z)>4.3))
  assert.ok(homeLots.every(([a,b])=>Math.abs(a-x)>3||Math.abs(b-z)>4))
 }
})

test('each porch has its own reachable conversation spot and a free shared lane',()=>{
 assert.equal(bottaHomes.length,4)
 assert.deepEqual(bottaHomes[0].spot,bottaSpot)
 const pass=(x,z)=>ground('home',0,x,z)!==null&&!bottaBlocked(x,z)&&
  homeLots.every(([a,b])=>Math.abs(a-x)>2.04||Math.abs(b+1.45-z)>1.86)
 for(const [i,h] of bottaHomes.entries()){
  assert.ok(bottaBlocked(h.x,h.z)&&bottaBlocked(h.x,h.z+3.5))
  assert.ok(!bottaBlocked(h.spot.x,h.spot.z))
  assert.equal(nearBotta(h.spot.x,h.spot.z),h)
  assert.deepEqual(route({x:0,z:2},h.spot,pass).at(-1),h.spot)
  const next=bottaHomes[(i+1)%4]
  assert.deepEqual(route(h.spot,next.spot,pass),[next.spot])
  assert.ok(h.choices.length>=2)
  assert.ok(h.choices.every(([label,line])=>label.length>0&&line.length>8))
 }
 assert.equal(nearBotta(0,0),undefined)
 assert.equal(new Set(bottaHomes.map(h=>h.name)).size,4)
})
