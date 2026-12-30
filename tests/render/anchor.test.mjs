import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {group,oval,batch} from '../../src/render/pets/toys.ts'
test('changing islands does not bake parent scaling into scenery twice',()=>{
 const island=new Group()
 island.scale.set(2,1.4,2)
 island.rotation.y=1.21
 const root=group(island,1,2,-3)
 const tree=oval(root,0x884422,7,3,-2,1)
 const expected=tree.getWorldPosition(new Vector3())
 batch(root)
 island.updateMatrixWorld(true)
 const matrix=new Matrix4()
 root.children[0].getMatrixAt(0,matrix)
 const actual=new Vector3().setFromMatrixPosition(matrix.premultiply(root.children[0].matrixWorld))
 assert.ok(expected.distanceTo(actual)<1e-5)
})
