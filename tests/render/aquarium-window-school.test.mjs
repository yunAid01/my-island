import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {aquariumFront} from '../../src/render/harbor-town/aquarium-front.ts'
import {tickAquariumWindows,windowBounds} from '../../src/render/harbor-town/aquarium-window-school.ts'

test('the actual exterior facade has two recessed transparent display windows and its existing sign',()=>{
 const root=new T.Group();aquariumFront(root)
 const glass=root.children.filter(o=>o.name==='aquarium-window-glass'),back=root.children.filter(o=>o.name==='aquarium-window-back')
 assert.equal(glass.length,2);assert.equal(back.length,2);assert.ok(root.getObjectByName('aquarium-sign'))
 assert.ok(glass.every(g=>g.material.transparent&&!g.material.depthWrite&&g.position.z===windowBounds.front))
 assert.ok(back.every(g=>Math.abs(g.position.z-windowBounds.back)<.001))
 const school=root.getObjectByName('aquarium-showcase-live');assert.equal(school.visible,false);assert.equal(school.children.length,0)
 tickAquariumWindows(root,0,true);assert.ok(school.visible&&school.children.length>2)
 assert.ok(school.children.every(o=>o instanceof T.InstancedMesh&&o.count===6))
 const first=school.children[0],before=first.instanceMatrix.array.slice();tickAquariumWindows(root,.5,true)
 assert.notDeepEqual(first.instanceMatrix.array,before)
 const current=first.instanceMatrix.array.slice();tickAquariumWindows(root,1,false)
 assert.equal(school.visible,false);assert.deepEqual(first.instanceMatrix.array,current)
})

test('animated 3D fish and articulated fins stay within both window volumes, including turns',()=>{
 const root=new T.Group();aquariumFront(root);const school=root.getObjectByName('aquarium-showcase-live')
 const matrix=new T.Matrix4(),box=new T.Box3()
 for(let t=0;t<24;t+=.45){
  tickAquariumWindows(root,t,true)
  for(const mesh of school.children){
   mesh.geometry.computeBoundingBox()
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix);box.copy(mesh.geometry.boundingBox).applyMatrix4(matrix)
    const x=(box.min.x+box.max.x)/2,side=Math.sign(x)
    assert.ok(box.min.x>side*7.45-windowBounds.halfWidth&&box.max.x<side*7.45+windowBounds.halfWidth,`x ${t} ${box.min.x} ${box.max.x}`)
    assert.ok(box.min.y>windowBounds.bottom&&box.max.y<windowBounds.top,`y ${t} ${box.min.y} ${box.max.y}`)
    assert.ok(box.min.z>windowBounds.back&&box.max.z<windowBounds.front,`z ${t} ${box.min.z} ${box.max.z}`)
   }
  }
 }
})