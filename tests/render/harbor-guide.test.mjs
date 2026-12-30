import test from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../../src/world/land/terrain.ts'
import {harbor} from '../../src/world/harbor/harbor.ts'
import {settle} from '../../src/world/talk/community.ts'
import {ground} from '../../src/world/travel/journey.ts'
import {route} from '../../src/world/land/footpath.ts'
import {tourStops} from '../../src/world/harbor/harbor-tour.ts'

test('all nine port walks visit three passable destinations on foot',()=>{
 for(const id of ids)for(const seed of [0,4]){
  const dock=harbor(id,seed),homes=settle(id,seed).residents
  const free=(x,z)=>ground(id,seed,x,z)!==null&&!homes.some(h=>
   Math.abs(h.x-x)<(id==='home'?2.04:1.67)&&Math.abs(h.z-1.45-z)<(id==='home'?1.86:1.42))
  let p={x:dock.x,z:dock.start+1}
  const stops=tourStops(id,seed)
  assert.equal(stops.length,3)
  for(const q of stops){
   assert.ok(q.name&&q.line)
   assert.ok(Math.hypot(q.x-p.x,q.z-p.z)>4,q.name)
   assert.ok(route(p,q,free).length,id+' '+seed+' '+q.name)
   p=q
  }
 }
})
