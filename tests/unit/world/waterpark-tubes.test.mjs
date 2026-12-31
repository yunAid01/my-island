import test from 'node:test'
import assert from 'node:assert/strict'
import {readPose,publicPose} from '../../../src/world/talk/pair.ts'
import {inRiver} from '../../../src/world/waterpark/waterpark-west.ts'
import {hop,hopSeconds,nearTubes,tubeAt,tubeSlot,tubeSlots} from '../../../src/world/waterpark/waterpark-tubes.ts'
test('all rings float in the river all lap long and never touch',()=>{
 for(let t=0;t<1/.021;t+=.5){
  const all=Array.from({length:tubeSlots},(_,i)=>tubeAt(i,t))
  all.forEach((p,i)=>{
   assert.ok(inRiver(p.x,p.z),`${i} at ${t}`)
   const q=all[(i+1)%tubeSlots];assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>1.36,`${i} at ${t}`)
  })
 }
})
test('every pet of five friends has a ring of its own, 시루 too',()=>{
 const slots=[...[0,1,2,3,4].flatMap(role=>[0,1,2,3].map(n=>tubeSlot(role,n))),tubeSlot(3,4)]
 assert.equal(new Set(slots).size,tubeSlots)
})
test('a hop starts and lands exactly and arcs over the edge',()=>{
 const a={x:0,y:.3,z:0},b={x:3,y:.1,z:1}
 assert.deepEqual({...hop(a,b,0),done:0},{...a,done:0})
 const end=hop(a,b,hopSeconds);assert.ok(end.done&&Math.hypot(end.x-b.x,end.y-b.y,end.z-b.z)<1e-9)
 assert.ok(hop(a,b,hopSeconds/2).y>.8)
})
test('the offer is made by the river, not by the big pool or on the beach',()=>{
 assert.ok(nearTubes(-28.4,107));assert.ok(nearTubes(-35,108));assert.equal(nearTubes(-20,105),false);assert.equal(nearTubes(-35,90),false)
})
test('all four roles can say their pets are afloat, and older poses stay valid',()=>{
 for(let role=0;role<4;role++){
  const pose={role,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0},to=(role+1)%4
  assert.equal(readPose(pose,to)?.tubes,undefined)
  assert.equal(readPose(JSON.parse(JSON.stringify(publicPose({...pose,tubes:true}))),to)?.tubes,true)
  assert.equal(readPose({...pose,tubes:1},to),null);assert.equal(readPose({...pose,zone:'sky',tubes:true},to),null)
 }
})
