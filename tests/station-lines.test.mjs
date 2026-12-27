import test from 'node:test'
import assert from 'node:assert/strict'
import {lineOpen,stationLines} from '../src/world/station-lines.ts'
import {outbound} from '../src/world/travel-fares.ts'
test('꾸익역 offers three islands and only sends travellers to finished ones',()=>{
 assert.deepEqual(stationLines.map(l=>l.name),['단국섬','꾸버랜드','미래도시'])
 for(const l of stationLines)assert.equal(lineOpen(l.id),l.way!=='준비 중')
 assert.ok(lineOpen('park')&&lineOpen('city'))
 assert.ok(stationLines.find(l=>l.id==='city').way.includes(String(outbound.city)))
 assert.equal(lineOpen('nowhere'),false)
})
