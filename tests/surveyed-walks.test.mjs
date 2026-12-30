import test from 'node:test'
import assert from 'node:assert/strict'
import {survey} from '../tools/surveyed-walks.mjs'
import {surveyedLegs} from '../src/world/residents/life/surveyed-legs.ts'
test('the book of neighbours\' ways is what a fresh search of the island finds; if not, run tools/surveyed-walks.mjs',()=>{
 const fresh=survey()
 assert.ok(Object.keys(fresh).length>=20)
 assert.ok(Object.values(fresh).every(way=>way.length),'every way arrives')
 assert.deepEqual(surveyedLegs,fresh)
})
