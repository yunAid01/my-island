import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {mount} from '../../src/render/wildlife/mount.ts'
import {passengerRig} from '../../src/render/vehicles/carpool.ts'
import {capacity} from '../../src/world/vehicles/carpool.ts'

test('seats follow the driver in local space and restore walking poses at the end of a ride',()=>{
 const scene=new Scene(),actors=[0,1,2,3].map(i=>friend(scene,!!(i%2)))
 const drive=mount(actors[0])
 const riders=actors.slice(1).map(passengerRig)
 for(const kind of ['bike','motorbike','car','tank','dragon']){
  const driver=actors[0].root
  driver.position.set(10,2,-9);driver.rotation.y=1.54
  drive(kind,1,.1)
  const positions=[driver.getObjectByName('portrait-head').getWorldPosition(new Vector3())]
  for(let i=0;i<capacity(kind)-1;i++){
   const actor=actors[i+1],rig=riders[i],root=actor.root
   actor.animate(1,0,false)
   rig.sit(driver,kind,i,1)
   assert.ok(root.getObjectByName('riding-limbs').visible)
   assert.ok(root.position.equals(driver.position))
   const head=root.getObjectByName('portrait-head').getWorldPosition(new Vector3())
   assert.ok(positions.every(p=>p.distanceTo(head)>1.05))
   positions.push(head)
   assert.equal(root.parent,scene)
   assert.equal(root.rotation.y,driver.rotation.y)
   assert.ok(root.getObjectByName('carpool-seat').visible)
   rig.release()
   actor.animate(2,0,false)
   assert.equal(root.getObjectByName('carpool-seat').visible,false)
   assert.equal(root.getObjectByName('riding-limbs').visible,false)
   assert.deepEqual(root.getObjectByName('portrait-body').scale.toArray(),[1,1,1])
  }
 }
})
