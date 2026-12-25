import test from 'node:test'
import assert from 'node:assert/strict'
import {majorArcana,shuffleTarot,pickTarot} from '../../../../src/world/cards/rules/boksul-tarot.ts'
test('the complete major arcana have unique numbers, names, symbols and supportive prompts',()=>{
 assert.equal(majorArcana.length,22)
 assert.deepEqual(majorArcana.map(x=>x.id),Array.from({length:22},(_,i)=>i))
 for(const key of ['name','symbol','reflection'])assert.equal(new Set(majorArcana.map(c=>c[key])).size,22)
})
test('shuffling preserves the original unique deck, even when random gives edge values',()=>{
 for(const rand of [()=>0,()=>.999999,()=>1,()=>NaN]){
  const deck=shuffleTarot(rand)
  assert.equal(deck.length,22)
  assert.equal(new Set(deck.map(c=>c.id)).size,22)
  assert.deepEqual(majorArcana.map(c=>c.id),Array.from({length:22},(_,i)=>i))
 }
})
test('a reading can choose 1 or 3 cards without replacement and rejects repeats or invalid selections',()=>{
 const deck=shuffleTarot(()=>.5)
 assert.equal(pickTarot(deck,[],1,1).length,1)
 const first=pickTarot(deck,[],2,3)
 const second=pickTarot(deck,first,4,3)
 const third=pickTarot(deck,second,6,3)
 assert.equal(new Set(third.map(c=>c.id)).size,3)
 assert.deepEqual(pickTarot(deck,first,2,3),first)
 assert.deepEqual(pickTarot(deck,third,1,3),third)
 assert.deepEqual(pickTarot(deck,[],-1,3),[])
 assert.deepEqual(pickTarot(deck,[],1.5,3),[])
 assert.deepEqual(pickTarot(deck,[],22,3),[])
})
