import test from 'node:test'
import assert from 'node:assert/strict'
import {residents} from '../src/world/neighbors.ts'
import {lanes,walkAt,neighborWalk} from '../src/world/neighbor-walk.ts'
import {ground,span} from '../src/world/journey.ts'
import {depthAt} from '../src/world/basins.ts'
import {settle} from '../src/world/community.ts'
import {places,trees} from '../src/world/walk.ts'

test('five named walks stay dry, grounded, and clear of the other villagers and buildings',()=>{
 assert.equal(lanes.length,5)
 assert.equal(new Set(lanes.map(l=>l.place)).size,residents.length)
 const old=settle('home',0).residents
 const start=[[-.86,1.6],[.86,1.6],[-1.75,3.22],[1.75,3.22],[-3.1,0],[3.1,0]]
 const props=[...places,...trees].map(([x,z])=>[x*span,z*span])
 for(const [i,lane] of lanes.entries()){
  for(const other of lanes.slice(0,i)){
   const dx=Math.max(0,Math.abs(lane.x-other.x)-lane.rx-other.rx)
   const dz=Math.max(0,Math.abs(lane.z-other.z)-lane.rz-other.rz)
   assert.ok(Math.hypot(dx,dz)>2)
  }
  for(let j=0;j<720;j++){
   const {x,y,z,yaw}=walkAt(lane,j*lane.period/720)
   assert.equal(y,ground('home',0,x,z))
   assert.ok(Number.isFinite(y)&&Number.isFinite(yaw))
   for(const [dx,dz] of [[0,0],[.65,0],[-.65,0],[0,.65],[0,-.65]]){
    assert.notEqual(ground('home',0,x+dx,z+dz),null)
    assert.equal(depthAt('home',x+dx,z+dz),undefined)
   }
   assert.ok(start.every(([a,b])=>Math.hypot(x-a,z-b)>1.65),lane.place)
   assert.ok(props.every(([a,b])=>Math.hypot(x-a,z-b)>3))
   assert.ok(old.every(p=>Math.hypot(x-p.x,z-p.z+1.45)>4))
   assert.ok(old.every(p=>Math.hypot(x-p.x,z-p.z-2.88)>3.3))
   assert.ok(Math.abs(x-10)>3.3||Math.abs(z-7.4)>2.35)
   assert.ok(Math.abs(x+16)>4.3||Math.abs(z-12.8)>4.1)
   assert.ok(Math.abs(x+3.1*span)>5||Math.abs(z-5.2*span)>4.5)
  }
 }
})

test('villagers stop to greet, face the speaker, and resume without skipping ahead',()=>{
 for(const lane of lanes){
  const walk=neighborWalk(lane)
  const first=walk(0,{x:100,z:100})
  const visitor={x:first.x+1,z:first.z}
  const waiting=walk(.05,visitor)
  assert.equal(waiting.greet,true)
  assert.equal(waiting.speed,0)
  assert.equal(waiting.yaw,Math.PI/2)
  assert.deepEqual(walk(100,visitor),waiting)
  const next=walk(120,{x:100,z:100})
  assert.equal(next.greet,false)
  assert.ok(next.speed>0&&next.speed<=1)
  const d=Math.hypot(next.x-first.x,next.z-first.z)
  assert.ok(d>0&&d<.15)
 }
})

test('online neighbors have the same position across different join times, visits and hidden tabs',()=>{
 for(const lane of lanes){
  const a=neighborWalk(lane),b=neighborWalk(lane)
  const far={x:130,z:130}
  const start=1797850000
  let stopped=false,moving=false,previous
  for(let step=0;step<180;step++){
   const now=start+step*.1
   const pose=a(step*.1,far,now)
   const visitor={x:pose.x+.75,z:pose.z}
   const other=b(400+(step%3)*.02,visitor,now)
   assert.deepEqual([other.x,other.y,other.z,other.speed],[pose.x,pose.y,pose.z,pose.speed])
   assert.equal(pose.greet,false)
   if(pose.speed===0){
    stopped=true
    assert.equal(other.greet,true)
    assert.equal(other.yaw,Math.PI/2)
   }else moving=true
   if(previous)assert.ok(Math.hypot(pose.x-previous.x,pose.z-previous.z)<.15)
   previous=pose
  }
  assert.ok(stopped&&moving)
  const later=start+3640
  assert.deepEqual(a(1,far,later),neighborWalk(lane)(0,far,later))
 }
})
