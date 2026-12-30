import test from 'node:test'
import assert from 'node:assert/strict'
import {ground,landing} from '../src/world/travel/journey.ts'
import {ids} from '../src/world/land/terrain.ts'
import {onPier,harbor} from '../src/world/harbor/harbor.ts'

test('four boarding and landing spots never overlap and all remain on the deck',()=>{
 for(const id of ids)for(const seed of [0,1,4,22,99]){
  const spots=[...landing(id,seed),...landing(id,seed,true)]
  for(const [i,p] of spots.entries()){
   assert.ok(onPier(harbor(id,seed),p.x,p.z),id)
   assert.equal(ground(id,seed,p.x,p.z),p.y,id)
   for(const a of spots.slice(0,i))assert.ok(Math.hypot(a.x-p.x,a.z-p.z)>1.8,id+' '+seed)
  }
 }
})
