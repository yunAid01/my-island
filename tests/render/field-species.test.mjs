import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {fieldMonster} from '../../src/world/monsters/field-monsters.ts'
import {ids} from '../../src/world/land/terrain.ts'
import {fieldRig,braceMonster} from '../../src/render/monsters/monster.ts'
import {community} from '../../src/render/talk/community.ts'

test('all extra species appear in the field, reuse buffers and stay in their movement layer when hit',()=>{
 const shapes=new Set()
 for(const id of ids.slice(1)){
  const scene=new Group()
  community(scene,id,0)(1)
  for(const slot of [5,6,7,8]){
   const rank=fieldMonster(id,slot)
   const root=new Group(),pose=fieldRig(root,id,rank)
   const torso=root.getObjectByName('torso')
   shapes.add(torso.geometry.attributes.position.array.join())
   assert.ok(scene.children.some(m=>m.getObjectByName('torso')?.geometry===torso.geometry),rank.name)
   let tri=0,calls=0
   root.traverse(m=>{
    if(!m.isMesh)return
    tri+=m.geometry.index.count/3
    calls++
   })
   assert.ok(tri<12600&&calls<=16,rank.name+' '+tri+' '+calls)
   const poses=new Set()
   for(let i=0;i<48;i++){
    if(i===8)braceMonster(root)
    root.position.y=pose(i/24,.3+i/33)
    const box=new Box3().setFromObject(root,true)
    assert.ok(box.max.y<3.65,rank.name+' '+box.max.y)
    assert.ok(rank.variant===1?box.min.y>.035:Math.abs(box.min.y)<.006,rank.name+' '+box.min.y)
    if(i===16)assert.ok(torso.parent.position.z<-.07,rank.name+' recoil')
    poses.add(box.max.y.toFixed(4))
   }
   assert.ok(poses.size>10,rank.name)
  }
 }
 assert.equal(shapes.size,32)
})
