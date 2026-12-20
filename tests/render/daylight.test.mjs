import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,Vector3} from 'three'
import {daylight,contactShade} from '../../src/render/daylight.ts'
import {ids} from '../../src/world/terrain.ts'

test('shadow follows each island, stays stable at a standstill and returns to the overview',()=>{
 const {sun,update}=daylight(new Scene(),1024)
 const ray=sun.position.clone()
 const p=new Vector3(15,4,-39),colors=new Set()
 for(const id of ids){
  update(id,p,false,4)
  colors.add(sun.color.getHex())
  assert.ok(sun.target.position.distanceTo(p)<.06)
  assert.ok(sun.position.clone().sub(sun.target.position).distanceTo(ray)<1e-9)
  assert.equal(sun.shadow.camera.right,32)
 }
 assert.equal(colors.size,ids.length)
 update('home',new Vector3(.001,0,0),false,.01)
 assert.equal(sun.target.position.length(),0)
 update('home',p,true,.1)
 assert.equal(sun.target.position.length(),0)
 assert.equal(sun.shadow.camera.right,138)
})
test('contact shadows shrink on a jump and hide when mounted',()=>{
 const actor=new Group(),draw=contactShade(actor,1.6)
 const shade=actor.getObjectByName('contact-shade')
 draw()
 assert.equal(shade.scale.x,1.6)
 draw(1)
 assert.ok(shade.scale.x<1.6)
 draw(0,false)
 assert.equal(shade.visible,false)
})
