import test from 'node:test'
import assert from 'node:assert/strict'
import {trainRide} from '../../src/render/island-wide/ride.ts'
import {setRailClock} from '../../src/world/island-rail/footing.ts'
import {stops,stopPoint} from '../../src/world/island-rail/stops.ts'
import {trainAt,waitFor,restTime,lapTime} from '../../src/world/island-rail/timetable.ts'

test('native platform prompt counts every second using the same service clock',()=>{
 const ride=trainRide(()=>{}),t=0
 const stop=stops.findIndex((_,i)=>waitFor(i,t)>116)
 assert.ok(stop>=0)
 const arrival=t+waitFor(stop,t),p=stopPoint(stops[stop],0,-2)
 for(const left of [114.8,113.8,112.8,3.4,.2]){
  setRailClock(arrival-left)
  assert.equal(ride.nearby(p.x,p.z,()=>{}).label,'열차 약 '+Math.ceil(left)+'초 뒤 도착')
 }
 // No decrement counter to accumulate drift: jump over suspended seconds.
 setRailClock(arrival-37.25)
 assert.equal(ride.nearby(p.x,p.z,()=>{}).label,'열차 약 38초 뒤 도착')
 setRailClock(arrival+.01)
 assert.equal(waitFor(stop,arrival+.01),0)
 assert.equal(ride.nearby(p.x,p.z,()=>{}).label,'섬 순환 열차 타기')
 setRailClock(arrival+restTime-.1)
 assert.equal(ride.nearby(p.x,p.z,()=>{}).label,'섬 순환 열차 타기')
 setRailClock(arrival+restTime+.1)
 assert.ok(waitFor(stop,arrival+restTime+.1)>1)
 assert.equal(ride.nearby(p.x,p.z,()=>{}).label,'열차 약 '+Math.ceil(waitFor(stop,arrival+restTime+.1))+'초 뒤 도착')
 assert.ok(lapTime>115)
})
test('latest clock drives click notice and board guard, even after a paused display',()=>{
 const messages=[],ride=trainRide(s=>messages.push(s)),stop=trainAt(0).next,p=stopPoint(stops[stop],0,-2)
 const arrival=waitFor(stop,0)
 setRailClock(arrival-9.9)
 const action=ride.nearby(p.x,p.z,()=>{})
 setRailClock(arrival-3.2);action.run()
 assert.ok(messages.at(-1).includes('4초'))
 setRailClock(arrival+.05);const boarding=ride.nearby(p.x,p.z,()=>{})
 setRailClock(arrival+restTime+.1);boarding.run()
 assert.equal(ride.riding(),false)
})
