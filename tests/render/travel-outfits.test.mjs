import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene} from 'three'
import {petModel} from '../../src/render/pets/pet-model.ts'
import {isNewcomer,rosters} from '../../src/world/pets/pet-looks.ts'

function visible(pet){
 const parts=[]
 pet.root.traverseVisible(o=>{if(o.isMesh)parts.push(o)})
 return parts
}

for(const style of ['acorn','star']){
 test(style+' fits both pet teams, with shared fabric and independent moving trims',()=>{
  const scene=new Scene()
  let first
  for(const id of rosters.flat().filter(id=>!isNewcomer(id))){
   const pet=petModel(scene,id)
   const plain=visible(pet).map(m=>m.uuid)
   pet.dress(style)
   const dressed=visible(pet)
   const hood=dressed.find(m=>m.name===style+'-hood')
   const trim=dressed.find(m=>m.name===style+'-trim')
   const ties=pet.root.getObjectsByProperty('name',style+'-ear')
   assert.ok(hood&&trim,id)
   assert.equal(ties.length,2)
   assert.ok(dressed.some(m=>id==='dragon'?m.geometry.name==='eye':m.name==='portrait'))
   if(first){
    if(id!=='dragon'||style!=='star')assert.equal(trim.geometry,first.trim.geometry)
    else assert.ok(trim.geometry.index.count<first.trim.geometry.index.count)
    assert.equal(hood.material,first.hood.material)
    assert.notEqual(ties[0],first.tie)
   }else first={trim,hood,tie:ties[0]}
   const angles=[]
   for(let i=0;i<32;i++){
    pet.move(i/30,.063,1/30)
    angles.push(ties[0].rotation.z)
    pet.root.updateMatrixWorld()
    const size=new Box3()
    for(const m of dressed)size.expandByObject(m,true)
    assert.ok(Math.abs(size.min.y)<.025&&size.max.y<1.86,id+' '+size.min.y+' '+size.max.y)
   }
   assert.ok(Math.max(...angles)-Math.min(...angles)>.035,id)
   pet.dress(style==='star'?'acorn':'star')
   assert.ok(!visible(pet).includes(trim))
   pet.dress('base')
   assert.deepEqual(visible(pet).map(m=>m.uuid),plain)
   pet.dress(style)
   assert.deepEqual(visible(pet).map(m=>m.uuid),dressed.map(m=>m.uuid))
  }
 })
}
