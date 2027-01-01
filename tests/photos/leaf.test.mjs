import assert from 'node:assert/strict'
import test from 'node:test'
import {hangers,sweep,turned} from '../../src/world/photos/leaf.ts'
test('photos turn both ways and go round at the ends',()=>{
 assert.deepEqual([turned(0,1,3),turned(2,1,3),turned(0,-1,3),turned(0,1,1),turned(0,1,0)],[1,0,2,0,0])
})
test('only people with a photo on the wall are offered, each once',()=>{
 assert.deepEqual(hangers([{seat:4},{seat:0},{seat:4},{seat:2}]),[0,2,4]);assert.deepEqual(hangers([]),[])
})
test('a sweep turns the page, a tap or an upward pull does not',()=>{
 assert.deepEqual([sweep(-80,10),sweep(80,-10),sweep(-20,0),sweep(-60,90)],[1,-1,0,0])
})
