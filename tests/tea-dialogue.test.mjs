import test from 'node:test'
import assert from 'node:assert/strict'
import {teaOpening,teaPage,teaChoice,teaFlavors} from '../src/world/homes/room-activities.ts'

test('tea choices lead to a personal sip and leave a new cup optional',()=>{
 const menu=teaPage(teaOpening)
 assert.equal(menu.options.length,3)
 const memories=new Set()
 for(const [i,blend] of teaFlavors.entries())for(const mood of [0,1,2]){
  const ask=teaChoice(teaOpening,i)
  assert.equal(ask.stage,'mood')
  assert.ok(teaPage(ask).line.includes(blend.name))
  const sip=teaChoice(ask,mood)
  assert.equal(sip.stage,'sip')
  memories.add(teaPage(sip).line)
  const note=teaChoice(sip,0)
  assert.equal(note.stage,'note')
  assert.ok(teaPage(note).line.length>6)
  assert.equal(teaChoice(note,0),undefined)
  assert.deepEqual(teaChoice(note,1),teaOpening)
 }
 assert.equal(memories.size,9)
})
test('unknown or stale dialogue choices cannot skip the current page',()=>{
 for(const index of [-1,.2,4,NaN])assert.equal(teaChoice(teaOpening,index),teaOpening)
})
