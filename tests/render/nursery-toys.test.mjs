import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {nurseryToys} from '../../src/render/homes/nursery-toys.ts'
test('sled, hill and gym are each a single baked mesh',()=>{
 const yard=new Group(),{sled}=nurseryToys(yard)
 assert.ok(sled.parent===yard)
 for(const name of ['snow-hill','jungle-gym','runners']){
  const mesh=yard.getObjectByName('nursery-'+name)
  assert.ok(mesh?.isMesh&&mesh.geometry.attributes.color)
  const b=new Box3().setFromObject(mesh)
  assert.ok(Number.isFinite(b.min.x+b.min.y+b.min.z+b.max.x+b.max.y+b.max.z))
  if(name!=='runners')assert.ok(b.max.y>1.4&&b.max.z-b.min.z>=5)
 }
})
