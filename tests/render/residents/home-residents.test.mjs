import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {community,local} from '../../../src/render/talk/community.ts'
import {lanes} from '../../../src/world/residents/life/neighbor-walk.ts'
import {habitat} from '../../../src/world/land/biome.ts'
import {settle} from '../../../src/world/talk/community.ts'

test('the five main island homes have no second resident or hidden interaction',()=>{
 const root=new Group()
 const tick=community(root,'home',0)
 assert.ok(!root.getObjectByName('folk-face'))
 assert.equal(root.children.length,1+settle('home',0).wild.length)
 for(const lane of lanes){
  for(const t of [0,2.1,4,8]){
   tick(t,new Vector3(lane.x,0,lane.z))
   assert.ok(!local||local.index>=5)
  }
 }
 const kinds=habitat('home',0).filter(p=>p.index===0)
 assert.ok(kinds.length>0&&kinds.every(p=>p.kind==='분홍 열매'))
 // Travel islands keep four residents: people in the owner's sketch style on every one.
 for(const [id,part] of [['ice','folk-face'],['sky','folk-face']]){
  const visiting=new Group()
  community(visiting,id,0)
  assert.equal(visiting.children.filter(c=>c.getObjectByName(part)).length,4,id)
 }
})
