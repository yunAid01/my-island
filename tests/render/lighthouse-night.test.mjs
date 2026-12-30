import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {seascape} from '../../src/render/highland/seascape.ts'
import {duskLevel,windowGlow} from '../../src/render/parts/window-glow.ts'

test('lookout darkness and reflection are confined to the existing local seascape and clear on exit',t=>{
 const old=duskLevel.value;t.after(()=>windowGlow(old))
 const home=new T.Group(),another=new T.Group()
 const view=seascape(home),other=seascape(another)
 const root=home.getObjectByName('seascape'),elsewhere=another.getObjectByName('seascape')
 assert.equal(root.visible,false);assert.equal(elsewhere.visible,false)
 windowGlow(1);view(4,1,2)
 assert.equal(root.visible,true);assert.equal(elsewhere.visible,false)
 assert.equal(root.children.length,2)
 const [sky,water]=root.children
 assert.equal(water.material.blending,T.CustomBlending)
 assert.equal(water.material.blendSrc,T.OneFactor)
 assert.equal(water.material.blendDst,T.OneMinusSrcAlphaFactor)
 for(const m of [sky.material,water.material]){
  assert.equal(m.uniforms.night,duskLevel)
  assert.equal(m.uniforms.show.value,1)
  assert.match(m.fragmentShader,/smoothstep\(\.75,1\.,night\)/)
  assert.equal(m.depthWrite,false)
 }
 view(5,0,2);assert.equal(root.visible,false)
 assert.equal(water.material.uniforms.show.value,0)
 other(5,.5,1);assert.equal(elsewhere.visible,true);assert.equal(root.visible,false)
})
