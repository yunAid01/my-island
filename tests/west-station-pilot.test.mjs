import test from 'node:test'
import assert from 'node:assert/strict'
import {westStation,westStationDoor,westStationLot,westStationApproach,westStationReserved,westStationBlocked,westStationBoarding,westStationConflicts} from '../src/world/homestead/west-station.ts'
import {station,stationDoor,nearStation,stationReserved} from '../src/world/city.ts'
import {districtLane} from '../src/world/harbor-district.ts'
import {walkingGround} from '../src/world/journey.ts'
import {wideBlocked,wideReserved} from '../src/world/homestead/reserved.ts'
import {townBlocked,clearTownGround} from '../src/world/new-town.ts'
import {freeGround} from '../src/world/village-decor.ts'
import {canTill} from '../src/world/free-farm.ts'
import {settlement} from '../src/world/settlement.ts'
import {railNear} from '../src/world/island-rail/line.ts'

test('west site and approach are dry, level, free of static fixtures and away from loop railway',()=>{
 const b=westStationLot
 for(let x=b.left;x<=b.right;x+=.25)for(let z=b.back;z<=b.front;z+=.25){
  assert.equal(walkingGround('home',0,x,z),6.9)
  assert.ok(!wideBlocked(x,z)&&!townBlocked(x,z)&&!wideReserved(x,z,.4))
  assert.equal(railNear(x,z),undefined)
 }
 for(const [i,[u,v]] of westStationApproach.slice(1).entries()){
  const [a,b]=westStationApproach[i],n=Math.ceil(Math.hypot(u-a,v-b)*4)
  for(let j=0;j<=n;j++){
   const t=j/n,x=a+(u-a)*t,z=b+(v-b)*t
   assert.equal(walkingGround('home',0,x,z),6.9)
   assert.ok(!wideBlocked(x,z)&&!townBlocked(x,z)&&!westStationBlocked(x,z))
  }
 }
 assert.deepEqual(westStationApproach.at(-1),[westStationDoor.x,westStationDoor.z])
 assert.ok(districtLane(...westStationApproach[0]))
})
test('rotated footprint, door, and boarding all follow the same quarter-turn',()=>{
 assert.equal(westStation.yaw,Math.PI/2)
 assert.deepEqual(westStationDoor,{x:-45.9,z:-100})
 for(const z of [-8,0,8])for(const x of [-4,0,2])assert.ok(westStationBlocked(westStation.x+x,westStation.z+z))
 assert.ok(!westStationBlocked(westStationDoor.x,westStationDoor.z))
 assert.ok(westStationBoarding(westStationDoor.x,westStationDoor.z))
 assert.ok(!westStationBoarding(westStation.x,westStation.z+4.1))
 assert.ok(!westStationReserved(-54,-112,.4))
})
test('alternate site remains inactive; current boarding, route and reservations still work',()=>{
 assert.deepEqual(station,{x:28.5,z:-75})
 assert.ok(nearStation(stationDoor.x,stationDoor.z))
 assert.ok(!nearStation(westStationDoor.x,westStationDoor.z))
 assert.ok(!stationReserved(westStation.x,westStation.z))
 assert.ok(freeGround(-50,-103))
 assert.ok(canTill(settlement(null),'home',0,{x:-48,z:-102}))
})
test('new footprint detects placed decor and home crops without touching either save',()=>{
 const s=settlement(null)
 s.decor=[['fishtub',-50,-103,0],['fishtub'],['cropbarrel',-22,-125,0]]
 s.freePlots=[{region:'home',seed:0,x:-48,z:-102,crop:1,watered:1234,dug:true},{region:'lava',seed:0,x:-48,z:-102,crop:2,watered:1948,dug:true}]
 const before=structuredClone(s)
 assert.deepEqual(westStationConflicts(s),{decor:[{i:0,x:-50,z:-103}],plots:[{x:-48,z:-102}]})
 assert.deepEqual(s,before)
 assert.ok(westStationReserved(-38,-99))
 clearTownGround(s)
 assert.deepEqual(s.decor,before.decor)
 assert.deepEqual(s.freePlots,before.freePlots)
})
