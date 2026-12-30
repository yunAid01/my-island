import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {parkIsland} from '../../src/render/park/park-island.ts'
import {parkShoreDepth} from '../../src/render/park/park-sea.ts'

test('the park sea is an animated water surface that deepens offshore and foams at the tideline',()=>{
 const scene=new Scene(),park=parkIsland(scene)
 const sea=scene.getObjectByName('park-sea')
 assert.ok(sea.material.uniforms?.time,'sea uses a timed water shader')
 assert.ok(sea.material.fog,'sea still fades into the park fog')
 park.tick(3.5)
 assert.equal(sea.material.uniforms.time.value,3.5)
 const depth=sea.geometry.getAttribute('depthAt')
 assert.equal(depth.count,sea.geometry.getAttribute('position').count)
 assert.ok(parkShoreDepth(0,-28)<0,'island interior is above water')
 assert.ok(parkShoreDepth(74,-28)>=0&&parkShoreDepth(74,-28)<parkShoreDepth(120,-28),'water deepens away from the beach')
 assert.ok(parkShoreDepth(0,40)<parkShoreDepth(0,100))
})
