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
 assert.ok(westStationReserved(-54,-112,.4))
 assert.ok(!westStationReserved(-53,-82,.4))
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

test('sea express continues north past the cliff then curves east at sea, cabinet and planted corridor remain independent',async()=>{
 const {expressRail:r,expressLine,expressWorld,expressCorridor,expressTree,expressApple}=await import('../src/world/homestead/west-express.ts')
 const {hillHamletFootprint}=await import('../src/world/residents/club/hill-hamlet.ts')
 const {trainLength,carLength}=await import('../src/render/city-train.ts')
 assert.ok(Math.abs(r.gauge-.68*r.trainScale)<1e-9)
 assert.ok(r.lead+(carLength/2+1.15)*r.trainScale > 8.5)
 // The entire static train sits on the straight rail before the bend.
 assert.ok(r.lead+(carLength/2+1.15)*r.trainScale<=18)
 assert.ok(r.lead-trainLength(3)*r.trainScale+(carLength/2+1.15)*r.trainScale>=-8.5)
 const path=expressLine.map(p=>expressWorld(westStation,p))
 assert.ok(path[1].z<path[0].z)
 const start=path[0],bend=path.find(p=>p.x>start.x),end=path.at(-1)
 assert.ok(bend&&bend.z<-153)
 assert.ok(end.x>start.x+30&&end.z<-170)
 assert.ok(path.every((p,i)=>!i||p.z<=path[i-1].z&&p.x>=path[i-1].x))
 assert.ok(path.slice(-30).every((p,i)=>p.x>path.at(i-31).x&&p.z===end.z))
 assert.ok(!expressCorridor(-12,-2.78))
 const [x,z]=expressTree(-54,-112)
 assert.ok(!expressCorridor(westStation.z-z,x-westStation.x,2))
 let ocean=0
 for(let i=1;i<expressLine.length;i++){
  const a=expressLine[i-1],b=expressLine[i]
  assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<=.55)
  const p=expressWorld(westStation,b)
  assert.ok(westStationReserved(p.x,p.z)&&expressCorridor(...b))
  if(walkingGround('home',0,p.x,p.z)===null)ocean++
  assert.ok(!wideBlocked(p.x,p.z)||walkingGround('home',0,p.x,p.z)===null)
  assert.ok(!hillHamletFootprint(p.x,p.z,2))
  assert.ok((railNear(p.x,p.z)?.d??99)>5)
  if(p.x>start.x)assert.equal(walkingGround('home',0,p.x,p.z),null)
 }
 assert.deepEqual(expressTree(...expressApple.from),expressApple.to)
 assert.equal(walkingGround('home',0,...expressApple.to),6.9)
 assert.ok(westStationReserved(...expressApple.to)&&westStationBlocked(...expressApple.to))
 assert.ok(!expressCorridor(westStation.z-expressApple.to[1],expressApple.to[0]-westStation.x,1.9))
 assert.ok(ocean>20)
 assert.ok(!westStationBlocked(westStationDoor.x,westStationDoor.z))
})

test('the sea gate is at the rail endpoint, over water and large enough for the electric express',async()=>{
 const {expressGate:g,expressGatePoint:point,expressGateYaw:yaw,expressLine,expressWorld,expressRail:r}=await import('../src/world/homestead/west-express.ts')
 const {panTop}=await import('../src/render/city-train.ts')
 const p=expressWorld(westStation,point)
 assert.equal(walkingGround('home',0,p.x,p.z),null)
 assert.deepEqual(expressLine.at(-1),point)
 const {expressCorridor}=await import('../src/world/homestead/west-express.ts')
 for(const side of [-1,1])assert.ok(expressCorridor(point[0]+side*g.plinthHalf,point[1]))
 const [a,b]=expressLine.slice(-2)
 assert.ok(Math.abs(Math.atan2(b[0]-a[0],b[1]-a[1])-yaw)<1e-8)
 const trainHalf=.82*r.trainScale
 assert.ok(g.innerRadius-trainHalf>.5)
 assert.ok(g.spring+Math.sqrt(g.innerRadius**2-trainHalf**2)>r.head+panTop*r.trainScale)
 assert.ok(g.plinthHalf>g.outerRadius)
 assert.ok(g.deck<r.head)
 assert.ok(westStationReserved(p.x,p.z))
 assert.ok(!nearStation(p.x,p.z))
})
