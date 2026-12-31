import test from 'node:test'
import assert from 'node:assert/strict'
import {survey} from '../tools/surveyed-walks.mjs'
import {surveyIslands} from '../tools/surveyed-island-paths.mjs'
import {islandLegs} from '../src/world/land/surveyed-path-legs.ts'
import {surveyedLegs} from '../src/world/residents/life/surveyed-legs.ts'
test('the book of neighbours\' ways is what a fresh search of the island finds; if not, run tools/surveyed-walks.mjs',()=>{
 const fresh=survey()
 assert.ok(Object.keys(fresh).length>=20)
 assert.ok(Object.values(fresh).every(way=>way.length),'every way arrives')
 assert.deepEqual(surveyedLegs,fresh)
})
test('the book of island lanes is what a fresh search of the eight islands finds; if not, run tools/surveyed-island-paths.mjs',()=>{
 const fresh=surveyIslands()
 assert.equal(new Set(Object.keys(fresh).map(key=>key.split(' ')[0])).size,8)
 assert.deepEqual(islandLegs,fresh)
})
