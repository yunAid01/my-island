import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3} from 'three'
import {walker} from '../../src/render/people/walker.ts'

function visible(pet){
 const draws=[]
 pet.root.traverseVisible(o=>{if(o.isMesh)draws.push(o)})
 return draws
}

test('Yun can dress one walking Boksul without changing the plaza or Park',()=>{
 const scene=new Scene()
 const park=walker(scene,'pajamas'),plaza=walker(scene,'pajamas',true)
 const yun=walker(scene,'pajamas',false,true)
 const pajamas=visible(yun)
 const portrait=pet=>pet.root.getObjectByName('portrait')
 const pink=portrait(park).material
 assert.equal(portrait(yun).material,pink)
 yun.dress('sheep')
 const sheep=visible(yun)
 assert.ok(sheep.some(m=>m.name==='wool-hood'))
 assert.ok(sheep.length<=pajamas.length+1)
 assert.equal(sheep.filter(m=>m.name==='portrait').length,1)
 assert.notEqual(portrait(yun).material,pink)
 for(const other of [plaza,park]){
  assert.equal(portrait(other).material,pink)
  assert.equal(other.root.getObjectByName('wool-hood'),undefined)
 }
 for(let i=0;i<10;i++){
  yun.dress('pajamas')
  assert.equal(portrait(yun).material,pink)
  assert.deepEqual(visible(yun).map(m=>m.uuid),pajamas.map(m=>m.uuid))
  yun.dress('sheep')
  assert.deepEqual(visible(yun).map(m=>m.uuid),sheep.map(m=>m.uuid))
 }
})

test('the hood tracks the head through blinks and running with grounded paws',()=>{
 const pet=walker(new Scene(),'pajamas',false,true)
 pet.dress('sheep')
 const hood=pet.root.getObjectByName('wool-hood')
 const face=pet.root.getObjectByName('portrait')
 assert.equal(hood.parent,face.parent)
 const open=face.material
 pet.move(2.61,0,.03)
 assert.notEqual(face.material,open)
 const ear=pet.root.getObjectByName('wool-ear')
 const angle=ear.rotation.z
 let motion=0
 for(let i=0;i<75;i++){
  pet.move(i/30,.1,1/30)
  pet.root.updateMatrixWorld()
  const box=new Box3()
  for(const mesh of visible(pet))box.expandByObject(mesh,true)
  assert.ok(Math.abs(box.min.y)<.02&&box.max.y<1.55)
  motion=Math.max(motion,Math.abs(ear.rotation.z-angle))
 }
 assert.ok(motion>.04)
 assert.equal(face.material,open)
})
