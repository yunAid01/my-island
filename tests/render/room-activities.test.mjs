import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {housePlan} from '../../src/world/house-plan.ts'
import {roomLayout} from '../../src/render/room-layout.ts'
import {roomActivities} from '../../src/render/room-activities.ts'
import {friend} from '../../src/render/friends.ts'

test('nap returns to the same walking spot, reading and sipping release their props',()=>{
 const scene=new Scene(),actor=friend(scene,false),plan=housePlan(3),layout=roomLayout(plan)
 scene.add(layout.root)
 const act=roomActivities(scene),p=actor.root.position
 const tick=n=>{for(let i=0;i<n;i++){
  act.update(.05,false)
  actor.animate(i*.05,0,false)
  act.pose()
  actor.snack(act.sip())
 }}
 p.set(plan.bed.x,0,plan.bed.z+2.65)
 const start=p.clone()
 act.start('bed',actor.root,layout)
 tick(24)
 assert.ok(act.sleeping())
 const head=actor.root.getObjectByName('portrait-head').getWorldPosition(new Vector3())
 assert.ok(Math.abs(head.x-plan.bed.x)<.01&&Math.abs(head.z-(plan.bed.z-1.3))<.2&&head.y>1.5)
 act.stop()
 tick(24)
 assert.ok(!act.busy()&&p.distanceTo(start)<.001)
 act.start('books',actor.root,layout)
 tick(10)
 assert.ok(scene.getObjectByName('reading-book').visible)
 act.update(.05,true)
 assert.ok(!act.busy()&&!scene.getObjectByName('reading-book').visible)
 act.start('tea',actor.root,layout)
 tick(24)
 assert.ok(!layout.cup.visible&&scene.getObjectByName('serving-tea').visible)
 assert.ok(scene.getObjectByName('snack-sleeve-1').parent.visible)
 assert.equal(scene.getObjectByName('serving-tea').userData.teaColor,0xffbc47)
 tick(75)
 assert.ok(!act.busy()&&layout.cup.visible)
 assert.equal(scene.getObjectByName('serving-tea').visible,false)
})

test('drawer slides out and closing the fireplace extinguishes the glow as well as the flames',()=>{
 const l=roomLayout(housePlan(3))
 const at=l.drawer.position.z
 l.animate(1,.5,true,false)
 assert.ok(l.drawer.position.z>at+.3)
 assert.ok(!l.root.getObjectByName('hearth-glow').visible&&!l.root.getObjectByName('hearth-fire').visible)
 l.animate(2,.5,false,true)
 assert.ok(Math.abs(l.drawer.position.z-at)<.01)
 assert.ok(l.root.getObjectByName('hearth-glow').visible)
})
