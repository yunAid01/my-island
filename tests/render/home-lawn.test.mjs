import test from 'node:test'
import assert from 'node:assert/strict'
import {surface} from '../../src/render/parts/surface.ts'

const compile=id=>{
 const {mat}=surface(id)
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'}
 mat.onBeforeCompile(shader)
 return shader.fragmentShader
}

test('the home lawn is shaded with soft patches and blades instead of stamped diamonds',()=>{
 const home=compile('home')
 assert.match(home,/float lawnNoise\(vec2/)
 assert.match(home,/meadow/)
 assert.match(home,/blades/)
 assert.doesNotMatch(home,/float mark=/,'no grid of diamond marks on the lawn')
 // Grass detail only: beaches and cliff strata keep their own shading.
 assert.match(home,/float lawn=/)
 assert.match(home,/cliff=/)
})
test('other islands keep their existing ground marks',()=>{
 for(const id of ['ice','lava','desert','moon'])assert.match(compile(id),/float mark=/,id)
})
