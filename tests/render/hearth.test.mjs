import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {fireFx} from '../../src/render/homes/hearth.ts'

test('two braziers flicker independently, reuse meshes, and go dark on expiry',()=>{
 const a=new Group(),b=new Group()
 fireFx(a,0,false)
 assert.equal(a.children.length,0)
 fireFx(a,1,true);fireFx(b,1,true)
 const glow=a.getObjectByName('hearth-light'),embers=a.getObjectByName('hearth-sparks')
 const tongues=a.getObjectByName('hearth-flames'),matrices=Array.from(tongues.instanceMatrix.array)
 const initial=glow.intensity,particles=Array.from(embers.instanceMatrix.array)
 assert.ok(initial>0&&glow.distance<5)
 assert.equal(tongues.geometry,b.getObjectByName('hearth-flames').geometry)
 fireFx(a,1.25,true)
 assert.notEqual(initial,glow.intensity)
 assert.notDeepEqual(matrices,Array.from(tongues.instanceMatrix.array))
 assert.notDeepEqual(particles,Array.from(embers.instanceMatrix.array))
 fireFx(a,2,false)
 assert.equal(a.children[0].visible,false)
 assert.equal(b.children[0].visible,true)
 fireFx(a,3,true)
 assert.equal(a.children.length,1)
 assert.equal(a.getObjectByName('hearth-light'),glow)
 assert.equal(a.children[0].visible,true)
})
