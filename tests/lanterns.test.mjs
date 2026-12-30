import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters,readTale,hear,summary} from '../src/world/quests/island-tale.ts'
import {bond,progress,record,redeem,readJourney,stages,friendLine} from '../src/world/homes/lanterns.ts'
import {validJourney} from '../src/world/homes/lantern-save.js'

test('squirrel is an ordinary destination, only the home festival opens the new letter',()=>{
 let j=readJourney(null)
 for(const c of chapters)for(const v of c.clues.slice(0,2))j.tale=hear(j.tale,v)
 assert.equal(summary(j.tale).ending,false)
 assert.equal(redeem(j,0,'home'),undefined)
 for(const id of ['hyoseon','hyerin','toast','spoon','chicken','peace']){
  record(j,'talk',1,id)
  assert.equal(bond(j,id),1)
  record(j,'talk',1,id)
  assert.equal(bond(j,id),1)
  record(j,'cookie',1,id)
  record(j,'tea',1,id)
  assert.ok(friendLine(j,id))
 }
 for(const k of ['flower','mushroom','fish','wood','sale','craft'])record(j,k,12)
 for(const [i,stage] of stages.entries()){
  assert.ok(progress(j).ready,stage.title)
  assert.equal(redeem(j,i,'moon'),undefined)
  assert.equal(redeem(j,i,'home'),stage)
  assert.equal(redeem(j,i,'home'),undefined)
  assert.ok(validJourney(j))
  j=readJourney(JSON.parse(JSON.stringify(j)))
  assert.equal(j.tale.ending,i===stages.length-1)
 }
 assert.equal(redeem(j,stages.length,'home'),undefined)
 assert.equal(summary(j.tale).epilogue,false)
 for(const c of chapters)for(const v of c.clues)j.tale=hear(j.tale,v)
 assert.ok(summary(j.tale).epilogue)
})
test('legacy letters and clues import once without granting story rewards',()=>{
 const old=readTale(JSON.stringify({heard:chapters.map(c=>c.clues[0].key),ending:true,oldLetter:'none'}))
 const j=readJourney(undefined,old)
 assert.equal(j.tale.ending,true)
 assert.equal(j.step,0)
 assert.equal(bond(j,'unknown'),0)
 for(const k of [0,-1,Infinity,0.5,NaN])record(j,'flower',k)
 record(j,'talk',1,'__proto__')
 assert.deepEqual(j,readJourney(null,old))
 for(const bad of [{step:100},{counts:[1]},{bonds:[-2]},{extra:1},{tale:{...old,heard:['unknown']}}]){
  assert.equal(validJourney({...j,...bad}),false)
 }
})
