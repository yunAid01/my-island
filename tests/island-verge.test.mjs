import test from 'node:test'
import assert from 'node:assert/strict'
import {islandVerge,laneAt,skyBank,skyStream,trailField} from '../src/world/land/island-verge.ts'
import {islandPaths} from '../src/world/land/island-paths.ts'
import {islandTrees} from '../src/world/land/island-trees.ts'
import {lavaFlow} from '../src/world/land/lava-flow.ts'

const islands=['lava','sky','ice','amazon','deep','desert','squirrel','moon']
test('verge plants keep off lanes, buildings, trunks, molten rock and sky streams',()=>{
 for(const id of islands){
  const {lots}=islandPaths(id,0),trees=islandTrees(id,0),lane=laneAt(id,0),list=islandVerge(id,0)
  assert.ok(list.length>900&&list.length<2400,id+' '+list.length)
  assert.deepEqual(new Set(list.map(p=>p.kind)),new Set([0,1,2,3,4]))
  for(const p of list){
   assert.ok(lane(p.x,p.z)<=.04)
   assert.ok(!lots.some(l=>Math.abs(p.x-l.x)<l.w&&Math.abs(p.z-l.z)<l.d))
   assert.ok(!trees.some(t=>Math.hypot(p.x-t.x,p.z-t.z)<.8))
   if(id==='lava')assert.ok(lavaFlow(0,p.x,p.z,lots)<=-.16)
   if(id==='sky')assert.ok(!skyStream(p.x,p.z))
  }
 }
})
test('planting is the same for every visitor and leaves the island layout alone',()=>{
 for(const id of ['amazon','sky']){
  const paths=JSON.stringify(islandPaths(id,3).lines),trees=JSON.stringify(islandTrees(id,3)),first=JSON.stringify(islandVerge(id,3))
  for(const other of islands)islandVerge(other,1)
  assert.equal(JSON.stringify(islandVerge(id,3)),first)
  assert.equal(JSON.stringify(islandPaths(id,3).lines),paths)
  assert.equal(JSON.stringify(islandTrees(id,3)),trees)
 }
})
test('the lane mask is widest on centre lines and the sky water parts around every home',()=>{
 for(const id of islands){
  const lane=laneAt(id,0)
  for(const {goal} of islandPaths(id,0).stops)assert.ok(lane(goal.x,goal.z)>.65,id)
  assert.equal(trailField(id,0)[0],0)
 }
 const dry=skyBank(0),{stops,lots}=islandPaths('sky',0)
 for(const l of lots)assert.ok(dry(l.x,l.z)<0&&dry(l.x+l.w+.8,l.z)<0)
 for(const s of stops)if(s.key!=='port')assert.ok(dry(s.goal.x,s.goal.z)<0)
})
