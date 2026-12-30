import test from 'node:test'
import assert from 'node:assert/strict'
import {squares,squareRows} from '../../src/world/island-bus/station-squares.ts'
import {stops} from '../../src/world/island-rail/stops.ts'
import {onPlatform} from '../../src/world/island-rail/footing.ts'
import {hillHamletSolid} from '../../src/world/residents/club/hill-hamlet.ts'
import {districtLane} from '../../src/world/harbor/harbor-district.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'

test('a paved square leads straight from the front of each platform to the road',()=>{
 for(const square of squares){
  const {ry}=stops[square.stop]
  for(const [[a,b],[c,d]] of squareRows(square)){
   const r=Math.hypot(c-a,d-b);assert.ok(r>.5&&r<15,'reaches the road '+r)
   assert.ok((a-c)/r*Math.sin(ry)+(b-d)/r*Math.cos(ry)>.999,'square to the platform')
   for(let k=0;k<=r;k+=.5)assert.ok(walkingGround('home',0,a+(c-a)*k/r,b+(d-b)*k/r)!==null)
   assert.equal(onPlatform(c,d),undefined)
  }
 }
})
test('no village or hill road runs through the houses on the hill',()=>{
 for(let x=-6;x<56;x+=.5)for(let z=-134;z<-96;z+=.5)if(hillHamletSolid(x,z))assert.ok(!districtLane(x,z,1.1),`${x} ${z}`)
})
