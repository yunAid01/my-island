import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3} from 'three'
import {islandFolk} from '../../src/render/island-folk.ts'
import {townsfolk} from '../../src/render/residents/townsfolk/townsfolk.ts'
import {neighborModel} from '../../src/render/residents/visual/neighbor-model.ts'
import {neighborProps} from '../../src/render/residents/visual/neighbor-props.ts'
import {residents} from '../../src/world/residents/roster/neighbors.ts'
import {ids} from '../../src/world/terrain.ts'

test('every island resident is a person with separate animated feet, face and left/right sleeves',()=>{
 for(const id of ids.filter(id=>id!=='home'))for(let i=0;i<4;i++){
  const model=new Group(),animate=islandFolk(model,id,i)??townsfolk(model,id,i)
  assert.ok(model.getObjectByName('folk-outfit'))
  const feet=['sole-l','sole-r'].map(name=>model.getObjectByName(name))
  const sleeve=model.getObjectByName('folk-sleeve').parent,face=model.getObjectByName('folk-face'),head=model.getObjectByName('folk-face').parent
  const heights=new Set(),angles=new Set()
  const faces=new Set()
  for(let j=0;j<120;j++){
   const t=j/24,z=Math.min(t,1)
   animate(t,0,z,0,j<24?1:0,j>=24)
   model.updateMatrixWorld(true)
   const y=feet.map(f=>new Box3().setFromObject(f).min.y)
   assert.ok(Math.abs(Math.min(...y))<.01,model.name)
   // Whoever has both hands on a tool answers with a nod instead of a wave.
   if(j<24)heights.add(y[0].toFixed(3))
   else angles.add(sleeve.rotation.z.toFixed(3)+'/'+head.rotation.x.toFixed(3))
   faces.add(face.material)
  }
  assert.ok(faces.size>1&&heights.size>3&&angles.size>4,model.name)
 }
})

test('all hand-drawn outfits retain floor contact, with secondary hair movement on long cuts',()=>{
 for(const spec of residents.flat()){
  const rig=neighborModel(new Group(),spec)
  neighborProps(rig,spec.prop)
  const feet=['sole-l','sole-r'].map(name=>rig.root.getObjectByName(name))
  const hair=rig.head.getObjectByName('neighbor-hair')
  const shifts=new Set()
  for(let i=0;i<50;i++){
   const t=i/30
   rig.root.position.z=Math.min(t,1)
   rig.animate(t,i<30?1:0,i>=30,i>40)
   rig.root.updateMatrixWorld(true)
   if(hair.morphTargetInfluences)shifts.add(hair.morphTargetInfluences[0].toFixed(3))
   const low=Math.min(...feet.map(f=>new Box3().setFromObject(f).min.y))
   assert.ok(Math.abs(low)<.005,spec.id)
  }
  if(['long','curl','pony'].includes(spec.hair))assert.ok(shifts.size>5)
 }
})
