import test from 'node:test'
import assert from 'node:assert/strict'
import {settle} from '../src/world/community.ts'
test('plaza neighbors meet on the same side without crossing the pets',()=>{
 const people=settle('home',0).residents
 assert.equal(people.length,4)
 people.forEach((p,i)=>{
  const partner=people[i^1]
  assert.ok(Math.abs(p.x)>4 && p.x*partner.x>0)
  assert.ok(Math.hypot(p.x-partner.x,p.z-partner.z)>5.25)
 })
})
