import test from 'node:test'
import assert from 'node:assert/strict'
import {townDoor} from '../../../src/world/new-town.ts'
import {districtLane} from '../../../src/world/harbor-district.ts'
import {stationDoor} from '../../../src/world/city.ts'
import {stopPoint,stops} from '../../../src/world/island-rail/stops.ts'
import {platformScale} from '../../../src/world/island-rail/size.ts'
import {pass} from '../../support/home-walk-fixture.mjs'

test('the exchange opens onto the west station road and every shop door has a level path',()=>{
 const gate=townDoor('exchange')
 assert.ok(gate.x>stops[0].x&&gate.x< -58&&gate.z>35&&gate.z<39)
 for(let z=gate.z;z<39;z+=.25)assert.ok(districtLane(gate.x,z,.5)&&pass(gate.x,z))
 const mine=townDoor('mine')
 assert.ok(mine.z<townDoor('mineshop').z-10)
 for(let z=mine.z;z<-40.6;z+=.25)assert.ok(districtLane(mine.x,z,.5)&&pass(mine.x,z))
 for(const {x,z} of [...['exchange','pets','mineshop','mine'].map(townDoor),stationDoor]){
  assert.ok(districtLane(x,z,.38),[x,z].join(','))
  for(let j=-1;j<=1;j+=.25)assert.ok(pass(x+j,z),[x+j,z].join(','))
 }
})
test('each loop station has a paved approach to an open end stair',()=>{
 for(const s of stops){
  const ends=[-1,1].map(side=>stopPoint(s,side*(s.half+platformScale*1.45),-1.9*platformScale))
  assert.ok(ends.some(p=>pass(p.x,p.z)&&districtLane(p.x,p.z,.45)),s.name)
 }
})
