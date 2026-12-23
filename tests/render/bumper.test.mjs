import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Scene} from 'three'
import {bumper} from '../../src/render/bumper.ts'
import {friend} from '../../src/render/friends.ts'

test('rink fits its footprint, mounts a real rider and releases them without duplicating cars',()=>{
 const outside=new Scene(),island=new Group(),actor=friend(outside,false)
 const game=bumper(island)
 game.idle(2)
 const bounds=new Box3().setFromObject(island,true)
 assert.ok(bounds.max.x<=8.501&&bounds.min.x>=-8.501&&bounds.max.z<=6.001&&bounds.min.z>=-6.001)
 const models=k=>island.getObjectsByProperty('name',k)
 for(const name of ['bumper-car','bumper-wheel','bumper-aerial','bumper-seat'])assert.equal(models(name).length,4)
 for(let i=0;i<2;i++){
  game.start(actor)
  const result=game.step(.1,0,-1,true)
  assert.equal(result.score,0)
  assert.equal(result.remaining,44.9)
  assert.ok(actor.root.getObjectByName('riding-limbs').visible)
  assert.ok(models('bumper-car')[0].getObjectById(actor.root.id))
  assert.ok(models('bumper-marker')[0].visible)
  assert.ok(game.step(45,1,0,false).done)
  game.stop()
  assert.equal(actor.root.parent,null)
  assert.deepEqual(actor.root.position.toArray(),[0,0,0])
  assert.deepEqual(actor.root.scale.toArray(),[1,1,1])
  assert.equal(actor.root.rotation.y,0)
  assert.equal(actor.root.getObjectByName('riding-limbs').visible,false)
  assert.equal(models('bumper-car').length,4)
  assert.equal(models('bumper-marker')[0].visible,false)
 }
})
