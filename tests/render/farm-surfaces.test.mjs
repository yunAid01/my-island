import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {furrow} from '../../src/render/farm-surfaces.ts'
import {bed} from '../../src/render/crops.ts'
test('planted furrows have recessed seed sites, invariant seam profiles and a bounded shared mesh',()=>{
 const root=new Group()
 const a=furrow(root,0x995c39,0,0,0,.77,.115,2.24)
 const b=furrow(root,0x995c39,0,0,3,.77,.115,2.24)
 const seam=furrow(root,0x995c39,0,0,1.5,.77,.115,.7,false)
 assert.equal(a.geometry,b.geometry)
 assert.equal(a.material,b.material)
 assert.equal(a.material.vertexColors,true)
 const pos=a.geometry.attributes.position,mid=12*9+4
 assert(pos.getY(mid)<pos.getY(mid+3*9))
 for(let x=0;x<=8;x++){
  assert(Math.abs(pos.getY(x)-pos.getY(216+x))<.0001)
  assert(Math.abs(pos.getY(x)-seam.geometry.attributes.position.getY(x))<.0001)
 }
 assert(a.geometry.index.count/3<400)
 assert(seam.geometry.index.count/3<=32)
 for(const mesh of [a,seam]){
  mesh.geometry.computeBoundingBox()
  assert(mesh.geometry.boundingBox.max.y<=.55)
  assert(mesh.geometry.boundingBox.max.x<=.5)
 }
})
test('seed and early crop poses stay rooted at the original six planting positions',()=>{
 const root=new Group(),frame=new Group()
 const tick=bed(root,frame,0,0,0)
 tick(0,0,0)
 const shoots=root.getObjectByName('shoots')
 const seed=shoots.children.find(m=>m.geometry.name==='fruit-seed')
 assert.equal(seed.count,6)
 tick(1,0,1);tick(1,0,2)
 const grown=root.getObjectByName('crop-0-stage-1').getObjectByName('shoots')
 assert(grown.children.some(m=>m.geometry.type==='CylinderGeometry'&&m.count===6))
})
