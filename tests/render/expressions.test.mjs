import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {walker} from '../../src/render/people/walker.ts'
import {companion} from '../../src/render/pets/companion.ts'

test('the four walkers and plaza dog use continuous rounded faces with a rear UV seam',()=>{
 const scene=new Scene()
 for(const pet of [companion(scene,false),...['tiger','pajamas','curl','wawa'].map(k=>walker(scene,k))]){
  const face=pet.root.getObjectByName('portrait')
  assert.ok(face)
  const {position,uv}=face.geometry.attributes
  assert.ok(position.count>500 && uv.count===position.count)
  assert.ok(uv.array.every(v=>v>=0&&v<=1))
  const ix=Array.from({length:position.count},(_,i)=>i)
  for(let i=0;i<ix.length;i+=3){
   const u=[0,1,2].map(j=>uv.getX(ix[i+j]))
   assert.ok(Math.max(...u)-Math.min(...u)<.1)
  }
 }
})
