import {test} from 'node:test'
import assert from 'node:assert/strict'
import {boarding} from '../src/world/park/boarding.ts'

test('both riders settle before departure and leave only after docking',()=>{
 for(const i of [0,1]){
  assert.equal(boarding(0,i).sit,0)
  assert.equal(boarding(20,i).sit,0)
  for(let j=0;j<=400;j++){
   const f=boarding(j/20,i)
   assert.ok(f.sit>=0 && f.sit<=1 && f.lift>=0)
   if(f.travel>0)assert.equal(f.sit,1)
   if(f.sit===0||f.sit===1)assert.equal(f.lift,0)
  }
 }
 assert.ok(boarding(.62,0).sit>boarding(.62,1).sit)
 assert.equal(boarding(3.5,1).travel,1)
})
