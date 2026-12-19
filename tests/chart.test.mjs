import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chart} from '../src/world/chart.ts'
import {ids} from '../src/world/terrain.ts'
test('all islands have a place, opposite rivals face across home',()=>{
 assert.deepEqual(Object.keys(chart).sort(),[...ids].sort())
 for(const axis of ['x','y'])assert.equal((chart.ice[axis]+chart.lava[axis])/2,chart.home[axis])
 assert.equal(chart.lava.rival,'ice')
 assert.equal(chart.ice.rival,'lava')
 for(const a of ids)for(const b of ids)if(a!==b)
  assert.ok(Math.hypot(chart[a].x-chart[b].x,chart[a].y-chart[b].y)>24)
})
