import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/terrain.ts'
import {span,ground} from '../src/world/journey.ts'
import {kinds,habitat} from '../src/world/biome.ts'
test('tenfold footprint and six different inhabitants per region on safe ground',()=>{
 assert.ok(Math.abs((span/2)**2-10)<.01)
 for(const id of ids){
  assert.ok(new Set(kinds[id]).size>=6)
  for(const seed of [0,1,38,99]){
   const points=habitat(id,seed)
   assert.deepEqual(points,habitat(id,seed))
   assert.ok(new Set(points.map(v=>v.kind)).size>=6,id)
   for(const p of points)assert.equal(ground(id,seed,p.x,p.z),p.y)
  }
 }
})
test('the inner reef floor can be crossed underwater',()=>{
 for(let i=-20;i<=20;i++)assert.notEqual(ground('deep',0,i,0),null)
})
