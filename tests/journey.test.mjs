import {spanFor} from '../src/world/land/scale.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/land/terrain.ts'
import {peaks} from '../src/world/sky/sky.ts'
import {span,landing,ground,advance} from '../src/world/travel/journey.ts'
test('every expedition admits a pair of walkers and blocks the distant ocean',()=>{
 for(const id of ids.slice(1))for(let seed=0;seed<100;seed++){
  const [a,b]=landing(id,seed)
  for(const p of [a,b]){
   assert.ok(Number.isFinite(p.y))
   assert.ok(Math.hypot(advance(id,seed,p.x,p.z,1,0,.05).x-p.x)>.1,id)
  }
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>1.2)
  assert.equal(ground(id,seed,span*19,span*19),null)
 }
})
test('cloud paths connect every satellite and gaps are not walkable',()=>{
 const span=spanFor('sky')
 for(const [x,z] of peaks.slice(1))for(let i=0;i<=100;i++){
  assert.notEqual(ground('sky',7,span*(-1+(x+1)*i/100),span*(-1+(z+1)*i/100)),null)
 }
 assert.equal(ground('sky',7,0,span*8),null)
})
