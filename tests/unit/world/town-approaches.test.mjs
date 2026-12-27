import test from 'node:test'
import assert from 'node:assert/strict'
import {townDoor} from '../../../src/world/new-town.ts'
import {districtLane} from '../../../src/world/harbor-district.ts'
import {stationDoor} from '../../../src/world/city.ts'
import {stopPoint,stops} from '../../../src/world/island-rail/stops.ts'
import {railScale} from '../../../src/world/island-rail/size.ts'
import {pass} from '../../support/home-walk-fixture.mjs'

test('exchange and tool shop doors line up with the mine and shop entrances open onto level paths',()=>{
 for(const key of ['exchange','mineshop'])assert.ok(Math.abs(townDoor(key).z-townDoor('mine').z)<.01)
 for(const {x,z} of [...['exchange','pets','mineshop'].map(townDoor),stationDoor]){
  assert.ok(districtLane(x,z,.38),[x,z].join(','))
  for(let j=-1;j<=1;j+=.25)assert.ok(pass(x+j,z),[x+j,z].join(','))
 }
})
test('each loop station has a paved approach to an open end stair',()=>{
 for(const s of stops){
  const ends=[-1,1].map(side=>stopPoint(s,side*(s.half+railScale*1.45),-1.9*railScale))
  assert.ok(ends.some(p=>pass(p.x,p.z)&&districtLane(p.x,p.z,.45)),s.name)
 }
})
