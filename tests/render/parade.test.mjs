import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3} from 'three'
import {walker} from '../../src/render/people/walker.ts'

test('each new pet rests on the ground and alternates feet',()=>{
 for(const kind of ['tiger','pajamas','curl','wawa']){
  const pet=walker(new Scene(),kind)
  pet.move(0,0,.03)
  const box=new Box3().setFromObject(pet.root,true)
  assert.ok(Math.abs(box.min.y)<.02&&box.max.y<1.55)
  pet.move(.1,.1,.03)
  assert.notEqual(pet.root.getObjectByName('left').position.y,pet.root.getObjectByName('right').position.y)
 }
})

test('four distinct Blender heads and closed, finite pet meshes',async()=>{
 const {petForms}=await import('../../src/render/pets/pet-forms.ts')
 const heads=new Set()
 for(const kind of ['tiger','pajamas','curl','wawa']){
  const pet=walker(new Scene(),kind)
  const head=pet.root.getObjectByName('portrait').geometry
  assert.deepEqual(head.attributes.position.array,petForms[kind].toNonIndexed().attributes.position.array)
  heads.add(head)
 }
 assert.equal(heads.size,4)
 for(const mesh of Object.values(petForms)){
  const edges=new Map(),ix=mesh.index.array
  assert.ok(mesh.attributes.position.array.every(Number.isFinite))
  for(let i=0;i<ix.length;i++){
   const a=ix[i],b=ix[i%3===2?i-2:i+1]
   assert.ok(a!==b&&a<mesh.attributes.position.count)
   const key=[Math.min(a,b),Math.max(a,b)].join('/')
   edges.set(key,1+(edges.get(key)??0))
  }
  assert.ok(edges.size>0&&[...edges.values()].every(n=>n===2))
 }
})
