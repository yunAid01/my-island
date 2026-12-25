import test from 'node:test'
import assert from 'node:assert/strict'
import {fixedFieldScope} from '../../../../src/world/farming/field-access.ts'

test('online shared slots fail closed if garden credentials are absent, while solo and other fields stay private',()=>{
 for(const i of [0,1,2,3]){
  assert.equal(fixedFieldScope(i,true,true),'shared')
  assert.equal(fixedFieldScope(i,true,false),'unavailable')
  assert.equal(fixedFieldScope(i,false,false),'private')
 }
 for(const i of [4,7,8,11]){
  assert.equal(fixedFieldScope(i,true,true),'private')
  assert.equal(fixedFieldScope(i,true,false),'private')
 }
})
