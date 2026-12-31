import test from 'node:test'
import assert from 'node:assert/strict'
import {Quaternion,Scene,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'

test('both characters hold one tool at the mitten through turns, waves and steps',()=>{
 for(const park of [false,true]){
  const actor=friend(new Scene(),park)
  const grip=actor.root.getObjectByName('held-tool')
  assert.ok(grip&&!grip.visible)
  for(const tool of ['rod','net','shovel','hammer','axe','can','sword','spear','pick','bugnet']){
   const angles=[]
   for(let i=0;i<16;i++){
    actor.root.rotation.y=i*.34
    actor.animate(i/12,1,i>9,.06,tool)
    actor.work('',0)
    actor.play('',0,0,0)
    actor.root.updateMatrixWorld(true)
    assert.ok(grip.visible)
    assert.equal(grip.userData.tool,tool)
    assert.equal(grip.children.filter(m=>m.visible).length,1)
    const mitten=grip.parent.localToWorld(new Vector3(0,-.291,0))
    assert.ok(grip.getWorldPosition(new Vector3()).distanceTo(mitten)<1e-6)
    angles.push(grip.parent.rotation.x)
    grip.traverseVisible(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)))
   }
   assert.ok(Math.max(...angles)-Math.min(...angles)>.08)
  }
  actor.animate(3,0,false)
  assert.equal(grip.visible,false)
 }
})

test('exclusive activities hide held tools, ordinary walking restores them',()=>{
 const actor=friend(new Scene(),true)
 const grip=actor.root.getObjectByName('held-tool')
 for(const action of [
  ()=>actor.work('chop',.5),()=>actor.play('swing',1,1,0),
  ()=>actor.cheer(2,.1,.8),()=>actor.ridePose(1,new Quaternion())
 ]){
  actor.animate(0,1,false,.03,'shovel')
  assert.ok(grip.visible)
  action()
  assert.equal(grip.visible,false)
 }
})
