import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3} from 'three'
import {walker} from '../../src/render/walker.ts'

test('each new pet rests on the ground and alternates feet',()=>{
 for(const kind of ['tiger','pajamas','curl','wawa']){
  const pet=walker(new Scene(),kind)
  pet.move(0,0,.03)
  const box=new Box3().setFromObject(pet.root,true)
  assert.ok(Math.abs(box.min.y)<.02&&box.max.y<1.55)
  pet.move(.1,.1,.03)
  assert.notEqual(pet.root.getObjectByName('left').position.y,pet.root.getObjectByName('right').position.y)
 }
})
