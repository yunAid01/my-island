import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {span,rise} from '../../src/world/harbor/harbor.ts'
import {yardCell} from '../../src/world/homes/yard.ts'
import {yardBorder} from '../../src/render/homes/yard-border.ts'
test('the grass edge and daisies leave a clear grid and an open door',()=>{
 const home=new T.Scene()
 home.scale.set(span,rise,span)
 yardBorder(home)
 home.updateMatrixWorld()
 let n=0
 home.traverse(item=>{
  if(!item.isInstancedMesh)return
  const m=new T.Matrix4()
  item.geometry.computeBoundingBox()
  for(let i=0;i<item.count;i++){
   n++
   item.getMatrixAt(i,m)
   const b=item.geometry.boundingBox.clone().applyMatrix4(m.premultiply(item.matrixWorld))
   const {x,z}=yardCell(b.max.x>0?1:0,4,1.5)
   assert.ok(b.max.x<x-8.1||b.min.x>x+8.1||b.max.z<z-3.6||b.min.z>z+3.6)
   assert.ok(b.max.x<x-1.25||b.min.x>x+1.25)
  }
 })
 assert.ok(n>40)
})
