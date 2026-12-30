import {test} from 'node:test'
import assert from 'node:assert/strict'
import {step, valid, places, coast} from '../src/world/land/walk.ts'

test('starting plaza and every gift are reachable from the plaza',()=>{
 const seen=new Set(['0,2']), queue=[[0,2]]
 for(const [x,z] of queue) for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+a/4,nz=z+b/4,key=[nx,nz].join()
   if(!seen.has(key)&&valid(nx,nz)){seen.add(key);queue.push([nx,nz])}
 }
 for(const [x,z] of places) assert.ok(seen.has([x,z].join()))
})
test('walk speed is capped and diagonal inputs normalized',()=>{
 const p=step(0,2,1,1,1)
 assert.ok(Math.abs(Math.hypot(p.x,p.z-2)-.2)<1e-6)
})
test('the first shore blocks movement and the old house plots are open lawn',()=>{
 assert.equal(valid(-4,-4),true)
 assert.equal(valid(-4,-4,false,true),false,'seeded flowers still count round the first walls')
 for(let i=0;i<360;i++){
   const a=i*Math.PI/180,r=coast(a)
   assert.equal(valid(Math.cos(a)*r,Math.sin(a)*r),false)
 }
})
