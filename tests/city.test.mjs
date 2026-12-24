import test from 'node:test'
import assert from 'node:assert/strict'
import {publicPose,readPose} from '../src/world/pair.ts'
import {homeLots} from '../src/world/community.ts'
import {ground} from '../src/world/journey.ts'
import {station,stationDoor,stationBlocked,nearStation,cityEntry,cityClear,cityStep,cityBuildings,trafficAt,railAt} from '../src/world/city.ts'
test('country station reserves the depot while its boarding approach is dry',()=>{
 assert.equal(ground('home',0,station.x,station.z),0)
 assert.equal(ground('home',0,stationDoor.x,stationDoor.z),0)
 assert.ok(stationBlocked(station.x,station.z))
 assert.ok(!stationBlocked(stationDoor.x,stationDoor.z))
 assert.ok(nearStation(stationDoor.x,stationDoor.z))
})
test('city arrival can walk, cannot clip through buildings or leave bounds',()=>{
 assert.ok(cityClear(cityEntry.x,cityEntry.z))
 assert.ok(cityBuildings.every(p=>!cityClear(p.x,p.z)))
 assert.ok(!cityClear(24,0));assert.ok(!cityClear(0,-25))
 const p=cityStep(cityEntry,1,0,.05)
 assert.ok(p.x>cityEntry.x)
 const old={x:3.4,z:-10}
 assert.ok(cityClear(old.x,old.z))
 assert.deepEqual(cityStep(old,1,0,.05),old)
})
test('moving trains and lane traffic repeat with distinct motion',()=>{
 const a=trafficAt(0,0),b=trafficAt(2,0)
 assert.notEqual(a.x,b.x)
 assert.notEqual(railAt(0),railAt(2))
})

test('station site is flat and clear of fixed resident lots',()=>{
 for(let x=station.x-4;x<=station.x+4;x+=1)for(let z=station.z-3;z<=station.z+3;z+=1)
  assert.equal(ground('home',0,x,z),0)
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
 const {readSpot,resumeOnMap,routeVersion}=await import('../src/world/resume.ts')
 const {landing}=await import('../src/world/journey.ts')
 const land=landing('moon',0)[0]
 const moon={zone:'moon',route:routeVersion,seed:0,x:land.x,z:land.z,yaw:0}
 assert.deepEqual(resumeOnMap(readSpot(moon),0),moon)
 const home={zone:'home',seed:0,...stationDoor,yaw:0}
 assert.deepEqual(readSpot(home),home)
 assert.equal(readSpot({...home,zone:'city'}),null)
 assert.equal(readSpot({...home,zone:'travel'}),null)
})

test('closed station blocks its work yard, keeps the public viewing approach and cannot board',async()=>{
 const {stationService,stationWorkBounds,canBoardCity}=await import('../src/world/city.ts')
 assert.equal(stationService,'construction')
 assert.equal(canBoardCity(),false)
 const {halfWidth,back,front}=stationWorkBounds
 for(const z of [back+.15,0,front-.15])for(const x of [-halfWidth+.1,0,halfWidth-.1])
  assert.ok(stationBlocked(station.x+x,station.z+z))
 assert.ok(!stationBlocked(stationDoor.x,stationDoor.z))
 assert.ok(nearStation(stationDoor.x,stationDoor.z))
 assert.equal(ground('home',0,stationDoor.x,stationDoor.z),0)
})