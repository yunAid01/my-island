import test from 'node:test'
import assert from 'node:assert/strict'
import {finish,purse} from '../../../src/world/slow-work.ts'
import {coupleAt,coupleStay,prepareCouple} from '../../../src/world/residents/couple/days.ts'

test('a purse stops at its share of the frame and carries on in the next',()=>{
 let ms=0,steps=0
 const work=(function*(){for(let i=0;i<5;i++){ms+=2;steps++;yield}return 'done'})(),spend=purse(()=>ms)
 assert.equal(spend(work,1,4),false);assert.equal(steps,2)
 assert.equal(spend(work,1,4),false);assert.equal(steps,2,'the same frame gets no second share')
 assert.equal(spend(work,2,100),true);assert.equal(steps,5)
 assert.equal(finish((function*(){yield;return 7})()),7)
})
test('a walk prepared ahead is there at once',()=>{
 finish(prepareCouple('jiwon',0,1))
 const from=performance.now();coupleAt('jiwon',coupleStay+3)
 const ready=performance.now()-from
 const again=performance.now();coupleAt('yejin',coupleStay+3)
 assert.ok(ready<(performance.now()-again)/3)
})
