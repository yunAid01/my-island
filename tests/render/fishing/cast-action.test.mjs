import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3,Matrix4} from 'three'
import {angling} from '../../../src/render/fishing/angling/angling.ts'
import {friend} from '../../../src/render/people/friends.ts'
import {celebrate} from '../../../src/world/quests/celebrate.ts'

function setup(park){
 const scene=new Scene(),actor=friend(scene,park),rod=angling(scene)
 actor.root.position.set(4,.51,-7)
 actor.root.rotation.y=-2.14
 const world=o=>o.getWorldPosition(new Vector3())
 const local=o=>actor.root.worldToLocal(world(o))
 const soles=actor.root.getObjectsByProperty('name','stride-boot')
 function frame(phase,t,net=false,age=0){
  const p={phase,seconds:t-age,net,distance:net?1.8:4.9,level:net?.75:.1}
  if(!park)rod(actor.root,phase,t,p.level,0xf48245,p.distance,'귤빛돔',net)
  actor.animate(t+Number(park),0,false,0,net?'net':'rod')
  actor.work('',0)
  actor.cast(p,age)
  if(park)rod(actor.root,phase,t,p.level,0xf48245,p.distance,'귤빛돔',net)
  const {lift,pose}=celebrate(phase==='caught'?t:-1)
  actor.cheer(t,lift,pose)
  scene.updateMatrixWorld(true)
  for(const [i,boot] of soles.entries()){
   const heel=local(boot)
   assert.ok(heel.distanceTo(new Vector3(i?.18:-.18,lift,0))<1e-6,phase+' heel '+t)
  }
  const hand=actor.root.getObjectByName('held-tool')
  assert.equal(hand.visible,false)
  const grip=scene.getObjectByName(net?'net-handle':'rod-handle')
  if(grip.visible)assert.ok(world(grip).distanceTo(world(hand))<1e-6,phase+' hand '+t)
  return local(hand)
 }
 return {actor,scene,frame,local,world}
}

test('local and delayed peer poses share the actual grip and planted boots through wind-up, scoop and landing',()=>{
 const a=setup(false),b=setup(true)
 for(const net of [false,true])for(const phase of net?['caught','miss']:['cast','wait','bite','miss','caught']){
  for(const t of [.015,.19,.34,.55,.68,.74,.87,1.05,1.55]){
   assert.ok(a.frame(phase,t,net).distanceTo(b.frame(phase,t,net,Math.min(t,.085)))<1e-6)
  }
 }
 a.actor.animate(5,0,false,0,'rod')
 a.actor.cast()
 assert.equal(a.actor.root.getObjectByName('held-tool').visible,true)
})

test('the cast loads behind the body, springs through, lands on the target and pulls the float under',()=>{
 const {frame,local,scene}=setup(false)
 const tip=()=>{
  const m=new Matrix4()
  scene.getObjectByName('rod-line').getMatrixAt(7,m)
  return new Vector3(0,.5,0).applyMatrix4(m)
 }
 frame('cast',.19)
 const loaded=tip()
 frame('cast',.41)
 const release=tip()
 assert.ok(loaded.z<0&&release.z>1.3)
 frame('cast',.7)
 const float=scene.getObjectByName('cast-float')
 assert.ok(Math.abs(local(float).z-4.9)<.01)
 const landing=tip()
 frame('wait',0)
 assert.ok(landing.distanceTo(tip())<.002)
 const y=local(float).y
 frame('bite',.12)
 assert.ok(local(float).y<y-.18&&tip().y<landing.y-.10)
})

test('net gathers below the rim, follows the scoop, stops splashing on exit and never displays a missed fish',()=>{
 const {scene,frame,world}=setup(true)
 frame('caught',.03,true)
 const bag=scene.getObjectByName('net-lace'),hoop=scene.getObjectByName('net-rim')
 assert.equal(scene.getObjectByName('cast-catch').visible,false)
 const before=world(hoop)
 frame('caught',.26,true)
 assert.ok(world(hoop).y<.75&&world(hoop).y<before.y-.24)
 const impact=world(scene.getObjectByName('cast-ripples'))
 const wet=bag.matrix.clone()
 frame('caught',.41,true)
 assert.ok(world(scene.getObjectByName('cast-ripples')).distanceTo(impact)<1e-5)
 assert.equal(scene.getObjectByName('cast-catch').visible,true)
 frame('caught',.62,true)
 assert.ok(world(hoop).y>1.38)
 assert.ok(!bag.matrix.equals(wet))
 for(const x of [-.464,0,.464]){
  const rim=new Vector3(x,0,.15)
  assert.ok(rim.clone().applyMatrix4(wet).equals(rim))
  assert.ok(rim.clone().applyMatrix4(bag.matrix).equals(rim))
 }
 frame('miss',.41,true)
 assert.equal(scene.getObjectByName('cast-catch').visible,false)
 frame('miss',.99,true)
 assert.equal(scene.getObjectByName('cast-ripples').visible,false)
})

test('the water stays at the original strike when the catch turns towards the camera',()=>{
 for(const net of [false,true]){
  const {scene,actor,frame,world}=setup(net)
  frame('caught',.2,net)
  const ring=scene.getObjectByName('cast-ripples')
  const hit=world(ring)
  actor.root.rotation.y+=1.67
  frame('caught',.55,net)
  assert.ok(hit.distanceTo(world(ring))<1e-6)
 }
})

test('two net bags deform independently without bending the shared Blender rim geometry',()=>{
 const scene=new Scene()
 const a=angling(scene),b=angling(scene)
 const first=friend(scene,true),second=friend(scene,false)
 first.root.position.set(2,0,5)
 second.root.position.set(-2,0,5)
 a(first.root,'caught',.26,.24,0xef8438,1.56,'귤빛돔',true)
 b(second.root,'miss',.59,.24,0,2.9,'',true)
 scene.updateMatrixWorld(true)
 const [wet,dry]=scene.getObjectsByProperty('name','net-lace')
 assert.ok(!wet.matrix.equals(dry.matrix))
 const firstMatrix=wet.matrix.clone()
 b(second.root,'miss',.71,.24,0,2.9,'',true)
 assert.ok(wet.matrix.equals(firstMatrix))
 assert.equal(wet.geometry,dry.geometry)
})

test('a late packet during the hand-off needs no hook coordinates from a previous frame',()=>{
 const local=setup(false),peer=setup(true)
 local.frame('caught',.79)
 local.frame('caught',.9)
 peer.frame('caught',.9,false,.066)
 const catchAt=rig=>rig.world(rig.scene.getObjectByName('cast-catch'))
 assert.ok(catchAt(local).distanceTo(catchAt(peer))<1e-6)
})

test('held rod leaves the shallows first, net approaches a walkable shoal and unsupported islands never consume bait',async()=>{
 const {castShortcut}=await import('../../../src/world/fishing/gear/cast-quick.ts')
 const {basins,depthAt}=await import('../../../src/world/land/basins.ts')
 const {ground}=await import('../../../src/world/travel/journey.ts')
 const {waterTarget}=await import('../../../src/world/waterpark/waters.ts')
 const {settle}=await import('../../../src/world/talk/community.ts')
 for(const pool of basins){
  const {id,x,z}=pool
  if(!pool.shallow){
   if(id!=='home')assert.equal(castShortcut('net',id,x,z).action,'unsupported')
   continue
  }
  const rod=castShortcut('rod',id,x,z),net=castShortcut('net',id,0,0)
  assert.equal(rod.action,'walk')
  assert.equal(net.action,'walk')
  for(const goal of [rod,net]){
   for(const dx of [0,-1.26,1.26]){
    const x=goal.x+dx,z=goal.z
    const tool=goal===rod?'rod':'net'
    assert.equal(Boolean(depthAt(id,x,z)?.shallow),tool==='net')
    assert.equal(castShortcut(tool,id,x,z).action,'press')
    for(const seed of [0,24,68,99]){
     assert.notEqual(ground(id,seed,x,z),null)
     assert.ok(waterTarget(id,seed,x,z,Math.PI))
     assert.ok(settle(id,seed).residents.every(p=>Math.abs(x-p.x)>2.04||Math.abs(z-p.z+1.45)>1.86))
    }
   }
  }
 }
})
