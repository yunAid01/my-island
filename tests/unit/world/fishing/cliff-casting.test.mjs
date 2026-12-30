import test from 'node:test'
import assert from 'node:assert/strict'
import {waterTarget,maxCastDrop,castWithinDrop} from '../../../../src/world/waterpark/waters.ts'
import {ground} from '../../../../src/world/travel/journey.ts'
import {hillFishingGoal} from '../../../../src/world/homestead/hill-park.ts'
import {harbor} from '../../../../src/world/harbor/harbor.ts'
import {pond} from '../../../../src/world/waterpark/waters.ts'
import {castShortcut} from '../../../../src/world/fishing/gear/cast-quick.ts'
import {tideLine} from '../../../../src/world/harbor/marina.ts'
import {ids} from '../../../../src/world/land/terrain.ts'

test('high cliff rejects casting at nearby ocean while the actual downhill pier remains usable',()=>{
 // The west lawn used to find water with an 8.25m horizontal cast,
 // even with almost nine metres of height above its water surface.
 assert.equal(ground('home',0,-62,-100),6.9)
 assert.ok(ground('home',0,-62,-100)-tideLine>8)
 for(let i=0;i<24;i++)assert.equal(waterTarget('home',0,-62,-100,i*Math.PI/12),null)
 const {x,z}=hillFishingGoal
 assert.equal(ground('home',0,x,z),-.95)
 const cast=waterTarget('home',0,x,z,Math.PI)
 assert.equal(cast?.kind,'sea')
 assert.equal(cast.yaw,Math.PI)
})
test('ordinary ocean piers, elevated ponds and shallow-net shortcuts stay available',()=>{
 for(const id of ids){
  if(id!=='sky'&&id!=='moon'){
   const dock=harbor(id,0)
   assert.ok(waterTarget(id,0,dock.x,dock.end-1.34,0),id)
  }
  const p=pond(id)
  assert.ok(p)
  assert.ok(waterTarget(id,0,p.x,p.z+p.r+.73,Math.PI),id)
 }
 const sky=pond('sky')
 assert.ok(sky.y>=3.95)
 assert.ok(castWithinDrop(sky.y+maxCastDrop,sky.y))
 assert.equal(castWithinDrop(sky.y+maxCastDrop+.01,sky.y),false)
 assert.equal(waterTarget('sky',0,sky.x,sky.z+sky.r+.73,Math.PI)?.kind,'pool')
 const desert=pond('desert')
 assert.equal(castShortcut('net','desert',desert.x,desert.z).action,'press')
})
