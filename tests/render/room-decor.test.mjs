import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene} from 'three'
import {roomDefaults,roomOptions} from '../../src/world/homes/room-decor.ts'
import {roomFurnishings} from '../../src/render/room/room-furnishings.ts'

test('each ornament rests on its own shelf and outside the walking route, without growing the scene',()=>{
 const scene=new Scene(),paint=roomFurnishings(scene),d=roomDefaults(0)
 const objects=()=>{let n=0;scene.traverse(()=>n++);return n}
 const count=objects()
 for(const key of ['bedside','cabinet']){
  const shelf=scene.getObjectByName(key)
  for(let i=0;i<roomOptions[key].length;i++){
   paint({...d,[key]:i})
   const shown=shelf.children.filter(o=>o.visible)
   assert.equal(shown.length,i===0?0:1)
   if(!i)continue
   scene.updateMatrixWorld()
   const bounds=new Box3().setFromObject(shown[0])
   assert.ok(Math.abs(bounds.min.y-shelf.position.y)<.01)
   if(key==='bedside')assert.ok(bounds.max.x< -1.19&&bounds.max.z<.76)
   else assert.ok(bounds.min.x>1.22&&bounds.max.z< -1.55)
  }
 }
 assert.equal(objects(),count)
})

test('fabric and flooring previews can be reverted, with no shared material changes',()=>{
 const a=new Scene(),b=new Scene(),paint=roomFurnishings(a)
 roomFurnishings(b)(roomDefaults(0))
 const palette=scene=>{
  const hex=[]
  scene.traverseVisible(o=>{if(o.isMesh)hex.push(o.material.color.getHex())})
  return hex
 }
 const initial=palette(b)
 for(const key of ['floor','wall','rug','quilt']){
  paint({...roomDefaults(0),[key]:1})
  assert.notDeepEqual(palette(a),initial)
  assert.deepEqual(palette(b),initial)
  paint(roomDefaults(0))
  assert.deepEqual(palette(a),initial)
 }
})
