import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {ids} from '../../src/world/land/terrain.ts'
import {monster} from '../../src/render/monsters/monster.ts'

test('ground species plant a foot, flying species clear the floor, and each rig moves',()=>{
 for(const id of ids)for(const variant of [0,1]){
  const root=new Group()
  const update=monster(root,id,variant)
  const poses=new Set()
  for(let k=0;k<32;k++){
   const t=k*.13
   root.position.y=update(t,.55*t+2.4)
   const bounds=new Box3().setFromObject(root)
   assert.ok(Number.isFinite(bounds.max.y),id)
   assert.ok(variant?bounds.min.y>.04:Math.abs(bounds.min.y)<.018,id)
   poses.add(bounds.max.y.toFixed(4))
  }
  assert.ok(poses.size>4,id)
 }
})
