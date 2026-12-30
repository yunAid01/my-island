import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {photoTripod,photoFrame} from '../../src/render/icons/photo-props.ts'
test('camera tripod and frame are grounded, visible in model bounds and real geometry',()=>{
 for(const root of [photoTripod(),photoFrame().root]){
  const box=new T.Box3().setFromObject(root),size=box.getSize(new T.Vector3())
  assert.ok(box.min.y>-.02&&box.min.y<.08)
  assert.ok(size.y>1&&size.y<2.3)
  let meshes=0;root.traverse(o=>{if(o.isMesh){assert.ok(o.geometry.attributes.position.count>0);meshes++}})
  assert.ok(meshes>=5)
 }
})
