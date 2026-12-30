import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Vector3} from 'three'
import {ids} from '../../src/world/land/terrain.ts'
import {outfit,syncOutfit} from '../../src/render/wardrobe/outfit.ts'

test('worn pieces follow their own head and torso and stow on return',()=>{
 for(const i of [0,1]){
  const actor=new Group(),body=new Group(),head=new Group()
  actor.add(body);body.add(head)
  body.name='portrait-body'
  head.name='portrait-head';head.position.y=1.39
  const gear=ids.slice(1).map(id=>outfit(actor,id,i))
  assert.equal(head.children.length,8)
  for(const active of [...gear,null]){
   gear.forEach(piece=>{piece.visible=piece===active})
   assert.equal(syncOutfit(head),!!active)
   const shown=head.children.filter(h=>h.visible)
   assert.equal(shown.length,active?1:0)
   if(!active)continue
   const hat=shown[0]
   assert.equal(head.userData.sleeve,active.userData.sleeve)
   assert.ok(Number.isInteger(head.userData.sleeve))
   assert.equal(active.parent,body)
   assert.equal(hat.parent,head)
   const bounds=new Box3().setFromObject(hat,true)
   const size=bounds.getSize(new Vector3())
   assert.ok(size.x>=1.48 && size.z<1.88,hat.name+' '+size.toArray())
   assert.ok(bounds.max.y>=2.14,hat.name)
   assert.ok(new Box3().setFromObject(active,true).min.y>.19)
  }
 }
})
