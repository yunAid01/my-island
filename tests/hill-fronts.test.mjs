import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout,stationBlocked} from '../src/world/city/city.ts'
import * as hill from '../src/world/homestead/highland.ts'
import {westStation} from '../src/world/homestead/west-station-geometry.js'
import {expressRail as rail} from '../src/world/homestead/west-express.ts'
import {hillHamletHomes,hillHamletSolid,selectHillHamlet} from '../src/world/residents/club/hill-hamlet.ts'
import {nearClubHome} from '../src/world/residents/club/homes.ts'
import {hillClubStops} from '../src/world/residents/club/hill-days.ts'

test('cliff fence terminates flush at each outer railway curb, never across the rails',t=>{
 setWestStationLayout(true)
 t.after(()=>setWestStationLayout(false))
 const axis=westStation.x+rail.center,ends=new Set()
 for(const {from:[a,b],to:[u,v]} of hill.activeCliffGuards()){
  if(Math.max(b,v)>-135)continue
  assert.ok((a-axis)*(u-axis)>0,'no segment crosses the train')
  for(const [x,z] of [[a,b],[u,v]]){
   const space=Math.abs(x-axis)-rail.half
   assert.ok(space>=.245,'even the widest stone footing clears the deck')
   if(space<.32){ends.add(Math.sign(x-axis));assert.ok(hill.northGuardBlocked(x,z))}
  }
 }
 assert.deepEqual(ends,new Set([-1,1]))
 assert.ok(stationBlocked(axis,-145))
 assert.equal(hill.northGuardBlocked(axis,-144.97),false)
 setWestStationLayout(false)
 assert.equal(hill.activeCliffGuards(),hill.highlandCliffGuards)
 assert.ok(hill.northGuardBlocked(axis,-144.97))
})

test('only the two small hill houses face north, including their porches and visitor targets',t=>{
 selectHillHamlet(4)
 t.after(()=>selectHillHamlet(0))
 for(const h of hillHamletHomes){
  const dir=h.id==='taeyoung'?1:-1
  assert.equal(Math.sign(h.door.z-h.z),dir)
  assert.equal(nearClubHome(h.x,h.door.z)?.id,h.id)
  assert.equal(nearClubHome(h.x,2*h.z-h.door.z),undefined)
  const stop=hillClubStops[h.id][0]
  assert.equal(stop.z,h.door.z)
  assert.equal(Math.cos(stop.yaw),dir)
  if(dir<0){
   assert.ok(hillHamletSolid(h.x,h.z-2.6))
   assert.ok(!hillHamletSolid(h.x,h.z+2.6))
  }
 }
})
