import test from 'node:test'
import assert from 'node:assert/strict'
import {performanceEvent} from '../../../../src/world/residents/dialogue/performance-event.ts'
test('only an armed actor performing locally for eight continuous seconds earns K03',()=>{
 const e=performanceEvent()
 assert.equal(e.arm('0'),true)
 assert.equal(e.arm('0'),false)
 for(let i=0;i<40;i++)assert.equal(e.tick('0',.2,false).changed,false)
 for(let i=0;i<35;i++)assert.equal(e.tick('0',.2,true).changed,false)
 assert.equal(e.tick('0',.2,false).watching,false)
 for(let i=0;i<39;i++)assert.equal(e.tick('0',.2,true).changed,false)
 assert.equal(e.tick('0',.2,true).changed,true)
 assert.equal(e.completed('0'),true)
 assert.equal(e.completed('1'),false)
 assert.equal(e.tick('0',.2,true).watching,true)
 e.tick('0',0,false)
 assert.equal(e.tick('0',.2,true).watching,false)
})
test('restore includes only bounded event state, not unfinished frame time or unknown actor',()=>{
 const e=performanceEvent({'0':1,'1':2,'2':999,'name':1})
 assert.equal(e.completed('1'),true)
 assert.equal(e.armed('2'),false)
 assert.equal(e.tick('name',100,true).watching,false)
 assert.equal(e.tick('0',100,true).changed,false)
 assert.equal(e.completed('0'),false)
 assert.equal(performanceEvent(e.snapshot()).armed('0'),true)
})
