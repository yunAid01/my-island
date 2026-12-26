import test from 'node:test'
import assert from 'node:assert/strict'
import {emotions,emotionDuration,emotionLabel,readReaction,reactionReceiver} from '../../../../src/world/reactions/reaction.ts'
test('exactly six public cosmetic reaction IDs, strict fields and capped shared clock lifetime',()=>{
 assert.equal(emotions.length,6);assert.equal(new Set(Object.values(emotionLabel)).size,6)
 for(const kind of emotions){
  const message={kind,issued:1000}
  assert.deepEqual(readReaction(message,1000),message)
  assert.deepEqual(readReaction(message,1000+emotionDuration-1),message)
  assert.equal(readReaction(message,1000+emotionDuration),undefined)
 }
 for(const invalid of [{kind:'arbitrary',issued:1000},{kind:'shy',issued:1001},{kind:'sad',issued:Infinity},{kind:'angry',issued:1000,role:0},{kind:'excited',issued:'1000'},{kind:'surprised',issued:-1}])assert.equal(readReaction(invalid,1000),undefined)
})
test('four synthetic receivers converge; duplicate, delayed or older packets cannot prolong a newer reaction',()=>{
 const peers=Array.from({length:4},()=>reactionReceiver()),first={kind:'sad',issued:1000},last={kind:'shy',issued:1300}
 for(const p of peers){assert(p.receive(first,1000));assert(p.receive(last,1300));assert.equal(p.receive(first,1400),false);assert.equal(p.receive(last,1400),false);assert.equal(p.current(1400),'shy');assert.equal(p.current(1300+emotionDuration),undefined)}
})
