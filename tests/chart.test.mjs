import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chart} from '../src/world/travel/chart.ts'
import {connections} from '../src/world/quests/island-stories.ts'
import {ids} from '../src/world/land/terrain.ts'
test('all islands have a place, opposite rivals face across home',()=>{
 assert.deepEqual(Object.keys(chart).sort(),[...ids].sort())
 for(const axis of ['x','y'])assert.equal((chart.ice[axis]+chart.lava[axis])/2,chart.home[axis])
 assert.equal(chart.lava.rival,'ice')
 assert.equal(chart.ice.rival,'lava')
 for(const a of ids)for(const b of ids)if(a!==b)
  assert.ok(Math.hypot(chart[a].x-chart[b].x,chart[a].y-chart[b].y)>24)
})
test('the chart points to each linked island and explains the mystery in place of a moon war',()=>{
 assert.deepEqual(connections.map(pair=>pair.slice(0,2)),[['moon','sky'],['desert','amazon'],['lava','ice']])
 for(const [a,b] of connections){
  assert.equal(chart[a].related,b)
  assert.equal(chart[b].related,a)
 }
 assert.match(chart.moon.line,/별/)
 assert.match(chart.sky.line,/바람/)
 assert.doesNotMatch(chart.moon.line+chart.sky.line,/전쟁/)
})
