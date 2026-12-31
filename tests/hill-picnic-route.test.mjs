import test from 'node:test'
import assert from 'node:assert/strict'
import {walkingGround,advance,span,rise} from '../src/world/travel/journey.ts'
import {height} from '../src/world/land/terrain.ts'
import {waterTarget} from '../src/world/waterpark/waters.ts'
import {townBlocked} from '../src/world/plaza/new-town.ts'
import {readSpot} from '../src/world/talk/resume.ts'
import {assertHomeRoute} from './support/home-walk-fixture.mjs'
import {stationDoor} from '../src/world/city/city.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {coastDescent,descentY,descentTreads,hillPier,hillFishingGoal,hillShelter,hillPierSolid,fifthHillLot,parkLanes} from '../src/world/homestead/hill-park.ts'
import {parkBlocked,parkBenches,parkTables} from '../src/world/homestead/park-plan.ts'
test('public picnic access leaves the four existing homes intact and the fifth parcel unactivated',()=>{
 assert.deepEqual(homeSites,[{x:-214,z:117.6},{x:231,z:102.6},{x:-215,z:-92},{x:240,z:-68}])
 assert.equal(fifthHillLot.x,-24);assert.equal(walkingGround('home',0,fifthHillLot.x,fifthHillLot.z),6.9)
 assert.equal(walkingGround('home',0,fifthHillLot.door.x,fifthHillLot.door.z),6.9)
 for(const lane of parkLanes)for(let i=1;i<lane.length;i++){
  const [a,b]=lane[i-1],[x,z]=lane[i],n=Math.ceil(Math.hypot(x-a,z-b)/.18)
  for(let j=0;j<=n;j++){const u=a+(x-a)*j/n,v=b+(z-b)*j/n
   assert.equal(walkingGround('home',0,u,v),6.9);assert(!townBlocked(u,v))
  }
 }
 for(const [x,z] of [...parkTables,...parkBenches])assert(parkBlocked(x,z)&&townBlocked(x,z))
})
test('actual staircase treads and landing are walkable; the extended pier is dry and can cast beyond its edge',()=>{
 const {x,half,top,end}=coastDescent
 let current={x,z:top,y:6.9},last=current.y,steps=0
 while(current.z>end+.05&&steps++<120){
  current=advance('home',0,current.x,current.z,0,-1,.05,townBlocked)
  assert(current.y<=last+1e-8&&last-current.y<.26);last=current.y
  assert.ok(current.y+1e-8>=height('home',current.x/span,current.z/span,0)*rise)
 }
 assert.ok(current.z<=end+.05)
 assert.ok(readSpot({zone:'home',seed:0,x:current.x,z:current.z,yaw:Math.PI}))
 for(const t of descentTreads){
  assert.equal(descentY((t.top+t.end)/2),t.y)
  assert.equal(descentY(t.top-(t.top-t.end)*.2),descentY(t.top-(t.top-t.end)*.8))
 }
 assert.equal(descentY(-145.7),descentY(-147.1))
 for(const z of [-139,-145,-153,-158])for(const side of [-1,1]){
  assert.equal(walkingGround('home',0,x+side*(half+.2),z),null)
  assert.equal(walkingGround('home',0,x,z),descentY(z))
 }
 assert.equal(walkingGround('home',0,x,end-.2),hillPier.y)
 assert.equal(walkingGround('home',0,x,hillPier.front-.2),null)
 assert.equal(walkingGround('home',0,hillPier.left+.05,hillFishingGoal.z),null)
 assert.equal(walkingGround('home',0,hillShelter.x-hillShelter.w*.43,hillShelter.z-hillShelter.d*.42),null)
 assert.equal(walkingGround('home',0,hillShelter.x-.5,hillShelter.z),hillPier.y)
 const cast=waterTarget('home',0,hillFishingGoal.x,hillFishingGoal.z,Math.PI)
 assert.equal(cast?.kind,'sea');assert.equal(cast.yaw,Math.PI)
 const targetZ=hillFishingGoal.z-cast.distance
 assert.ok(!hillPierSolid(hillFishingGoal.x,targetZ))
 assert.ok(height('home',hillFishingGoal.x/span,targetZ/span,0)<-.86)
})
test('actual auto-path and manual stride reach the public lawn and fishing landing through the static world collision map',()=>{
 assertHomeRoute(stationDoor,{x:-24,z:-111},'public hill picnic')
 assertHomeRoute({x:16,z:-130},hillFishingGoal,'coast fishing descent and pier')
 assertHomeRoute(hillFishingGoal,{x:16,z:-130},'return from fishing pier')
})
