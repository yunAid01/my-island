import test from 'node:test'
import assert from 'node:assert/strict'
import {travelDestination,canFollowDestination,travelArrivalPoint} from '../src/world/travel/travel-companion.ts'
import {lineOpen} from '../src/world/travel/station-lines.ts'
import {cityClear,cityEntry} from '../src/world/city/city.ts'
import {parkClear} from '../src/world/park/theme-park.ts'
import {parkEntryClear} from '../src/world/park/park-entry.ts'
test('crew can follow from home to a walking city or park, not to a moving journey',()=>{
 for(const place of ['city','park']){
  const peer={zone:'travel',[place]:true}
  // A friend on an older page may be in a city that is closed here.
  assert.equal(travelDestination(peer),lineOpen(place)?place:null)
  assert.equal(canFollowDestination(peer,true),lineOpen(place))
  assert.equal(canFollowDestination(peer,false),false)
 }
 for(const peer of [{zone:'travel'},{zone:'travel',city:true,park:true},{zone:'room'},{zone:'home',city:true}]){
  assert.equal(travelDestination(peer),null)
  assert.equal(canFollowDestination(peer,true),peer.zone==='home')
 }
 assert.equal(canFollowDestination({zone:'home'},false),true)
})
test('each travelling seat arrives on its own clear point',()=>{
 for(const [origin,clear] of [[cityEntry,cityClear],[{x:0,z:13},(x,z)=>parkClear(x,z)&&parkEntryClear(x,z,()=>true)]]){
  const points=[0,1,2,3].map(role=>travelArrivalPoint(origin,role,clear))
  assert.equal(new Set(points.map(p=>p.x)).size,4)
  assert.ok(points.every(p=>clear(p.x,p.z)))
  assert.deepEqual(travelArrivalPoint(origin,1,()=>false),origin)
 }
})
