import test from 'node:test'
import assert from 'node:assert/strict'
import {residents} from '../../../../src/world/residents/roster/neighbors.ts'
import {lanes,walkAt,neighborWalk} from '../../../../src/world/residents/life/neighbor-walk.ts'
import {ground,span} from '../../../../src/world/travel/journey.ts'
import {depthAt} from '../../../../src/world/land/basins.ts'
import {settle} from '../../../../src/world/talk/community.ts'
import {inPlaza} from '../../../../src/world/plaza/plaza.ts'
import {places,trees} from '../../../../src/world/land/walk.ts'

test('five neighbors spend the day round the big square on dry, unobstructed walking paths',()=>{
 assert.equal(lanes.length,5)
 assert.equal(new Set(lanes.map(l=>l.place)).size,residents.length)
 const homes=settle('home',0).residents
 assert.deepEqual(homes.map(h=>h.name),['경민','수빈','서영','효선','혜린'])
 assert.deepEqual(residents.map(group=>group[0].id),['kang','park-pup','min','hyoseon','hyerin'])
 assert.ok(residents[1].some(spec=>spec.prop==='puppy'))
 assert.ok(residents.flat().every(spec=>spec.prop!=='weights'))
 const start=[[-.86,1.6],[.86,1.6],[-1.75,3.22],[1.75,3.22],[-3.1,0],[3.1,0]]
 const props=[...places,...trees].map(([x,z])=>[x*span,z*span])
 for(const [i,lane] of lanes.entries()){
  assert.ok(residents[i].every(spec=>spec.name===homes[i].name))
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
   assert.ok(homes.every(p=>Math.hypot(x-p.x,z-p.z+1.45)>3.5))
   assert.ok(inPlaza(x,z,.5),lane.place)
   assert.ok(Math.hypot(x-lane.x,z-lane.z-1.4)<2.85)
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

test('plants stay off the five paths and conversation frames keep foreground heads apart',async()=>{
 const {habitat}=await import('../../../../src/world/land/biome.ts')
 const {greetingView}=await import('../../../../src/world/residents/life/neighbor-walk.ts')
 const points=habitat('home',0)
 for(const lane of lanes){
  const guest={x:lane.x,z:lane.z+1.95}
  for(let step=0;step<48;step++){
   const p=walkAt(lane,step*lane.period/48)
   assert.ok(!points.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<1.32),lane.place)
   const view=greetingView(p,guest)
   const separation=Math.abs((guest.x-p.x)*view.z-(guest.z-p.z)*view.x)
   assert.ok(separation>1.1&&view.z>0)
  }
 }
})

test('two visitors leave a clear view of the host through a long conversation and a return to walking',async()=>{
 const {visitorMark}=await import('../../../../src/world/residents/life/neighbor-walk.ts')
 for(const lane of lanes){
  const visitors=[0,1].map(role=>visitorMark(lane,role))
  for(const p of visitors){
   assert.notEqual(ground('home',0,p.x,p.z),null)
   assert.equal(depthAt('home',p.x,p.z),undefined)
   assert.ok(Math.hypot(p.x-lane.x,p.z-lane.z)<2.85)
  }
  const [a,b]=visitors.map(()=>neighborWalk(lane))
  const first=1345
  let previous=a(0,visitors[0],first)
  for(let i=1;i<240;i++){
   const now=first+i*.05,meeting=i<=180
   const p=a(i*.05,visitors[0],now,meeting)
   const q=b(200+i*.05,visitors[1],now,meeting)
   assert.ok(Math.hypot(previous.x-p.x,previous.z-p.z)<.18,'no jump on arrival or departure')
   previous=p
   if(i>22&&meeting){
    assert.deepEqual([p.x,p.z,p.speed],[lane.x,lane.z,0])
    assert.deepEqual([p.x,p.z],[q.x,q.z])
    for(const v of visitors)assert.ok(Math.abs(v.x-p.x)>1.5,'clear sight line from the front')
   }
   if(i>202)assert.deepEqual(p,neighborWalk(lane)(0,visitors[0],now))
  }
 }
})
