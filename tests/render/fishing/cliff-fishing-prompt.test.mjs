import test from 'node:test'
import assert from 'node:assert/strict'
import {waterAhead} from '../../../src/render/fishing/angling/water-ahead.ts'
import {hillFishingGoal} from '../../../src/world/homestead/hill-park.ts'
import {ground} from '../../../src/world/travel/journey.ts'
test('even within the prompt cache interval a high cliff cannot inherit a pier fishing prompt',()=>{
 const {x,z}=hillFishingGoal,y=ground('home',0,x,z)
 assert.ok(waterAhead('home',0,x,z,Math.PI,0,y))
 assert.equal(waterAhead('home',0,-62,-100,Math.PI,.01,6.9),null)
 assert.ok(waterAhead('home',0,x,z,Math.PI,.02,y))
})
