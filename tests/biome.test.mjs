import {strait} from '../src/world/homestead/capes.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {onSlope} from '../src/world/homestead/hill-slope.ts'
import {ids} from '../src/world/land/terrain.ts'
import {span,ground} from '../src/world/travel/journey.ts'
import {kinds,habitat} from '../src/world/land/biome.ts'
test('expedition thinning keeps rare spawns and drops every fifth common animal',()=>{
 for(const id of ids.filter(id=>id!=='home')){
  const count=i=>habitat(id,0).filter(p=>p.index===i).length
  assert.equal(count(0),5,id)
  assert.equal(count(1),23,id)
  assert.equal(count(2),22,id)
  assert.equal(count(5),id==='deep'?56:70,id)
 }
})
test('tenfold footprint and six different inhabitants per region on safe ground',()=>{
 assert.ok(Math.abs((span/2)**2-10)<.01)
 for(const id of ids){
  assert.ok(new Set(kinds[id]).size>=6)
  for(const seed of [0,1,38,99]){
   const points=habitat(id,seed)
   assert.deepEqual(points,habitat(id,seed))
   assert.ok(new Set(points.map(v=>v.kind)).size>=6,id)
   // The strait round the four homes and the first bridge took the ground from a few of them,
   // and so did the road up the slope.
   for(const p of points)if(id!=='home'||strait(p.x,p.z)<.05&&!onSlope(p.x,p.z)&&!(Math.abs(p.z)<1.5&&Math.abs(p.x+75)<20))assert.equal(ground(id,seed,p.x,p.z),p.y)
  }
 }
})
test('the inner reef floor can be crossed underwater',()=>{
 for(let i=-20;i<=20;i++)assert.notEqual(ground('deep',0,i,0),null)
})

import {harbor} from '../src/world/harbor/harbor.ts'
import {settle} from '../src/world/talk/community.ts'
test('the terminal promenade and cottage doors remain free of habitat spawns',()=>{
 for(const id of ids)for(const seed of [0,1,38,99]){
  const port=harbor(id,seed)
  const houses=settle(id,seed).residents
  for(const p of habitat(id,seed)){
   if(id==='home')assert.ok(Math.abs(p.x)>8||p.z<port.start-8)
   for(const h of houses)assert.ok(Math.abs(p.x-h.x)>2.5||Math.abs(p.z-h.z+.8)>3.1)
  }
 }
})
