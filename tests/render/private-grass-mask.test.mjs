import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,InstancedMesh,BoxGeometry,MeshBasicMaterial,Matrix4} from 'three'
import {privateGrassMask} from '../../src/render/land/private-grass-mask.ts'
test('private grass mask hides only decorative home tufts in tilled cells and restores them exactly',()=>{
 const scene=new Group(),root=new Group();root.name='wild-grass';scene.add(root)
 const mesh=new InstancedMesh(new BoxGeometry(),new MeshBasicMaterial(),3);root.add(mesh)
 const origins=[new Matrix4().makeTranslation(10,1,12),new Matrix4().makeRotationY(1).setPosition(11,2,12),new Matrix4().makeTranslation(14,1,12)]
 origins.forEach((m,i)=>mesh.setMatrixAt(i,m))
 const read=i=>{const m=new Matrix4();mesh.getMatrixAt(i,m);return m}
 const original=read(1),mask=privateGrassMask(scene)
 mask([{region:'amazon',seed:0,x:10,z:12}]);assert.equal(read(0).elements[13],1)
 mask([{region:'home',seed:0,x:10,z:12}]);assert.equal(read(0).elements[13],-1000);assert.equal(read(1).elements[13],-1000)
 assert(read(2).equals(origins[2]))
 const version=mesh.instanceMatrix.version
 mask([{region:'home',seed:0,x:10,z:12,crop:3}]);assert.equal(mesh.instanceMatrix.version,version)
 mask([]);assert(read(0).equals(origins[0]));assert(read(1).equals(original))
})
