import test from 'node:test'
import assert from 'node:assert/strict'
import {cakeMystery} from '../../../../src/world/residents/dialogue/cake-mystery.ts'
test('the cake mystery has three ordered evidence actions and only then a reveal',()=>{
 const game=cakeMystery()
 assert.equal(game.inspect('0','fork'),false)
 assert.equal(game.inspected('0'),0)
 assert.equal(game.inspect('0','plate'),true)
 assert.equal(game.inspect('0','plate'),false)
 assert.equal(game.inspect('0','fork'),true)
 assert.equal(game.reveal('0'),false)
 assert.equal(game.inspect('0','game'),true)
 assert.equal(game.reveal('0'),true)
 assert.equal(game.reveal('0'),false)
 assert.equal(game.completed('0'),true)
 assert.equal(game.completed('1'),false)
})
test('mystery receipts are bounded, resume mid-investigation and ignore arbitrary actor keys',()=>{
 const game=cakeMystery({'0':2,'1':999,'2':4,'3':-1,'evil':3})
 assert.equal(game.inspected('0'),2)
 assert.equal(game.completed('2'),true)
 assert.equal(game.inspected('1'),0)
 assert.equal(game.inspect('evil','plate'),false)
 assert.equal(game.inspect('0','game'),true)
 const resumed=cakeMystery(game.snapshot())
 assert.equal(resumed.inspected('0'),3)
 assert.equal(resumed.reveal('0'),true)
})
