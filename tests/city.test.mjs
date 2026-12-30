import test from 'node:test'
import assert from 'node:assert/strict'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
import {homeLots} from '../src/world/talk/community.ts'
import {ground} from '../src/world/travel/journey.ts'
import {highlandLevel} from '../src/world/homestead/highland.ts'
import {station,stationDoor,stationBlocked,nearStation,cityEntry,cityClear,cityStep,cityBuildings,trafficAt,railAt} from '../src/world/city/city.ts'
test('country station reserves the depot while its boarding approach is dry',()=>{
 assert.equal(ground('home',0,station.x,station.z),highlandLevel)
 assert.equal(ground('home',0,stationDoor.x,stationDoor.z),highlandLevel)
 assert.ok(stationBlocked(station.x,station.z))
 assert.ok(!stationBlocked(stationDoor.x,stationDoor.z))
 assert.ok(nearStation(stationDoor.x,stationDoor.z))
})
test('city arrival can walk, cannot clip through buildings or leave the district',()=>{
 assert.ok(cityClear(cityEntry.x,cityEntry.z))
 assert.ok(cityBuildings.every(p=>!cityClear(p.x,p.z)))
 assert.ok(!cityClear(62,0));assert.ok(!cityClear(0,-40));assert.ok(!cityClear(0,52))
 const p=cityStep(cityEntry,1,0,.05)
 assert.ok(p.x>cityEntry.x)
 const old={x:4.4,z:-6}
 assert.ok(cityClear(old.x,old.z))
 assert.deepEqual(cityStep(old,1,0,.05),old)
})
test('moving trains and lane traffic repeat with distinct motion',()=>{
 assert.ok([0,1,2,3,4,5].some(i=>trafficAt(0,i).active&&trafficAt(0,i).x!==trafficAt(2,i).x))
 assert.notEqual(railAt(0),railAt(2))
})

test('station site is flat and clear of fixed resident lots',()=>{
 for(let x=station.x-4;x<=station.x+4;x+=1)for(let z=station.z-3;z<=station.z+3;z+=1)
  assert.equal(ground('home',0,x,z),highlandLevel)
 for(const [x,z] of homeLots)assert.ok(!stationBlocked(x,z))
})
test('city is a transient public travel location, never an island save ID',()=>{
 const packet={role:0,zone:'travel',seed:0,...cityEntry,y:.12,yaw:0,wave:false,action:'',age:0,city:true}
 assert.equal(publicPose(packet).city,true)
 assert.ok(readPose(publicPose(packet),1))
 assert.equal(readPose({...packet,park:true},1),null)
 assert.equal(readPose({...packet,x:8,z:-10},1),null)
 assert.equal(readPose({...packet,zone:'home'},1),null)
})

test('city and transit are never persistent spots; existing moon route still resumes',async()=>{
 const {readSpot,resumeOnMap,routeVersion}=await import('../src/world/talk/resume.ts')
 const {landing}=await import('../src/world/travel/journey.ts')
 const land=landing('moon',0)[0]
 const moon={zone:'moon',route:routeVersion,seed:0,x:land.x,z:land.z,yaw:0}
 assert.deepEqual(resumeOnMap(readSpot(moon),0),moon)
 const home={zone:'home',seed:0,...stationDoor,yaw:0}
 assert.deepEqual(readSpot(home),home)
 assert.equal(readSpot({...home,zone:'city'}),null)
 assert.equal(readSpot({...home,zone:'travel'}),null)
})

test('reopened district station allows boarding from the public approach and blocks its buildings',async()=>{
 const {stationService,canBoardCity}=await import('../src/world/city/city.ts')
 assert.equal(stationService,'open')
 assert.equal(canBoardCity(),true)
 for(const z of [-3.1,0,2.2])for(const x of [-3.3,0,3.3])
  assert.ok(stationBlocked(station.x+x,station.z+z))
 assert.ok(!stationBlocked(stationDoor.x,stationDoor.z))
 assert.ok(nearStation(stationDoor.x,stationDoor.z))
 assert.equal(ground('home',0,stationDoor.x,stationDoor.z),highlandLevel)
})
