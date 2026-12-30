import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3} from 'three'
import {islandFolk} from '../../../src/render/people/island-folk.ts'
import {townsfolk} from '../../../src/render/residents/townsfolk/townsfolk.ts'
import {ids} from '../../../src/world/land/terrain.ts'
import {settle} from '../../../src/world/talk/community.ts'
test('every island resident is a person of their own, under the name they always had',()=>{
 const isles=ids.filter(id=>id!=='home'),looks=new Set()
 for(const id of isles)for(let i=0;i<4;i++){
  const model=new Group(),perform=islandFolk(model,id,i)??townsfolk(model,id,i)
  assert.ok(perform,id+i)
  assert.equal(model.userData.folk,settle(id,0).residents[i].name)
  for(let k=0;k<30;k++)perform(2+k*.04,0,0,0,0,false,0,()=>0,0)
  let corners=[],faces=0
  model.traverse(o=>{if(o.isMesh){corners.push(o.geometry.attributes.position.array.join());faces+=o.geometry.index?.count/3||0}})
  looks.add(corners.join('|'))
  const bounds=new Box3().setFromObject(model)
  assert.ok(Math.abs(bounds.min.y)<.12,model.name+' '+bounds.min.y)
  assert.ok(bounds.max.y>1.45&&bounds.max.y<3.6,model.name)
  assert.ok(faces<24000,model.name+' '+faces)
 }
 assert.equal(looks.size,isles.length*4)
})
