import test from 'node:test'
import assert from 'node:assert/strict'
import * as legacyOnline from '../src/world/cards/rooms/online-cards.ts'
import * as online from '../src/world/cards/rooms/online-cards.ts'
import * as legacyGesture from '../src/world/cards/deck/card-gesture.ts'
import * as gesture from '../src/world/cards/deck/card-gesture.ts'
import * as legacyFair from '../src/world/cards/rules/fair-cards.ts'
import * as fair from '../src/world/cards/rules/fair-cards.ts'
import * as legacyArt from '../src/render/cards/art/boksul-card-art.ts'
import * as art from '../src/render/cards/art/boksul-card-art.ts'

test('shared card compatibility entry points expose the original canonical objects, not duplicate state or wrappers',()=>{
 for(const [legacy,canonical] of [[legacyOnline,online],[legacyGesture,gesture],[legacyFair,fair],[legacyArt,art]]){
  assert.deepEqual(Object.keys(legacy),Object.keys(canonical))
  for(const key of Object.keys(legacy))assert.equal(legacy[key],canonical[key],key)
 }
})
