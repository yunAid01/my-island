import {Box3,Raycaster,Scene} from 'three'
import {ride} from '../../src/render/vehicles/ride.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {ids} from '../../src/world/land/terrain.ts'
import {seats} from '../../src/world/park/riding.ts'
import {mountPose,ridingLimbs,hinge} from '../../src/render/people/rider.ts'
test('pelvis, grips and boots stay on the rotated vehicle with independent body lean',()=>{
 for(const id of ids.slice(1))for(const index of [0,1]){
  const actor=new Group(),base=new Group()
  base.position.set(23.43,-5,67)
  const limbs=ridingLimbs(actor,false)
  const {x,y}=seats(id)[index]
  for(const bank of [-.25,0,.25]){
   base.rotation.set(bank,1.14,.17,'YXZ')
   limbs.pose(mountPose(actor,base,id,index,{pitch:.2,roll:.3*bank}))
   const world=(x0,y0,z0)=>base.localToWorld(new Vector3(x0,y0,z0))
   assert.ok(actor.localToWorld(new Vector3(0,.4,0)).distanceTo(world(x,y,0))<1e-6)
   for(const s of [-1,1]){
    const offset=s<0?0:6
    assert.ok(limbs.rig.children[offset+2].getWorldPosition(new Vector3()).distanceTo(world(x+.472,y+.326,-s*.37))<1e-6)
    assert.ok(limbs.rig.children[offset+5].getWorldPosition(new Vector3()).distanceTo(world(x+.339,y-.244,-s*.42))<1e-6)
   }
  }
 }
})
test('two-link bend preserves the length of both segments',()=>{
 const a=new Vector3(),b=new Vector3(.12,-.14,.41)
 const joint=hinge(a,b,new Vector3(0,-1,0),.284)
 for(const p of [a,b])assert.ok(Math.abs(joint.distanceTo(p)-.284)<1e-6)
})

test('both seat supports overlap the mount surface and the cushion',()=>{
 for(const id of ids.slice(1)){
  const {root}=ride(new Scene(),id)
  root.updateMatrixWorld(true)
  const supports=root.children.filter(child=>child.name==='seat')
  assert.equal(supports.length,2)
  for(const saddle of supports){
   const {x,y}=saddle.position
   const ray=new Raycaster(new Vector3(x,y,0),new Vector3(0,-1,0))
   const hit=ray.intersectObjects(root.children.filter(c=>c.name!=='seat'),true)[0]
   assert.ok(hit,id)
   const support=new Box3().setFromObject(saddle.getObjectByName('support'))
   const cushion=new Box3().setFromObject(saddle.children[0])
   assert.ok(support.min.y<=hit.point.y && support.intersectsBox(cushion),id)
  }
 }
})
