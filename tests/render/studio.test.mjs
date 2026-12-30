import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Vector3} from 'three'
import {forms} from '../../src/render/parts/forms.ts'
import {companion} from '../../src/render/pets/companion.ts'
import {friend} from '../../src/render/people/friends.ts'

test('Blender geometry has closed finite triangles',()=>{
 for(const geometry of Object.values(forms)){
  const edges=new Map()
  const indices=geometry.index.array
  for(let i=0;i<indices.length;i++){
   const a=indices[i],b=indices[i%3===2?i-2:i+1]
   assert.ok(a!==b && a<geometry.attributes.position.count)
   const k=[Math.min(a,b),Math.max(a,b)].join('/')
   edges.set(k,(edges.get(k)??0)+1)
  }
  assert.ok(edges.size>0 && [...edges.values()].every(n=>n===2))
  assert.ok(geometry.attributes.position.array.every(Number.isFinite))
 }
})
test('resting pets and standing actors keep a foot near ground',()=>{
 for(const second of [true,false]){
  const pet=companion(new Scene(),second)
  const actor=friend(new Scene(),second)
  for(let i=0;i<25;i++){
   actor.animate(i/8,0,true)
   pet.idle(i/8)
   for(const obj of [pet.root,actor.root]){
    const bounds=new Box3()
    obj.updateMatrixWorld(true)
    obj.traverseVisible(m=>{if(m.isMesh)bounds.expandByObject(m,true)})
    assert.ok(Math.abs(bounds.min.y)<.025,String(bounds.min.y))
    assert.ok(bounds.getSize(new Vector3()).y<2.6)
   }
  }
 }
})
