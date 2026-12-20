import {test} from 'node:test'
import assert from 'node:assert/strict'
import {basins,depthAt} from '../src/world/basins.ts'
import {span,ground} from '../src/world/journey.ts'
import {waterTarget} from '../src/world/waters.ts'
test('the two suspension decks are continuous and permit casts over the ropes',()=>{
 for(const [id,c] of [['home',-11.5*span],['amazon',0]]){
  for(let x=-17;x<17;x+=.2)assert.notEqual(ground(id,0,c+x,0),null)
  assert.equal(waterTarget(id,0,c,0,0)?.kind,'lake')
 }
})
test('distinct banks and wading pools use the same footprint for walking and fishing',()=>{
 const colors=new Set()
 for(const b of basins){
  colors.add(b.tint)
  assert.equal(depthAt(b.id,b.x,b.z),b)
  assert.equal(ground(b.id,0,b.x,b.z)===null,!b.shallow,b.id)
  assert.equal(depthAt(b.id,b.x,b.z+b.r*2),undefined)
 }
 assert.equal(colors.size,basins.length)
})