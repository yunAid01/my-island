import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3} from 'three'
import {ids} from '../../src/world/land/terrain.ts'
import {portStall} from '../../src/render/shops/port-stall.ts'
test('one distinct stall per island, leaving both walking lanes open',()=>{
 const layouts=new Set()
 for(const id of ids){
  const g=new Group()
  portStall(g,id,0)
  assert.equal(g.children.length,1)
  const box=new Box3().setFromObject(g,true)
  assert.ok(box.min.x>1.53,id)
  const parts=[]
  g.traverse(o=>{if(o.isMesh)parts.push([...o.position.toArray(),...o.scale.toArray()])})
  layouts.add(JSON.stringify(parts))
 }
 assert.equal(layouts.size,ids.length)
})
