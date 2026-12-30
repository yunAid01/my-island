import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {retailMerchandise} from '../../src/render/shops/retail-merchandise.ts'

test('handmade shop props are grounded in their authored booth and baked into four finish batches',()=>{
 for(const [kind,w] of [['cafe',1.95],['furniture',2.75]]){
  const root=retailMerchandise(kind,w)
  const b=new T.Box3().setFromObject(root,true)
  assert.ok(b.min.y>=-.001)
  assert.ok(b.max.y<2.81)
  assert.ok(b.min.z>=-1.4&&b.max.z<=1.1)
  assert.ok(Math.abs(b.min.x)<w+.12&&Math.abs(b.max.x)<w+.12)
  assert.ok(root.children.length<=4)
  const count=root.children.reduce((n,m)=>n+m.geometry.getAttribute('position').count/3,0)
  assert.ok(count<7000,kind+' '+count+' triangles')
  assert.equal(new Set(root.children.map(m=>m.material.roughness)).size,root.children.length)
 }
})
