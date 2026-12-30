import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {landscape} from '../../src/render/land/land.ts'
import {skyGarden} from '../../src/render/sky/sky.ts'
test('clouds drift independently and all three falls share the scene clock',()=>{
 const root=new Group()
 const drift=landscape(root,'sky',1)
 const flow=skyGarden(root,1)
 drift(3)
 flow(3)
 const [sea,cloud]=root.children
 assert.ok(cloud.isInstancedMesh)
 assert.notEqual(cloud.position.x,sea.position.x)
 const falls=root.children.filter(o=>o.material?.uniforms?.time)
 assert.equal(falls.length,3)
 assert.ok(falls.every(o=>o.material.uniforms.time.value===3))
})
