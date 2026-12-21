import test from 'node:test'
import assert from 'node:assert/strict'
import {residents} from '../src/world/neighbors.ts'
import {createActivity} from '../src/world/cottage-activities.ts'

test('each cottage has three personal conversations, a photo to turn and a distinct hobby',()=>{
 const books=new Set(),hobbies=new Set()
 for(const [resident] of residents){
  const talk=createActivity(resident.id,'host')
  assert.equal(talk.page().name,resident.name)
  assert.equal(talk.page().choices.length,3)
  const lines=new Set()
  for(let i=0;i<3;i++){
   assert.ok(talk.choose(i))
   const answer=talk.page()
   assert.equal(answer.choices.length,0)
   assert.ok(resident.lines.some(line=>answer.words.includes(line)))
   lines.add(answer.words)
   talk.restart()
  }
  assert.equal(lines.size,3)
  const shelf=createActivity(resident.id,'shelf')
  assert.ok(shelf.choose(0))
  books.add(shelf.page().words)
  assert.equal(shelf.page().choices.length,0)
  const hobby=createActivity(resident.id,'hobby')
  hobbies.add(hobby.page().title)
  const branches=hobby.page().choices
  const results=new Set()
  assert.ok(branches.length>=2)
  branches.forEach((_,i)=>{
   hobby.restart()
   assert.ok(hobby.choose(i))
   assert.ok(hobby.choose(0))
   results.add(hobby.page().words)
   assert.equal(hobby.page().choices.length,0)
  })
  assert.equal(results.size,branches.length)
 }
 assert.equal(hobbies.size,5)
 assert.equal(books.size,5)
})

test('choose an infusion, steep and share once, then start again with a different tea',()=>{
 for(const [resident] of residents){
  const tea=createActivity(resident.id,'tea'),first=tea.page()
  for(const i of [NaN,-1,.1,99])assert.equal(tea.choose(i),false)
  assert.deepEqual(tea.page(),first)
  const outcomes=new Set()
  for(let i=0;i<first.choices.length;i++){
   assert.ok(tea.choose(i))
   assert.match(tea.page().choices[0],/우리기/)
   assert.ok(tea.choose(0))
   assert.match(tea.page().choices[0],/나눠 마시기/)
   assert.ok(tea.choose(0))
   assert.equal(tea.choose(0),false)
   outcomes.add(tea.page().words)
   tea.restart()
   assert.deepEqual(tea.page(),first)
  }
  assert.ok(outcomes.size>=2)
 }
})
