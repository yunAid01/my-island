import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {furrow} from '../../../src/render/farming/farm-surfaces.ts'
import {bed} from '../../../src/render/farming/crops.ts'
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
 const root=new Group()
 const tick=bed(root,0,0,0)
 tick(0,0,0)
 const shoots=root.getObjectByName('shoots')
 const seed=shoots.children.find(m=>m.geometry.name==='fruit-seed')
 assert.equal(seed.count,6)
 tick(1,0,1);tick(1,0,2)
 const grown=root.getObjectByName('crop-0-stage-1').getObjectByName('shoots')
 assert(grown.children.some(m=>m.geometry.type==='CylinderGeometry'&&m.count===6))
})

test('tilled soil uses one shared section with a continuous top edge and darker cut sides',async()=>{
 const {tilledBed}=await import('../../../src/render/farming/soil-bed.ts')
 const root=new Group(),a=tilledBed(root,0,.071,0,2.3,2.3),b=tilledBed(root,3,.071,0,2.3,2.3)
 assert.equal(a.geometry,b.geometry);assert.equal(a.material,b.material)
 const {position,normal,color}=a.geometry.attributes
 const top=[],sides=[],edges=[]
 for(let i=0;i<position.count;i++){
  if(normal.getY(i)>.5){top.push(color.getX(i));if(Math.abs(position.getX(i))>.499||Math.abs(position.getZ(i))>.499)edges.push(color.getX(i))}
  else sides.push(color.getX(i))
 }
 assert(Math.min(...top)>Math.max(...sides));assert(Math.max(...edges)-Math.min(...edges)<.00001)
 assert(a.geometry.index.count/3<=60);assert.equal(a.scale.y,.142)
})

test('one mipmapped 128 px soil grain is shared by row and slab, not recreated per bed',async()=>{
 const {tilledBed}=await import('../../../src/render/farming/soil-bed.ts')
 const root=new Group(),row=furrow(root,0x995c39,0,0,0,.77,.115,2.24),slab=tilledBed(root,0,.071,0,2.3,2.3)
 const tex=row.material.map;assert.equal(tex,slab.material.map);assert.equal(tex.image.width,128);assert.equal(tex.image.height,128)
 assert.equal(tex.image.data.byteLength,128*128*4);assert.equal(tex.generateMipmaps,true)
 assert.equal(row.geometry.attributes.uv.count,row.geometry.attributes.position.count)
})
