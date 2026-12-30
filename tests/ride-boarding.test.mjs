import test from 'node:test'
import assert from 'node:assert/strict'
import {boardingPrep,boardingStage,boardingSteps,restraintFor} from '../src/world/park/ride-boarding.ts'
test('every ride waits for boarding, seating, the restraint and the staff check before it moves',()=>{
 assert.deepEqual(boardingSteps.map(s=>s.id),['step','sit','bar','check'])
 let last=-1
 for(let t=0;t<=boardingPrep;t+=.05){
  const b=boardingStage(t)
  assert.equal(b.ride,0,'ride clock holds at '+t)
  assert.ok(b.index>=last);last=b.index
  if(b.id==='check')assert.equal(b.bar,1,'restraint is locked before the check')
  if(b.id==='bar')assert.equal(b.sit,1,'rider is seated before the restraint moves')
 }
 const go=boardingStage(boardingPrep+3)
 assert.equal(go.id,'go');assert.ok(Math.abs(go.ride-3)<1e-9)
 assert.equal(go.walk,1);assert.equal(go.sit,1);assert.equal(go.bar,1)
 assert.equal(boardingStage(0).walk,0)
})
test('each ride names a restraint that suits it',()=>{
 for(const k of ['coaster','tower'])assert.equal(restraintFor(k).style,'harness')
 for(const k of ['wheel','carousel','ship','cups','swing'])assert.ok(restraintFor(k).label.length>0)
 assert.equal(restraintFor('swing').style,'belt')
})
