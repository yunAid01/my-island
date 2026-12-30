import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {woodland} from '../../src/render/plants/woodland.ts'
import {sceneryPass} from '../../src/render/draw/scenery-pass.ts'
import {rise,span} from '../../src/world/harbor/harbor.ts'

test('the atlas keeps every tree with a lighter silhouette and restores the walking view',()=>{
 const scene=new T.Scene(),home=new T.Scene()
 scene.add(home);home.scale.set(span,rise,span)
 const trees=woodland(home).children.filter(m=>m.count&&m.getObjectByName('distant-tree')),pack=sceneryPass(scene)
 const map=new T.OrthographicCamera(-320,320,320,-320,.1,800)
 map.position.set(0,320,1);map.lookAt(0,0,0)
 const counts=trees.map(m=>m.count)
 pack(map,()=>trees.forEach((m,i)=>{
  const far=m.getObjectByName('distant-tree')
  assert.equal(m.count,0)
  assert.equal(far.count,counts[i])
  assert.ok(far.geometry.index.count<m.geometry.index.count*.62,m.name)
  assert.equal(far.castShadow,true)
 }))
 const near=new T.PerspectiveCamera(60,1,.1,250)
 near.position.set(43,12,85);near.lookAt(43,3,66)
 pack(near,()=>assert.ok(trees.some(m=>m.count>0)))
 trees.forEach((m,i)=>{
  assert.equal(m.count,counts[i])
  assert.equal(m.getObjectByName('distant-tree').visible,false)
 })
})
