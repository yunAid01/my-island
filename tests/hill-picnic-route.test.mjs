import test from 'node:test'
import assert from 'node:assert/strict'
import {walkingGround,advance,span,rise} from '../src/world/journey.ts'
import {height} from '../src/world/terrain.ts'
import {waterTarget} from '../src/world/waters.ts'
import {townBlocked} from '../src/world/new-town.ts'
import {readSpot} from '../src/world/resume.ts'
import {assertHomeRoute} from './support/home-walk-fixture.mjs'
import {stationDoor} from '../src/world/city.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {coastDescent,descentY,fifthHillLot,parkLanes,parkBlocked,parkTables,parkBenches} from '../src/world/homestead/hill-park.ts'
test('public picnic access leaves the four existing homes intact and the fifth parcel unactivated',()=>{
 assert.deepEqual(homeSites,[{x:-119,z:54.6},{x:118,z:54.6},{x:-120,z:-46},{x:121,z:-46}])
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
test('players descend continuously, terrain and collision match, and real sea casts land beyond the shore',()=>{
 const {x,half,top,end}=coastDescent
 let current={x,z:top,y:6.9},last=current.y
 for(let i=0;i<61;i++){
  current=advance('home',0,current.x,current.z,0,-1,.05,townBlocked)
  assert(current.y<=last+1e-8&&last-current.y<.15);last=current.y
  assert.ok(Math.abs(current.y-height('home',current.x/span,current.z/span,0)*rise)<1e-8)
 }
 assert.ok(current.z<end+.3&&current.z>=end)
 assert.ok(readSpot({zone:'home',seed:0,x:current.x,z:current.z,yaw:Math.PI}))
 for(const z of [-139,-145,-153])for(const side of [-1,1]){
  assert.equal(walkingGround('home',0,x+side*(half+.2),z),null)
  assert.equal(walkingGround('home',0,x,z),descentY(z))
 }
 assert.equal(walkingGround('home',0,x,end-.2),null)
 const cast=waterTarget('home',0,current.x,current.z,Math.PI)
 assert.equal(cast?.kind,'sea');assert.equal(cast.yaw,Math.PI)
 const targetZ=current.z-cast.distance
 assert.ok(height('home',current.x/span,targetZ/span,0)<-.86)
})

test('actual auto-path and manual stride reach the public lawn and fishing landing through the static world collision map',()=>{
 assertHomeRoute(stationDoor,{x:-24,z:-111},'public hill picnic')
 assertHomeRoute({x:16,z:-130},{x:16,z:-154.8},'coast fishing descent')
})
