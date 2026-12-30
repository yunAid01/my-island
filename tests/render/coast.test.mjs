import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {landscape} from '../../src/render/land/land.ts'
test('coastal water reaches well outside the rotating camera',()=>{
 const root=new Group()
 landscape(root,'home',0)
 const surface=root.children.find(m=>m.material.isShaderMaterial)
 surface.geometry.computeBoundingBox()
 assert.ok(surface.geometry.boundingBox.max.x>=90)
 assert.ok(surface.geometry.boundingBox.min.z<=-90)
})
test('the sky has no solid terrain wall dropping to sea level',()=>{
 const root=new Group()
 landscape(root,'sky',0)
 assert.equal(root.children.filter(m=>m.material.isMeshStandardMaterial).length,0)
})
