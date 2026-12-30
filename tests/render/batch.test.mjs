import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {batch,group} from '../../src/render/pets/toys.ts'
test('batching keeps the size and number of parts that were already instanced',()=>{
 const root=new T.Group(),rod=group(root,2,1,0),eyes=new T.InstancedMesh(new T.TorusGeometry(1,.2,4,8),new T.MeshBasicMaterial(),3)
 for(let i=0;i<3;i++)eyes.setMatrixAt(i,new T.Matrix4().makeScale(.03,.03,.03).setPosition(0,i,0))
 rod.add(eyes)
 const before=new T.Box3().setFromObject(root,true)
 batch(root)
 assert.equal(root.children.length,1);assert.equal(root.children[0].count,3)
 const after=new T.Box3().setFromObject(root,true)
 assert.ok(before.min.distanceTo(after.min)<1e-5&&before.max.distanceTo(after.max)<1e-5)
})
