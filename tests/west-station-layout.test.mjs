import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout,station,stationDoor,stationBlocked,stationReserved,nearStation,stationTreeMap} from '../src/world/city/city.ts'
import {westStation,westStationDoor,westStationApproach,westStationConflicts} from '../src/world/homestead/west-station-geometry.js'
import {walkingGround} from '../src/world/travel/journey.ts'
import {townBlocked,clearTownGround} from '../src/world/plaza/new-town.ts'
import {mapGuides} from '../src/render/isle-map/guide-data.ts'
import {canTill} from '../src/world/farming/free-farm.ts'
import {freeGround} from '../src/world/plaza/village-decor.ts'
import {settlement} from '../src/world/land/settlement.ts'
test('opt-in station shares map goal, physical boarding, original reserved footprint and safe fallbacks',()=>{
 try{
  setWestStationLayout(true)
  assert.deepEqual(station,westStation)
  assert.deepEqual(stationDoor,westStationDoor)
  assert.deepEqual(mapGuides('home',0).find(g=>g.key==='station').goal,westStationDoor)
  assert.ok(nearStation(stationDoor.x,stationDoor.z))
  assert.ok(!nearStation(28.5,-70.9))
  assert.ok(stationBlocked(westStation.x,westStation.z))
  assert.ok(stationReserved(28.5,-75))
  assert.deepEqual(stationTreeMap(-50,-88),[-47.5,-88])
  for(const [i,[x,z]] of westStationApproach.slice(1).entries()){
   const [a,b]=westStationApproach[i],n=Math.ceil(Math.hypot(x-a,z-b)*4)
   for(let j=0;j<=n;j++){
    const u=a+(x-a)*j/n,v=b+(z-b)*j/n
    assert.equal(walkingGround('home',0,u,v),6.9)
    assert(!stationBlocked(u,v));assert(!townBlocked(u,v))
   }
  }
  assert(!freeGround(-50,-103))
  assert(!canTill(settlement(null),'home',0,{x:-48,z:-102}))
 }finally{setWestStationLayout(false)}
 assert.deepEqual(station,{x:28.5,z:-75})
 assert.ok(nearStation(stationDoor.x,stationDoor.z))
})
test('stale activation preflight never relocates decor or converts planted crops to seeds',()=>{
 const s=settlement(null);s.decor=[['fishtub',-50,-103,0]]
 s.freePlots=[{region:'home',seed:0,x:-48,z:-102,crop:1,watered:1234,dug:true}]
 const before=structuredClone(s)
 try{setWestStationLayout(true);assert.equal(westStationConflicts(s).plots.length,1);assert.equal(clearTownGround(s),0);assert.deepEqual(s,before)}
 finally{setWestStationLayout(false)}
})
