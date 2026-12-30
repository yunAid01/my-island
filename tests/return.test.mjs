import test from 'node:test'
import assert from 'node:assert/strict'
import {boarding,tripTime} from '../src/world/park/boarding.ts'
import {passage} from '../src/world/park/passage.ts'
test('return includes empty pickup, boarding and landing within twenty seconds',()=>{
 for(let i=0;i<2;i++){
  for(let n=0;n<=30;n++)assert.equal(boarding(tripTime(n/10,true),i).sit,0)
  assert.equal(boarding(tripTime(4.3,true),i).sit,1)
  assert.equal(boarding(tripTime(20,true),i).sit,0)
 }
 for(const [real,stage] of [[0,0],[3,0],[6.5,3.5],[16.5,16.5],[20,20]]){
  assert.equal(tripTime(real,true),stage)
  assert.equal(tripTime(real,false),real)
  assert.equal(passage(tripTime(real,true)).done,real===20)
 }
})
