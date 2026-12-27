import test from 'node:test'
import assert from 'node:assert/strict'
import {isIsle,lineOpen,playLines,stationLines} from '../src/world/station-lines.ts'
import {outbound} from '../src/world/travel-fares.ts'
import {visits} from '../tools/island-visits.mjs'
test('꾸익역 offers three islands to look around and keeps the two places to play',()=>{
 assert.deepEqual(stationLines.map(l=>l.name),['단국섬','꾸버랜드','미래도시'])
 assert.deepEqual(stationLines.map(l=>l.id),visits,'every island on the board has a packed model')
 assert.ok(stationLines.every(l=>lineOpen(l.id)&&isIsle(l.id)))
 assert.ok(playLines.every(l=>lineOpen(l.id)&&!isIsle(l.id)))
 assert.ok(playLines.find(l=>l.id==='city').way.includes(String(outbound.city)))
 assert.equal(lineOpen('nowhere'),false)
})
