import test from 'node:test'
import assert from 'node:assert/strict'
import {CityFlight,cityHelipad,cruiseHeight} from '../src/world/city/city-flight.ts'
import {cityClear} from '../src/world/city/city.ts'
import {cityBounds,cityBlocks} from '../src/world/city/city-district.ts'
test('sightseeing pad is ground-safe and inaccessible during a chase or other ride',()=>{
 const f=new CityFlight()
 assert.ok(cityClear(cityHelipad.x,cityHelipad.z))
 assert.equal(f.board(cityHelipad,1,false),false)
 assert.equal(f.board(cityHelipad,0,true),false)
 assert.equal(f.board({x:0,z:0},0,false),false)
 assert.ok(f.board(cityHelipad,0,false))
 assert.ok(cruiseHeight>Math.max(...cityBlocks.map(x=>x.h))+3)
 assert.equal(f.returnToPad(),true)
 for(let i=0;i<200;i++)f.tick(1,1,.05)
 assert.equal(f.phase,'tour')
 assert.ok(f.y===cruiseHeight)
 for(let i=0;i<1000;i++)f.tick(1,1,.05)
 assert.equal(f.x,cityBounds.maxX-5)
 assert.equal(f.z,cityBounds.maxZ-5)
 assert.ok(f.returnToPad())
 for(let i=0;i<500;i++)f.tick(-1,-1,.05)
 assert.equal(f.phase,'idle');assert.equal(f.y,0);assert.equal(f.x,cityHelipad.x);assert.equal(f.z,cityHelipad.z)
})
