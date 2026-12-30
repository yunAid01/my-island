import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Scene} from 'three'
import {bumper} from '../../src/render/vehicles/bumper.ts'
import {friend} from '../../src/render/people/friends.ts'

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

import {Vector3} from 'three'
test('co-op seats follow the same host, local marker and dashboard follow the assigned seat',()=>{
 const a=new Group(),b=new Group()
 b.position.z=-5
 const h=bumper(a),g=bumper(b)
 const pilots=Array.from({length:4},()=>friend(new Scene(),false))
 h.start(pilots[0],[pilots[1]])
 g.start(pilots[3],[pilots[2]],1)
 const cars=b.getObjectsByProperty('name','bumper-car')
 assert.ok(cars[1].getObjectById(pilots[3].root.id))
 assert.ok(cars[0].getObjectById(pilots[2].root.id))
 assert.equal(b.getObjectsByProperty('name','bumper-bot').filter(c=>c.visible).length,2)
 for(let i=0;i<90;i++){
  g.step(1/60,-1,0,i===1,[h.packet(),undefined])
  h.step(1/60,1,0,false,[undefined,g.packet()])
 }
 assert.ok(g.packet().boost===1)
 assert.ok(cars[1].position.x<3)
 const eye=new Vector3(),look=new Vector3()
 g.camera(1,eye,look)
 const pos=cars[1].getWorldPosition(new Vector3())
 assert.ok(eye.distanceTo(pos)<2)
 assert.ok(!pilots[3].root.visible&&pilots[2].root.visible)
 assert.ok(look.distanceTo(eye)>2)
 g.camera(2,eye,look)
 assert.ok(pilots[3].root.visible&&eye.distanceTo(pos)>4)
 const prev=eye.clone();g.camera(0,eye,look)
 assert.ok(eye.equals(prev))
 h.stop();g.stop()
 assert.ok(pilots.every(p=>!p.root.parent&&p.root.visible))
 assert.equal(h.packet(),undefined)
 assert.equal(b.getObjectsByProperty('name','bumper-bot').filter(c=>c.visible).length,3)
})
