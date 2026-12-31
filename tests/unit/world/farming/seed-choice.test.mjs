import test from 'node:test'
import assert from 'node:assert/strict'
import {firstChoice,seedChoices,seedKey} from '../../../../src/world/farming/seed-choice.ts'

test('own beds offer only the seeds in the bag, with their counts',()=>{
 assert.deepEqual(seedChoices('own',[3,0,2,1]).map(c=>[c.name,c.count]),[['당근',3],['호박',2],['벼',1]])
 assert.deepEqual(seedChoices('own',[0,0,0]),[])
 assert.deepEqual(seedChoices('own',undefined),[])
 assert.deepEqual(seedChoices('own',[0,4,0]).map(c=>c.crop),[1])
})
test('village beds give every seed away, and rice in the shared ones leads to the pond',()=>{
 assert.deepEqual(seedChoices('village',undefined).map(c=>[c.count,c.pond]),Array(4).fill([undefined,undefined]))
 assert.deepEqual(seedChoices('shared',undefined).filter(c=>c.pond).map(c=>c.name),['벼'])
})
test('the last seed sown is offered first, or the first one left',()=>{
 const list=seedChoices('own',[3,0,2,1])
 assert.equal(firstChoice(list,2),1)
 assert.equal(firstChoice(list,1),0)
 assert.equal(firstChoice([],2),0)
})
test('arrows go round the row and numbers pick only seeds that are there',()=>{
 assert.deepEqual(seedKey('ArrowRight',2,3),{at:0})
 assert.deepEqual(seedKey('ArrowLeft',0,3),{at:2})
 assert.deepEqual(seedKey('Digit2',0,3),{at:1,pick:true})
 for(const code of ['Digit4','Digit0','Space','Enter'])assert.equal(seedKey(code,0,3),undefined)
 assert.equal(seedKey('ArrowRight',-1,0),undefined)
})
