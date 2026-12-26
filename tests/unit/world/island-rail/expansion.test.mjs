import test from 'node:test'
import assert from 'node:assert/strict'
import {annex,annexStops,annexRailPoints,annexCrossings,annexLine,annexRailLength,expansionEntrance,expansionPlots,expansionGround,expansionMetric,safeCrossingExit,crossingShut} from '../../../../src/world/island-rail/expansion.ts'
import {boardRail,railTime,railSeat,railPeriod} from '../../../../src/world/island-rail/service.ts'
import {ground,walkingGround} from '../../../../src/world/journey.ts'
import {bufferedRoute} from '../../../../src/world/footpath.ts'
import {readSpot} from '../../../../src/world/resume.ts'
import {freeGround} from '../../../../src/world/village-decor.ts'
test('the new land is strictly outside old walkable terrain and does not alter canonical farm ground',()=>{
 for(let x=100;x<176;x+=.5)for(let z=-96;z<-9;z+=.5)if(expansionMetric(x,z)<1.04){
  assert.equal(ground('home',0,x,z),null)
  assert.equal(freeGround(x,z),false)
 }
 assert.ok(annexRailPoints.every(p=>expansionMetric(p.x,p.z)<.86))
 const ok=(x,z)=>walkingGround('home',0,x,z)!==null
 for(const s of annexStops){
  assert.ok(bufferedRoute(expansionEntrance,s.goal,ok).length,s.id)
  assert.ok(readSpot({zone:'home',seed:0,...s.goal,yaw:0}))
 }
 for(const p of expansionPlots){
  assert.equal(expansionGround(p.x,p.z),null)
  assert.ok(bufferedRoute(expansionEntrance,{x:p.x,z:p.z+3.9},ok).length)
 }
 assert.ok(bufferedRoute({x:0,z:1.6},expansionEntrance,ok).length)
})
test('five station visits form a full loop; each role boards only at a stopped coach',()=>{
 const seen=new Set()
 for(let t=0;t<railPeriod;t+=.2){
  const f=railTime(t)
  assert.ok(f.distance>=0&&f.speed>=0)
  if(!f.stop)continue
  seen.add(f.stop.id)
  for(const role of [0,1,2,3]){
   const trip=boardRail(t,role,f.stop)
   assert.equal(trip.from,f.stop.id)
   assert.equal(trip.to,f.next.id)
   assert.equal(trip.role,role)
  }
  const seats=[0,1,2,3].map(role=>railSeat(f.distance,role))
  assert.equal(new Set(seats.map(p=>p.x+','+p.z)).size,4)
  assert.ok(seats.every(p=>Number.isFinite(p.y)&&p.y>annex.y))
 }
 assert.equal(seen.size,5)
 assert.equal(boardRail(0,4,annexStops[0]),undefined)
 assert.deepEqual(annexLine(0),annexLine(annexRailLength))
})
test('only signed crossings open the walking barrier and occupied crossing clears before the train',()=>{
 for(const c of annexCrossings){
  assert.ok(expansionGround(c.x,c.z)!==null)
  assert.ok(crossingShut(c.distance,c.distance-12))
  assert.ok(!crossingShut(c.distance,c.distance+25))
  const escape=safeCrossingExit(c.distance-12,c.x,c.z)
  assert.ok(escape&&Math.abs(escape.x-c.x)>2&&Number.isFinite(expansionGround(escape.x,escape.z)))
 }
})
