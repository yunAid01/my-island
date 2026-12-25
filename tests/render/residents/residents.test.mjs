import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3} from 'three'
import {resident} from '../../../src/render/residents/visual/residents.ts'
import {ids} from '../../../src/world/terrain.ts'
test('neighbors have individual Blender skulls and planted soles',()=>{
 const skulls=new Set(),species=new Set()
 for(const id of ids)for(let i=0;i<4;i++){
  const model=new Group()
  resident(model,id,i)
  const skull=model.getObjectByName('skull')
  assert.ok(skull)
  skulls.add(skull.geometry.attributes.position.array.join(','))
  species.add(model.name)
  const bounds=new Box3().setFromObject(model)
  assert.ok(Math.abs(bounds.min.y)<.011,model.name)
  assert.ok(bounds.max.y>1.45&&bounds.max.y<3.6,model.name)
 }
 assert.equal(skulls.size,ids.length*4)
 assert.equal(species.size,ids.length*4)
})
