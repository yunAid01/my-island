import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {farmContact,farmDuration} from '../../src/world/farming/farm-motion.ts'

function worker(park=false){
 const actor=friend(new Scene(),park)
 const find=name=>actor.root.getObjectByName(name)
 const objects=name=>actor.root.getObjectsByProperty('name',name)
 const active=name=>objects(name).filter(m=>m.visible)
 function pose(kind,t){
  actor.animate(t,0,false)
  actor.work(kind,t)
  actor.root.updateMatrixWorld(true)
 }
 return {actor,find,active,pose}
}

test('the pouch rests on the free palm while individual seeds leave the working hand before soil contact',()=>{
 const {pose,find,active}=worker()
 pose('plant',.3)
 assert.equal(find('seed-envelope')?.visible,true)
 assert.equal(active('sowing-seed').length,0)
 pose('plant',.6)
 const pod=find('farm-pod'),seed=pod.getWorldPosition(new Vector3())
 assert.ok(seed.distanceTo(find('farm-grip').position)<.16)
 pose('plant',.75)
 assert.ok(active('sowing-seed').length>=2)
 assert.ok(pod.position.z>seed.z&&pod.position.z<1.34)
 pose('plant',farmContact)
 assert.ok(pod.position.distanceTo(new Vector3(0,.18,1.34))<.05)
 pose('harvest',farmContact)
 assert.ok(find('reed-basket').visible&&!find('seed-envelope').visible)
 const low=pod.position.y
 pose('harvest',1.27)
 assert.ok(pod.position.y>low+.45)
})

test('chopping winds up off the face, hits bark before the tree falls, then throws falling wood chips',()=>{
 const {pose,active,find}=worker(true)
 const edge=()=>find('farm-grip').localToWorld(new Vector3(0,-.33,.91))
 pose('chop',.58)
 const wind=edge()
 assert.ok(wind.x<-.58&&wind.y>1.3)
 pose('chop',farmContact-.035)
 assert.equal(active('wood-splinter').length,0)
 pose('chop',farmContact)
 assert.ok(Math.hypot(edge().x,edge().z-2.04)<.82)
 assert.ok(edge().y>.32&&edge().y<1.05)
 assert.ok(active('wood-splinter').length>=4)
 const start=active('wood-splinter')[0].position.clone()
 assert.ok(start.distanceTo(edge())<.025)
 pose('chop',1.025)
 const peak=active('wood-splinter')[0].position.y
 pose('chop',1.22)
 assert.ok(active('wood-splinter')[0].position.y<peak)
 pose('chop',1.6)
 assert.equal(active('wood-splinter').length,0)
})

test('a moving watering can launches each drop once, without dragging water sideways after release',()=>{
 const {pose,find}=worker()
 const trail=[]
 for(const t of [.6,.675,.75,.825,.9]){
  pose('water',t)
  const d=find('watering-drop')
  assert.ok(d.visible)
  trail.push(d.position.clone())
 }
 for(let i=1;i<=3;i++){
  const change=trail[i-1].clone().add(trail[i+1]).addScaledVector(trail[i],-2)
  assert.ok(Math.abs(change.x)+Math.abs(change.z)<1e-6)
  assert.ok(change.y<-.025)
 }
 pose('water',.98)
 const spout=find('farm-grip').localToWorld(new Vector3(0,-.045,.784))
 assert.ok(Math.abs(spout.x-trail[0].x)>.08)
 pose('water',.75)
 assert.ok(find('watering-drop').position.distanceTo(trail[2])<1e-6)
})

test('work rigs follow the mitten, planted feet and sampled action clock for both players',()=>{
 for(const park of [false,true]){
  const {actor,pose,find,active}=worker(park)
  const body=find('portrait-body'),arm=body.children.find(m=>m.position.x===-.377)
  for(const action of ['chop','dig','build','plant','harvest','water']){
   for(let i=0;i<31;i++){
    const t=farmDuration*i/30
    pose(action,t)
    const mitten=arm.localToWorld(new Vector3(0,-.291,0))
    assert.ok(mitten.distanceTo(find('farm-grip').position)<1e-6)
    const feet=actor.root.getObjectsByProperty('name','stride-boot')
    assert.ok(feet.every(boot=>Math.abs(boot.getWorldPosition(new Vector3()).y)<1e-6))
   }
  }
  for(const t of [.53,.92,1.31]){
   pose('build',t+.031)
   assert.ok(active('hammer-glint').length>=2)
  }
  pose('',0)
  assert.equal(find('farm-grip').parent.visible,false)
 }
})

test('the same Blender assets switch between carrying and working, with the grip at the same palm',()=>{
 const {actor,find}=worker()
 for(const [tool,action] of [['axe','chop'],['shovel','dig'],['hammer','build'],['can','water']]){
  actor.animate(.5,0,false,0,tool)
  const held=find('held-tool').children.find(m=>m.visible)
  assert.equal(held.children.length,1)
  const asset=held.children[0].geometry
  assert.equal(asset.name,'atelier-'+tool)
  actor.work(action,.8)
  const used=find('farm-grip').children.filter(m=>m.visible)
  assert.equal(used.length,1)
  assert.equal(used[0].children[0].geometry,asset)
 }
})
