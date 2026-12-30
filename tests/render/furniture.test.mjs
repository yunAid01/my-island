import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {furnishings} from '../../src/world/furniture/furniture.ts'
import {isRug} from '../../src/world/furniture/furniture-sets.ts'
import {furnitureModel,indoorPieces} from '../../src/render/furniture/furniture.ts'
import {islandSets} from '../../src/render/furniture-sets/index.ts'
await islandSets

test('every preview fits the same footprint as its full-size room model, which can move, rotate and return to storage',()=>{
 const room=new T.Group(),draw=indoorPieces(room)
 for(const [i,item] of furnishings.entries()){
  const model=furnitureModel(new T.Scene(),i)
  const box=new T.Box3().setFromObject(model)
  const height=isRug(i)?box.max.y>.02&&box.max.y<.08:box.max.y>.38
  assert.ok(height&&Math.abs(box.min.y)<.06,item.name+' meets the floor')
  assert.ok(Math.max(box.max.x,-box.min.x)<=item.w/2+.025,item.name+' width')
  assert.ok(Math.max(box.max.z,-box.min.z)<=item.d/2+.025,item.name+' depth')
  draw([{index:i,x:1,z:2,turn:1}],i)
  const part=room.getObjectByName(model.name)
  assert.ok(part.visible)
  assert.equal(part.position.x,1)
  assert.equal(part.rotation.y,Math.PI/2)
  draw([])
  assert.equal(part.visible,false)
 }
})
