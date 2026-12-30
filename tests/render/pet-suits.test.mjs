import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene} from 'three'
import {walker} from '../../src/render/people/walker.ts'

function visible(pet){
 const meshes=[]
 pet.root.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
 return meshes
}

test('each walking friend and the plaza pup keep their faces, feet and original outfit',()=>{
 for(const [kind,plaza] of [['pajamas',false],['pajamas',true],['wawa',false],['tiger',false],['curl',false]]){
  const pet=walker(new Scene(),kind,plaza,true)
  const original=visible(pet)
  const face=pet.root.getObjectByName('portrait'),material=face.material
  const feet=original.filter(m=>m.name==='left'||m.name==='right')
  for(const outfit of ['sheep','bunny']){
   pet.dress(outfit)
   const items=visible(pet)
   assert.deepEqual(items.filter(m=>m.name==='portrait'),[face])
   if(kind!=='pajamas'||outfit!=='sheep')assert.equal(face.material,material)
   assert.ok(feet.every(m=>items.includes(m)))
   assert.deepEqual(items.filter(m=>m.name.endsWith('-hood')).map(m=>m.name),
    [outfit==='sheep'?'wool-hood':'bunny-hood'])
   for(const base of ['base','pajamas']){
    pet.dress(base)
    assert.deepEqual(visible(pet).map(m=>m.uuid),original.map(m=>m.uuid))
    assert.equal(face.material,material)
    pet.dress(outfit)
    assert.deepEqual(visible(pet).map(m=>m.uuid),items.map(m=>m.uuid))
   }
  }
 }
})

test('the bunny suit shares fabric but has separate animated ears and stays grounded',()=>{
 const scene=new Scene(),cub=walker(scene,'tiger',false,true),pup=walker(scene,'curl',false,true)
 cub.dress('bunny')
 pup.dress('bunny')
 const hood=pet=>pet.root.getObjectByName('bunny-hood')
 assert.equal(hood(cub).geometry,hood(pup).geometry)
 assert.equal(hood(cub).material,hood(pup).material)
 const ears=cub.root.getObjectsByProperty('name','bunny-ear')
 assert.equal(ears.length,2)
 assert.ok(ears.every(e=>e.parent===hood(cub).parent))
 const before=pup.root.getObjectByName('bunny-ear').rotation.toArray()
 const angles=ears.map(()=>[])
 for(let i=0;i<90;i++){
  cub.move(i/30,.09,1/30)
  cub.root.updateMatrixWorld()
  const box=new Box3()
  for(const part of visible(cub))box.expandByObject(part,true)
  assert.ok(Math.abs(box.min.y)<.02&&box.max.y>1.42&&box.max.y<1.85)
  ears.forEach((ear,k)=>angles[k].push(ear.rotation.z))
 }
 for(const a of angles)assert.ok(Math.max(...a)-Math.min(...a)>.1)
 assert.deepEqual(pup.root.getObjectByName('bunny-ear').rotation.toArray(),before)
 cub.dress('base')
 assert.ok(visible(pup).includes(hood(pup)))
})
