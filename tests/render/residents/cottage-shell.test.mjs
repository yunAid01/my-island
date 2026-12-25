import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,Raycaster,Scene,Vector3} from 'three'
import {cottageShell,cottageLighting} from '../../../src/render/residents/home/cottage-shell.ts'

import {cottageFloorMaterial} from '../../../src/render/residents/home/cottage-floor.ts'

const ids=['kang','park-pup','min','hyoseon','hyerin']
function room(id){
 const scene=new Scene()
 cottageShell(scene,id)
 scene.updateMatrixWorld(true)
 return scene
}
test('the visitor floor stays level, with a clear doorway and low front corners',()=>{
 const scene=room('kang')
 const shell=scene.getObjectByName('cottage-structure')
 const ray=(x,y,z,u,v,w)=>new Raycaster(new Vector3(x,y,z),new Vector3(u,v,w)).intersectObject(shell,true)
 for(const x of [-4.51,.13,4.51]){
  const hit=ray(x,3,2.71,0,-1,0)[0]
  assert.ok(Math.abs(hit.point.y)<.001)
 }
 assert.equal(ray(0,1.42,0,0,0,1).length,0)
 assert.ok(ray(0,4.3,0,0,0,-1).length)
 for(const side of [-1,1]){
  assert.ok(ray(0,3,-3,side,0,0).length)
  assert.equal(ray(0,2,3,side,0,0).length,0)
 }
 const window=new Box3().setFromObject(scene.getObjectByName('cottage-window'))
 assert.ok(window.min.x>=-1.55&&window.max.x<=1.55)
 assert.ok(window.max.z< -3.25&&window.max.y<4.6)
})

test('distinct woven motifs share assets between repeated visits and stay within the draw budget',()=>{
 const patterns=new Set()
 for(const id of ids){
  const first=room(id),again=room(id)
  const rug=first.getObjectByName('cottage-rug'),other=again.getObjectByName('cottage-rug')
  assert.equal(rug.geometry,other.geometry)
  assert.equal(rug.material,other.material)
  const {data}=rug.material.map.image
  const visible=data.filter((alpha,i)=>i%4===3&&alpha).length
  assert.ok(visible>data.length/9)
  patterns.add(visible)
  let draws=0
  first.traverse(obj=>{
   if(!obj.isMesh)return
   draws++
   if(!obj.isInstancedMesh)return
   const mat=new Matrix4()
   for(let i=0;i<obj.count;i++){
    obj.getMatrixAt(i,mat)
    assert.ok(mat.determinant()>0&&mat.elements.every(Number.isFinite))
   }
  })
  assert.ok(draws<48)
  assert.ok(first.getObjectByName('cottage-key').intensity>0)
 }
 assert.equal(patterns.size,ids.length)
})

test('oiled wood atlas is cached, both day and night are readable and night warms the rear boards',()=>{
 const day=cottageFloorMaterial(false),night=cottageFloorMaterial(true)
 assert.equal(cottageFloorMaterial(false),day);assert.equal(cottageFloorMaterial(true),night)
 assert.notEqual(day,night);assert.equal(day.map.image.width,512);assert.equal(day.map.image.height,512)
 assert.notDeepEqual(day.map.image.data,night.map.image.data)
 assert.ok(day.map.generateMipmaps&&night.map.generateMipmaps)
 const noon=cottageLighting(Date.UTC(2026,11,25,3)),dawn=cottageLighting(Date.UTC(2026,11,24,20))
 assert.equal(noon.night,false);assert.equal(dawn.night,true)
 assert.ok(dawn.key<noon.key&&dawn.key>=1&&dawn.fill>=.8)
 const color=night.map.image.data
 assert.ok(color.every(Number.isFinite));assert.ok(color.some((v,i)=>i%4===3&&v===255))
})
