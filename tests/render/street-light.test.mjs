import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {streetLamps} from '../../src/world/high-street.ts'
import {streetLamp} from '../../src/render/street-light.ts'
const time=h=>(h-9)*3600000
test('warm street lamps fade together; only a single light follows the walker',()=>{
 const scene=new Scene(),tick=streetLamp(scene)
 const pools=[],lights=[]
 scene.traverse(o=>{if(o.name==='street-glow')pools.push(o);if(o.isPointLight)lights.push(o)})
 assert.equal(pools.length,streetLamps.length)
 assert.equal(lights.length,1)
 const light=lights[0],initial=light.parent
 tick(time(0),streetLamps.at(-1))
 assert.ok(light.visible&&light.intensity>0)
 assert.notEqual(light.parent,initial)
 assert.ok(pools.every(o=>o.material===pools[0].material))
 assert.equal(pools[0].material.uniforms.level.value,1)
 tick(time(12))
 assert.equal(light.intensity,0)
 assert.equal(pools[0].material.uniforms.level.value,0)
})