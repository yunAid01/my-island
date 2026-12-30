import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {weather} from '../../src/render/sky/weather.ts'
import {weatherClock} from '../../src/world/sky/island-weather.ts'
test('drifting sand follows the shared gust, rests out of sight, and reuses its GPU data',()=>{
 const land=new Group(),tick=weather(land,'desert',42)
 const sheet=land.getObjectByName('dune-wind')
 assert.ok(sheet)
 assert.ok(land.children.length<=3)
 tick(2)
 assert.ok(sheet.visible)
 const mesh=sheet.geometry,noise=sheet.material.uniforms.grain.value
 const strength=sheet.material.uniforms.strength.value
 assert.ok(strength>0)
 tick(9)
 assert.ok(!land.children.some(o=>o.visible))
 tick(weatherClock+2)
 assert.equal(sheet.material.uniforms.strength.value,strength)
 assert.equal(sheet.geometry,mesh)
 let released=false
 noise.addEventListener('dispose',()=>released=true)
 sheet.material.dispose()
 assert.ok(released)
})
test('quake ends cleanly and lava particles are dormant between events',()=>{
 const stage=new Group(),tick=weather(stage,'lava',1)
 tick(2)
 assert.ok(stage.children[0].visible)
 tick(133)
 assert.equal(stage.position.x,0)
 assert.ok(!stage.children[0].visible)
})
