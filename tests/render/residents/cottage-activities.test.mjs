import test from 'node:test'
import assert from 'node:assert/strict'
import {activityArt} from '../../../src/render/residents/home/cottage-activities.ts'
import {residents} from '../../../src/world/residents/roster/neighbors.ts'

test('each album has an illustrated postcard and each tea has three preparation stages',()=>{
 const albums=new Set()
 for(const [person] of residents){
  const card=activityArt(person.id,'shelf',0,0)
  assert.match(card,/^<svg/)
  albums.add(card)
  const cups=new Set([1,2,3].map(step=>activityArt(person.id,'tea',step,1)))
  assert.equal(cups.size,3)
 }
 assert.equal(albums.size,5)
})

test('the prepared tea reflects the chosen blend and pairing without changing its cup',()=>{
 const mixes=new Set()
 for(const [person] of residents){
  for(const choice of [0,1]){
   const plain=activityArt(person.id,'tea',2,choice)
   const paired=activityArt(person.id,'tea',2,choice,1)
   assert.notEqual(plain,paired)
   assert.doesNotMatch(plain,/undefined|NaN/)
   mixes.add(plain.match(/<ellipse[^>]*fill="(#[a-f0-9]+)"/i)[1])
  }
 }
 assert.equal(mixes.size,10)
})
