import test from 'node:test'
import assert from 'node:assert/strict'
import {route,stride,checkedStride,bufferedRoute} from '../src/world/footpath.ts'
import {ground,landing,span} from '../src/world/journey.ts'
import {trees} from '../src/world/walk.ts'
import {settle} from '../src/world/community.ts'
import {pond,exhibit} from '../src/world/waters.ts'

test('walk around walls without skipping turns or moving a stationary actor',()=>{
 const ok=(x,z)=>Math.abs(x-2)>.5||Math.abs(z)>2
 const start={x:0,z:0},end={x:4,z:0}
 const path=route(start,end,ok)
 assert.ok(path.length>1)
 let p=start
 while(path.length){
  const next=stride(p,path,.15)
  assert.ok(ok(next.x,next.z)&&Math.hypot(next.x-p.x,next.z-p.z)<.151)
  p=next
 }
 assert.deepEqual(p,end)
 assert.deepEqual(route(start,end,x=>x<1||x>3),[])
})
test('walk to fields, both houses, lot, aquarium, every apple tree and the port',()=>{
 const homes=settle('home',0).residents
 const pool=pond('home')
 const ok=(x,z)=>ground('home',0,x,z)!==null&&!homes.some(h=>Math.abs(h.x-x)<2.04&&Math.abs(h.z-1.45-z)<1.86)
 for(const [x,z] of [[-17.5,12.94],[-14.5,15.74],[-3.1*span,5.2*span+4.71],[-4*span,-4*span+4.91],[4*span,-4*span+4.91],[exhibit.x,exhibit.z+4.6],[pool.x,pool.z+pool.r+.73],...trees.map(([a,b])=>[a*span,b*span+2.04]),...landing('home',0).map(p=>[p.x,p.z])]){
  assert.ok(route({x:.86,z:1.6},{x,z},ok).length,'target '+x+','+z)
 }
})
test('a long rendered frame follows each route leg instead of checking the wall-crossing chord',()=>{
 const blocked=(x,z)=>x>.8&&x<1.8&&z>.2&&z<1.2
 const start={x:0,z:0},path=[{x:2,z:0},{x:2,z:2}]
 assert.equal(blocked(1,1),true)
 const next=checkedStride(start,path,4,(x,z)=>!blocked(x,z))
 assert.deepEqual(next,{x:2,z:2})
 assert.equal(path.length,0)
})
test('a newly obstructed path is rejected before consuming waypoints or moving the actor',()=>{
 const path=[{x:2,z:0},{x:2,z:2}]
 const start={x:0,z:0}
 assert.equal(checkedStride(start,path,4,(x,z)=>!(x===2&&z>.4)),null)
 assert.deepEqual(path,[{x:2,z:0},{x:2,z:2}])
})

test('shop-corner routing leaves collision clearance even when frames sample between planner samples',()=>{
 const ok=(x,z)=>!(Math.abs(x-10)<2.65&&Math.abs(z-7.4)<1.52)
 const a={x:.86,z:1.6},b={x:10,z:10}
 for(const dt of [.019,.046,.11,.25,.5,.96]){
  const path=bufferedRoute(a,b,ok)
  assert.ok(path.length>1)
  let p=a,n=0
  while(path.length&&n++<1000){
   const q=checkedStride(p,path,dt*6.6,ok)
   assert.ok(q,'frame '+dt+' should not stop at the shop corner')
   p=q
  }
  assert.deepEqual(p,b)
 }
})
