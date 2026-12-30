import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Color,Group,Scene,Vector3} from 'three'
import {landscape} from '../../src/render/land/land.ts'
import {daylight,contactShade} from '../../src/render/sky/daylight.ts'
import {ids} from '../../src/world/land/terrain.ts'

const kst=h=>Date.UTC(2026,11,21,h-9)
test('real Korean time tints outdoor light, horizon and water even on the first frame',()=>{
 const scene=new Scene(),home=new Group(),p=new Vector3(3,0,-9)
 scene.background=new Color(0x96e3ec)
 const {sun,update}=daylight(scene,1024)
 scene.add(home)
 landscape(home,'home',1)
 const water=home.children[1].material.uniforms
 update('home',p,false,0,kst(23))
 const night=sun.color.clone()
 assert.ok(night.b>night.r&&night.r>.1)
 assert.ok(scene.background.r<.1&&water.skyTint.value.b<.55)
 update('home',p,false,8,kst(6))
 assert.ok(sun.position.x>p.x)
 update('home',p,false,8,kst(18))
 assert.ok(sun.position.x<p.x)
 assert.ok(sun.color.r>sun.color.b*3&&scene.background.r>scene.background.b)
 assert.ok(water.skyGlow.value.r>water.skyGlow.value.b)
 update('home',p,false,8,kst(12))
 assert.equal(sun.color.getHex(),0xffedce)
 assert.equal(water.skyTint.value.getHex(),0xffffff)
 assert.equal(scene.background.getHex(),0x96e3ec)
 assert.ok(sun.target.position.distanceTo(p)<.06)
})

test('moon and deep preserve authored colors and an unclocked preview stays deterministic',()=>{
 for(const id of ['moon','deep']){
  const p=new Vector3(),{sun,update}=daylight(new Scene(),1024)
  update(id,p,true,9,kst(0))
  const midnight=sun.color.getHex()
  update(id,p,true,9,kst(18))
  assert.equal(sun.color.getHex(),midnight)
  update(id,p,true,9)
  assert.equal(sun.color.getHex(),midnight)
 }
})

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

test('midnight ambient is substantially dimmer than noon without changing daylight',()=>{
 const scene=new Scene(),{sun,update}=daylight(scene,1024),p=new Vector3()
 const sky=scene.children.find(x=>x.isHemisphereLight)
 update('home',p,true,9,kst(12))
 const dayKey=sun.intensity,dayAmbient=sky.intensity
 update('home',p,true,9,kst(23))
 assert.ok(sun.intensity<dayKey*.7)
 assert.ok(sky.intensity<dayAmbient*.8)
 update('home',p,true,9,kst(12))
 assert.ok(Math.abs(dayKey-sun.intensity)<1e-8)
 assert.ok(Math.abs(dayAmbient-sky.intensity)<1e-8)
})
