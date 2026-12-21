import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {residents} from '../../src/world/neighbors.ts'
import {neighborModel} from '../../src/render/neighbor-model.ts'
import {friend} from '../../src/render/friends.ts'
import {visitScene} from '../../src/render/cottage-visit.ts'

test('all five homes keep the actual host, confine walking to their floor and restore the outdoor pose',()=>{
 const outside=new Scene(),actor=friend(new Scene(),false)
 for(const [spec] of residents){
  const owner=neighborModel(outside,spec)
  owner.root.position.set(12,2,5)
  owner.root.rotation.y=1.1
  const room=visitScene(owner,actor,spec.id)
  assert.notEqual(owner.root.parent,outside)
  const before=actor.root.position.clone()
  for(let j=0;j<40;j++){
   room.frame(j/25,1/25,0,-1,390,844)
   const p=actor.root.position
   assert.ok(room.plan.clear(p.x,p.z))
  }
  assert.ok(actor.root.position.distanceTo(before)>.5)
  for(const [w,h] of [[390,844],[1280,800],[667,320]]){
   room.frame(2,.01,0,0,w,h)
   room.scene.updateMatrixWorld()
   room.scene.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
   for(const p of room.plan.obstacles){
    const projected=new Vector3(p.x,1,p.z).project(room.camera)
    assert.ok(Math.abs(projected.x)<1&&Math.abs(projected.y)<1)
   }
  }
  room.dispose()
  assert.equal(owner.root.parent,outside)
  assert.deepEqual(owner.root.position.toArray(),[12,2,5])
  assert.equal(owner.root.rotation.y,1.1)
  assert.equal(actor.root.parent,null)
 }
})
