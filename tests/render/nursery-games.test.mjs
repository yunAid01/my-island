import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {nursery} from '../../src/render/nursery.ts'
import {yardCenter} from '../../src/world/boksul-yard.ts'
import {courseAt} from '../../src/world/nursery-course.ts'
test('three pupils ride, two play ball and a larger teacher joins them',()=>{
 const home=new Scene(),game=nursery(home)
 const near=new Vector3(yardCenter.x,0,yardCenter.z)
 game.call(10)
 game.tick(13,near)
 for(let i=0;i<6;i++){
  const actor=home.getObjectByName('classmate-'+i),p=courseAt(i,13,3)
  assert.ok(actor.position.distanceTo(new Vector3(p.x,p.y,p.z))<.001)
  assert.equal(actor.scale.x>1,i===5)
 }
 assert.ok(home.getObjectByName('class-ball'))
})
