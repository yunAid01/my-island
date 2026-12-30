import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/land/terrain.ts'
import {edge,profile,floorHeight} from '../src/world/land/route-land.ts'

test('eight distinct routes leave the travelling party and camera a clear corridor',()=>{
 const routes=new Set()
 for(const id of ids.slice(1)){
  const samples=[]
  for(const side of [-1,1])for(let x=0;x<=118;x++){
   assert.ok(edge(id,x,side)>=(side===1?23:10.5))
   assert.ok(profile(id,x,0,side)<floorHeight(id))
   for(const d of [5,19,38,54]){
    const y=profile(id,x,d,side)
    assert.ok(Number.isFinite(y))
    samples.push(y.toFixed(2))
   }
  }
  routes.add(samples.join())
 }
 assert.equal(routes.size,8)
})
