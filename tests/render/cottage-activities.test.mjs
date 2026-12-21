import test from 'node:test'
import assert from 'node:assert/strict'
import {activityArt} from '../../src/render/cottage-activities.ts'
import {residents} from '../../src/world/neighbors.ts'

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
