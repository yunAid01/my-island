import test from 'node:test'
import assert from 'node:assert/strict'
import {browRails} from '../src/world/homestead/hill-brow.ts'
import {highlandLevel} from '../src/world/homestead/highland.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {terrainMesh} from '../src/render/land/garden-terrain-sample.ts'

test('the rail over the plaza stands at the edge of the walk, on the ground, without a gap',()=>{
 const sample=terrainMesh(false)
 for(const {points,shared} of browRails()){
  // Every post but the ones shared with a stair is off the walk, and the lawn starts within a metre.
  points.forEach(([x,z],i)=>{
   if(i===0&&shared[0]||i===points.length-1&&shared[1])return
   assert.ok(sample(x,z)>4.9&&sample(x,z)<highlandLevel+.1,[x,z,sample(x,z)].join())
   assert.notEqual(walkingGround('home',0,x,z),highlandLevel,[x,z].join())
  })
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[x,z]=points[i]
   assert.ok(Math.hypot(x-a,z-b)<3.2,[a,b,x,z].join())
   if(i===1&&shared[0]||i===points.length-1&&shared[1])continue
   const u=(a+x)/2,v=(b+z)/2;let near=false
   for(let t=0;t<Math.PI*2;t+=.3)near||=walkingGround('home',0,u+1.1*Math.cos(t),v+1.1*Math.sin(t))>6
   assert.ok(near,'lawn beside '+[u,v])
  }
 }
})
