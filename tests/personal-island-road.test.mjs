import test from 'node:test'
import assert from 'node:assert/strict'
import {homeRoads,roadBridges,roadDeck,presetHomeRoads,presetRoadSurface,nearPresetHomeRoad} from '../src/world/homestead/roads.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {walkingGround} from '../src/world/travel/journey.ts'

test('all four interior roads are removed without cutting bridge decks',()=>{
 assert.equal(presetHomeRoads.length,4)
 assert.ok(roadBridges().length>=4)
 for(let i=0;i<4;i++){
  const home=homeSites[i],road=homeRoads[i],preset=presetHomeRoads[i]
  assert.ok(preset.length<road.length)
  assert.ok(preset.length>5)
  assert.ok(!presetRoadSurface(home.x,home.z+10))
  assert.equal(nearPresetHomeRoad(home.x,home.z+10,1.5),false)
  assert.notEqual(walkingGround('home',0,home.x,home.z+10),null)
 }
 for(const bridge of roadBridges()){
  const [x,z]=bridge.line[Math.floor(bridge.line.length/2)]
  assert.notEqual(roadDeck(x,z),undefined)
  assert.notEqual(walkingGround('home',0,x,z),null)
 }
})
