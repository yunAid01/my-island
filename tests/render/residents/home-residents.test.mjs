import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {community,local} from '../../../src/render/community.ts'
import {lanes} from '../../../src/world/neighbor-walk.ts'
import {habitat} from '../../../src/world/biome.ts'
import {settle} from '../../../src/world/community.ts'

test('the five main island homes have no second animal resident or hidden interaction',()=>{
 const root=new Group()
 const tick=community(root,'home',0)
 assert.ok(!root.getObjectByName('skull'))
 assert.equal(root.children.length,1+settle('home',0).wild.length)
 for(const lane of lanes){
  for(const t of [0,2.1,4,8]){
   tick(t,new Vector3(lane.x,0,lane.z))
   assert.ok(!local||local.index>=5)
  }
 }
 const kinds=habitat('home',0).filter(p=>p.index===0)
 assert.ok(kinds.length>0&&kinds.every(p=>p.kind==='분홍 열매'))
 // Travel islands keep four residents: sketched people on ice, studio animals in the sky.
 for(const [id,part] of [['ice','folk-face'],['sky','skull']]){
  const visiting=new Group()
  community(visiting,id,0)
  assert.equal(visiting.children.filter(c=>c.getObjectByName(part)).length,4,id)
 }
})
