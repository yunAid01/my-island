import test from 'node:test'
import assert from 'node:assert/strict'
import {campusHallHeroGeometry} from '../../src/render/campus-pilot/hall-hero.ts'
import {campusHall} from '../../src/world/campus-pilot/layout.ts'
import {campusWalkClear} from '../../src/world/campus-pilot/walk.ts'
test('actual Blender hall fits the existing campus footprint and player clearance',()=>{
 const g=campusHallHeroGeometry(),b=g.boundingBox
 assert.ok(g.index.count/3>18000&&g.index.count/3<30000)
 assert.ok(b.min.x>=-campusHall.w/2-.25&&b.max.x<=campusHall.w/2+.25)
 assert.ok(b.min.z>=-campusHall.d/2-.25&&b.max.z<=campusHall.d/2+.26)
 assert.ok(b.max.y>13&&b.max.y<15)
 assert.equal(g.getAttribute('heroSurface').count,g.getAttribute('position').count)
 assert.equal(campusWalkClear({x:campusHall.x,z:campusHall.z+b.max.z+.1}),false)
 assert.equal(campusWalkClear({x:campusHall.x,z:-10}),true)
})
