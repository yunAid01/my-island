import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {pier} from '../../src/render/sea/pier.ts'
import {ids,names} from '../../src/world/land/terrain.ts'
test('the named cloth on each pier moves independently of its fixed edge',()=>{
 for(const [i,id] of ids.entries()){
  const root=new Group(),update=pier(root,id,0)
  const cloth=root.getObjectByName(names[i])
  const pos=cloth.geometry.attributes.position
  update(0)
  const end=pos.getZ(0)
  update(1.2)
  assert.notEqual(pos.getZ(0),end)
  assert.equal(pos.getZ(28),0)
 }
})
