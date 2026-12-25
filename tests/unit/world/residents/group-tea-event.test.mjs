import test from 'node:test'
import assert from 'node:assert/strict'
import {groupTeaEvent} from '../../../../src/world/residents/dialogue/group-tea-event.ts'
test('H02 requires both actual NPCs and an identified actor, never another group',()=>{
 const tea=groupTeaEvent()
 assert.equal(tea.begin('0',[0,1]),false)
 assert.equal(tea.begin('0',[3]),false)
 assert.equal(tea.begin('x',[3,4]),false)
 assert.equal(tea.begin('0',[4,3]),true)
 for(let i=0;i<15;i++)assert.equal(tea.tick('0',[3,4],.1).changed,false)
 assert.equal(tea.tick('0',[3,4],.1).changed,true)
 assert.equal(tea.completed('0'),true)
 assert.equal(tea.completed('1'),false)
 assert.equal(tea.begin('0',[3,4]),false)
 assert.equal(groupTeaEvent(tea.snapshot()).completed('0'),true)
})
test('closing the gathering or replacing a resident cancels an incomplete shared tea',()=>{
 const tea=groupTeaEvent()
 tea.begin('0',[3,4]);tea.tick('0',[3,4],.5)
 assert.equal(tea.tick('0',[4],1).snack,undefined)
 assert.equal(tea.completed('0'),false)
 assert.equal(tea.begin('0',[3,4]),true)
 assert.equal(tea.tick('1',[3,4],1).snack,undefined)
 assert.equal(tea.completed('1'),false)
})
