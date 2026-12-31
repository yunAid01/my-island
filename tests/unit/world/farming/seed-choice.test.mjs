import test from 'node:test'
import assert from 'node:assert/strict'
import {firstChoice,seedChoices,seedKey} from '../../../../src/world/farming/seed-choice.ts'

test('own beds offer every seed: those in the bag with their count, the rest at their price',()=>{
 assert.deepEqual(seedChoices('own',[3,0,2,1],100).map(c=>[c.name,c.count,c.price]),[['당근',3,undefined],['토마토',0,8],['호박',2,undefined],['벼',1,undefined]])
 assert.deepEqual(seedChoices('own',undefined,9).map(c=>[c.price,!!c.short]),[[5,false],[8,false],[10,true],[12,true]])
})
test('the shared row gives seeds away and leaves rice out while friends tend it',()=>{
 assert.deepEqual(seedChoices('free',undefined).map(c=>[c.crop,c.count,c.price]),[0,1,2,3].map(i=>[i,undefined,undefined]))
 assert.deepEqual(seedChoices('shared',undefined).map(c=>c.crop),[0,1,2])
})
test('the last seed sown is offered first, or the first one that can be had',()=>{
 assert.equal(firstChoice(seedChoices('own',[3,0,2,1],0),2),2)
 assert.equal(firstChoice(seedChoices('own',[0,0,2,1],0),1),2)
 assert.equal(firstChoice([],2),0)
})
test('arrows go round the row and numbers pick only seeds that are there',()=>{
 assert.deepEqual(seedKey('ArrowRight',2,3),{at:0})
 assert.deepEqual(seedKey('ArrowLeft',0,3),{at:2})
 assert.deepEqual(seedKey('Digit2',0,3),{at:1,pick:true})
 for(const code of ['Digit4','Digit0','Space','Enter'])assert.equal(seedKey(code,0,3),undefined)
 assert.equal(seedKey('ArrowRight',-1,0),undefined)
})
