import test from 'node:test'
import assert from 'node:assert/strict'
import {validSnack,advanceSnack,snackDuration} from '../src/world/plaza/snack.ts'

test('snack poses accept only a known dish and a live, finite age',()=>{
 for(const kind of ['cookie','tea','shrimp','mushroom','meat']){
  const fresh={kind,age:0}
  assert.ok(validSnack(fresh))
  assert.deepEqual(advanceSnack(fresh,1.5),{kind,age:1.5})
  assert.deepEqual(advanceSnack(fresh,-1),fresh)
  assert.equal(advanceSnack(fresh,snackDuration),undefined)
  assert.equal(fresh.age,0)
 }
 for(const value of [null,[],true,{kind:'tea',age:0,x:1},{kind:'tea',age:-.01},{kind:'tea',age:Infinity},{kind:'tea',age:NaN},{kind:'tea',age:snackDuration},{kind:'juice',age:0}])assert.equal(validSnack(value),false)
 assert.equal(advanceSnack(undefined,1),undefined)
})
