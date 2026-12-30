import test from 'node:test'
import assert from 'node:assert/strict'
import {hauntedSite,hauntDuration,hauntView} from '../src/world/park/park-haunt.ts'
import {parkClear,parkGoal} from '../src/world/park/theme-park.ts'
import {route} from '../src/world/land/footpath.ts'
test('haunted entrance is reachable and building interior is not walkable on outer map',()=>{
 assert.equal(parkClear(hauntedSite.x,hauntedSite.z),false)
 const goal=parkGoal(13)
 assert.ok(parkClear(goal.x,goal.z))
 assert.ok(route({x:0,z:13},goal,parkClear).length)
})
test('guided first-person haunted route is finite, level and finishes within 20 seconds',()=>{
 assert.ok(hauntDuration<=20)
 let last
 for(let t=0;t<=hauntDuration;t+=.05){
  const p=hauntView(t)
  assert.ok(p.every(Number.isFinite))
  assert.ok(Math.abs(p[0])<1)
  assert.ok(p[1]>1.2&&p[1]<1.7)
  if(last)assert.ok(Math.hypot(...p.map((v,i)=>v-last[i]))<.4)
  last=p
 }
 assert.ok(hauntView(hauntDuration)[2]<hauntView(0)[2]-15)
})
