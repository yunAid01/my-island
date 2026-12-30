import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3} from 'three'
import {monster,braceMonster} from '../../src/render/monsters/monster.ts'
import {community} from '../../src/render/talk/community.ts'
import {fieldMonster} from '../../src/world/monsters/field-monsters.ts'
import {ids} from '../../src/world/land/terrain.ts'

test('the actual island uses a separate sculpt for each of its four encounter types',()=>{
 const forms=new Set()
 for(const id of ids.slice(1)){
  const scene=new Group()
  community(scene,id,17)(1)
  const actors=scene.children.filter(m=>m.getObjectByName('monster-body'))
  assert.ok(actors.length>=5)
  for(const slot of [0,1,4,2]){
   const {variant,tempo,tier}=fieldMonster(id,slot)
   const other=new Group()
   monster(other,id,variant,tempo,tier)
   const torso=other.getObjectByName('torso')
   assert.equal(actors.find(m=>m.getObjectByName('torso')?.geometry===torso.geometry)?.getObjectByName('torso').material,torso.material,id+' '+tier)
   forms.add(torso.geometry.attributes.position.array.join())
  }
 }
 assert.equal(forms.size,32)
})

test('heavy forms keep their weight on a sole and share geometry even during a hit',()=>{
 for(const id of ids.slice(1)){
  const root=new Group(),other=new Group(),rank=fieldMonster(id,4)
  const rig=g=>monster(g,id,rank.variant,rank.tempo,rank.tier)
  const pose=rig(root)
  rig(other)
  let calls=0,tri=0
  root.traverse(m=>{
   if(!m.isMesh)return
   calls++
   tri+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3
  })
  assert.ok(calls<=16&&tri<12600,id+' '+calls+' '+tri)
  assert.equal(root.getObjectByName('monster-mask').geometry,other.getObjectByName('monster-mask').geometry)
  for(let i=0;i<48;i++){
   if(i===9)braceMonster(root)
   root.position.y=pose(i/23,.55*i/23)
   const bounds=new Box3().setFromObject(root,true)
   assert.ok(Math.abs(bounds.min.y)<.005&&bounds.max.y<2.3,id+' '+bounds.min.y+' '+bounds.max.y)
  }
 }
})
