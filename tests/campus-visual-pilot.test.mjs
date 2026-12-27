import test from 'node:test'
import assert from 'node:assert/strict'
import {campusGround,campusGrade,campusBuilding,campusHall,campusAvenue,campusFountain,campusBlocks,campusPlaza,campusPath} from '../src/world/campus-pilot/layout.ts'
test('fictional campus composition has no building in avenue or plaza, slope is continuous',()=>{
 assert.ok(campusHall.x>campusAvenue.x)
 assert.ok(campusFountain.z>campusHall.z)
 assert.ok(campusBuilding(campusHall.x,campusHall.z))
 for(let z=campusAvenue.z1;z<=campusAvenue.z0;z+=.25){
  assert.ok(campusPath(campusAvenue.x,z))
  assert.ok(!campusBuilding(campusAvenue.x,z,5.2))
  assert.ok(Math.abs(campusGround(campusAvenue.x,z)-campusGround(campusAvenue.x,z+.25))<.03)
 }
 assert(campusGrade(-60)>campusGrade(30))
 assert(!campusBuilding(campusFountain.x,campusFountain.z,campusFountain.r))
 for(const b of [campusHall,...campusBlocks])assert.ok(b.base>=campusGround(b.x,b.z)-.1)
 assert(campusPlaza.z-campusPlaza.d/2>0)
})
