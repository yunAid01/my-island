import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3} from 'three'
import {siruModel} from '../../src/render/residents/visual/siru.ts'

test('Siru has two tapered upright ears, a projecting muzzle, and a curled plume',()=>{
 const {root,tick}=siruModel(new Scene())
 const face=root.getObjectByName('siru-face').geometry.attributes.position
 const p=new Vector3()
 for(const side of [-1,1]){
  let base=0,tip=0
  for(let i=0;i<face.count;i++){
   p.fromBufferAttribute(face,i)
   if(p.x*side>.14&&p.y>.39)base++
   if(p.x*side>.14&&p.y>.55)tip++
  }
  assert.ok(tip>0&&base>tip*2)
 }
 assert.ok(new Box3().setFromBufferAttribute(face).max.z>.54)
 const tail=root.getObjectByName('siru-plume').geometry
 tail.computeBoundingBox()
 assert.ok(tail.boundingBox.getSize(p).x>.52)
 for(let i=0;i<32;i++){
  tick(i/8,1,true)
  assert.ok(new Box3().setFromObject(root,true).min.y>=-.055)
 }
})
