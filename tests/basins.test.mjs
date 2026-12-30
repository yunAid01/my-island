import {test} from 'node:test'
import assert from 'node:assert/strict'
import {basins,depthAt} from '../src/world/land/basins.ts'
import {span,ground} from '../src/world/travel/journey.ts'
import {waterTarget} from '../src/world/waterpark/waters.ts'
test('the suspension deck is continuous and permits casts over the ropes',()=>{
 for(let x=-17;x<17;x+=.2)assert.notEqual(ground('amazon',0,x,0),null)
 assert.equal(waterTarget('amazon',0,0,0,0)?.kind,'lake')
 // The home island's middle bridge is gone: open water all the way across.
 for(let x=-94;x<-68;x+=.5)assert.equal(ground('home',0,x,0),null)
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