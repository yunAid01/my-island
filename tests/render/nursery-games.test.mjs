import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {nursery} from '../../src/render/homes/nursery.ts'
import {yardCenter} from '../../src/world/homes/boksul-yard.ts'
import {courseAt} from '../../src/world/homes/nursery-course.ts'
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

test('the snow rider dismounts and pulls the runners by a taut line',()=>{
 const home=new Scene(),game=nursery(home,42)
 const near=new Vector3(yardCenter.x,0,yardCenter.z)
 const pupil=home.getObjectByName('classmate-0'),sled=home.getObjectByName('nursery-sled')
 const rope=home.getObjectByName('nursery-towline')
 assert.ok(rope)
 let towed=false,parked=false,reboarded=false
 for(let i=0;i<400;i++){
  game.tick(i/24,near)
  if(rope.visible){
   assert.ok(pupil.position.z<sled.position.z&&rope.scale.y>.12)
   towed=true
  }
  if(Math.abs(pupil.position.x-sled.position.x)>.47)parked=true
  if(towed&&pupil.position.y>sled.position.y+.15&&sled.position.z< -2)reboarded=true
 }
 assert.ok(towed&&parked&&reboarded)
})
