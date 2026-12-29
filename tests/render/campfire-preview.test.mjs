import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera} from 'three'
import {campfire} from '../../src/render/island-wide/campfire.ts'
import {firePower} from '../../src/render/island-wide/campfire-flame.ts'
import {fireSeatPreview,fireApproach,fireSeatFor} from '../../src/render/island-wide/campfire-seat-preview.ts'
import {fireGatheringSpots,fireGatheringRoute} from '../../src/world/homestead/campfire-gathering.ts'
import {fireSeats,campfireBlocked,fireSite} from '../../src/world/homestead/campfire.ts'
import {wanderPass} from '../../src/world/residents/life/resident-ground.ts'

test('preview fire is dark until authoritative active state, then extinguishes; existing eight seats stay put',()=>{
 const root=new Group(),tick=campfire(root,true),model=root.getObjectByName('north-campfire')
 const flames=model.children.filter(o=>/flame|embers|glow/.test(o.name))
 assert.equal(fireSeats.length,8);assert.equal(flames.length,3);assert.ok(flames.every(m=>!m.visible))
 tick(1,false);assert.ok(flames.every(m=>!m.visible))
 tick(2,true);assert.ok(flames.every(m=>m.visible));assert.ok(firePower.value>0)
 tick(3,false);assert.ok(flames.every(m=>!m.visible));assert.equal(firePower.value,0)
})
test('four existing distinct player seats, local seated view and safe exit; no fifth or occupied seat',()=>{
 const seats=[0,1,2,3].map(fireSeatFor);assert.equal(new Set(seats.map(s=>s.x+'/'+s.z)).size,4)
 assert.equal(fireSeatFor(4),undefined)
 for(let role=0;role<4;role++){
  const p=fireApproach(role),root=new Group(),actor={root,ridePose(){}},seat=fireSeatPreview(),cam=new PerspectiveCamera(43,1,.1,90)
  assert.ok(p);assert.equal(campfireBlocked(p.x,p.z),false);root.position.set(p.x,p.y,p.z)
  assert.equal(seat.enter(role,actor,1,false,[]),false);assert.equal(seat.enter(role,actor,1,true,[role]),false)
  assert.equal(seat.enter(role,actor,1,true,[]),true);assert.ok(seat.tick(actor,2,true));seat.frame(cam)
  assert.equal(root.position.x,seats[role].x);assert.equal(root.position.z,seats[role].z)
  assert.ok(Math.abs(Math.sin(root.rotation.y)*(fireSite.x-root.position.x)+Math.cos(root.rotation.y)*(fireSite.z-root.position.z)-4.2)<1e-8)
  assert.ok(Number.isFinite(cam.position.length()));assert.equal(seat.tick(actor,3,false),false)
  assert.deepEqual(root.position.toArray(),[p.x,p.y,p.z])
 }
})
test('standing gathering spots keep clear of existing benches; an available resident route walks safely and a blocked route fails closed',()=>{
 const spots=fireGatheringSpots(7);assert.equal(spots.length,7)
 for(const [i,p] of spots.entries()){
  assert.ok(wanderPass(p.x,p.z));assert.equal(campfireBlocked(p.x,p.z),false)
  for(const q of spots.slice(0,i))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>=1.2)
 }
 const start={x:0,z:-16},goal=spots[0],path=fireGatheringRoute(start,goal,0)
 assert.ok(path);assert.ok(path.duration>0)
 for(let t=0;t<path.duration;t+=.2){const p=path.sample(t);assert.ok(p);assert.equal(campfireBlocked(p.x,p.z),false)}
 assert.ok(Math.hypot(path.sample(path.duration).x-goal.x,path.sample(path.duration).z-goal.z)<.001)
 assert.equal(fireGatheringRoute(start,{x:0,z:-23.4},0),undefined)
})
