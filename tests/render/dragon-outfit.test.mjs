import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene} from 'three'
import {plazaDragon} from '../../src/render/plaza/plaza-dragon.ts'

function visible(pet){
 const parts=[]
 pet.root.traverseVisible(part=>{if(part.isMesh)parts.push(part)})
 return parts
}
const ids=pet=>visible(pet).map(part=>part.uuid)

test('plaza and mirror dragons dress independently and reuse the same fitted pieces',()=>{
 const plaza=plazaDragon(new Scene()),mirror=plazaDragon(new Scene())
 const original=ids(plaza),other=ids(mirror)
 const coats=[]
 for(const look of ['sheep','bunny']){
  plaza.dress(look)
  assert.deepEqual(ids(mirror),other)
  const worn=ids(plaza)
  assert.notDeepEqual(worn,original)
  const suits=visible(plaza).filter(m=>m.name==='dragon-coat')
  assert.equal(suits.length,1)
  coats.push(suits[0])
  assert.ok(visible(plaza).some(m=>m.geometry.name==='eye'))
  mirror.dress(look)
  const matching=visible(mirror).find(m=>m.name==='dragon-coat')
  assert.equal(matching.geometry,suits[0].geometry)
  assert.equal(matching.material,suits[0].material)
  mirror.dress('base')
  plaza.dress('base')
  assert.deepEqual(ids(plaza),original)
  plaza.dress(look)
  assert.deepEqual(ids(plaza),worn)
 }
 assert.notEqual(coats[0].material,coats[1].material)
})

test('hood responds to the dragon’s pose without disrupting paws, tail or wings',()=>{
 const pet=plazaDragon(new Scene()),plain=plazaDragon(new Scene())
 for(const look of ['sheep','bunny','base']){
  pet.dress(look)
  const prefix=look==='sheep'?'wool':look
  const ear=pet.root.getObjectByName(prefix+'-ear')
  const angle=ear?.rotation.z
  let swing=0
  for(let i=0;i<40;i++){
   pet.idle(i*.19);plain.idle(i*.19)
   pet.root.updateMatrixWorld()
   plain.root.updateMatrixWorld()
   for(const name of ['wing-left','wing-right','front-left','dragon-tail']){
    assert.deepEqual(pet.root.getObjectByName(name).matrixWorld.elements,
     plain.root.getObjectByName(name).matrixWorld.elements)
   }
   const box=new Box3()
   for(const m of visible(pet))box.expandByObject(m,true)
   assert.ok(Math.abs(box.min.y)<.012)
   if(look!=='base'){
    swing=Math.max(swing,Math.abs(ear.rotation.z-angle))
    const horns=pet.root.getObjectByName('dragon-horns')
    const front=new Box3().setFromObject(horns,true)
    const cap=new Box3().setFromObject(pet.root.getObjectByName(prefix+'-hood'),true)
    assert.ok(front.intersectsBox(cap)&&front.max.y>cap.max.y)
   }
  }
  if(look!=='base')assert.ok(swing>.035)
 }
})
