import test from 'node:test'
import assert from 'node:assert/strict'
import {isIsle,islesOpen,lineOpen,openLines,playLines,stationLines} from '../src/world/travel/station-lines.ts'
import {canFollowDestination,travelDestination} from '../src/world/travel/travel-companion.ts'
import {outbound} from '../src/world/travel/travel-fares.ts'
import {openVisits,visits} from '../tools/island-visits.mjs'
test('언덕항구 sends its liner to the original 꾸버랜드 and nowhere else',()=>{
 assert.deepEqual(openLines,['park']);assert.equal(islesOpen(),false)
 for(const id of ['dankook','kkuber-land','future-city','city','nowhere'])assert.equal(lineOpen(id),false,id)
 assert.deepEqual(openVisits,[],'closed islands are not packed for download')
})
test('the closed islands stay in the code, ready to be opened again',()=>{
 assert.deepEqual(stationLines.map(l=>l.name),['단국섬','꾸버랜드','미래도시'])
 assert.deepEqual(stationLines.map(l=>l.id),visits)
 assert.ok(stationLines.every(l=>isIsle(l.id))&&playLines.every(l=>!isIsle(l.id)))
 assert.ok(playLines.find(l=>l.id==='city').way.includes(String(outbound.city)))
})
test('friends can be followed to 꾸버랜드, but not to a closed 미래도시 on an older page',()=>{
 assert.equal(travelDestination({zone:'travel',park:true}),'park')
 assert.equal(travelDestination({zone:'travel',city:true}),null)
 assert.equal(canFollowDestination({zone:'travel',park:true},true),true)
 assert.equal(canFollowDestination({zone:'travel',city:true},true),false)
})
