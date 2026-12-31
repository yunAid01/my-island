import test from 'node:test'
import assert from 'node:assert/strict'
import {callAhead,callAt,callFrom,callPlace} from '../../src/world/island-bus/call.ts'
import {highlandLevel} from '../../src/world/homestead/highland.ts'
import {roadDeck} from '../../src/world/homestead/roads.ts'
import {onPlatform,stationBlocked} from '../../src/world/island-rail/footing.ts'
import {gateShut,lapTime} from '../../src/world/island-rail/timetable.ts'
import {stops} from '../../src/world/island-rail/stops.ts'
import {wideBlocked} from '../../src/world/homestead/reserved.ts'
import {gateAhead} from '../../src/world/island-bus/crossing.ts'
import {busRoads} from '../../src/world/island-bus/road.ts'
import {setWestStationLayout,stationBlocked as bigStation} from '../../src/world/city/city.ts'
import {hillHamletSolid,selectHillHamlet} from '../../src/world/residents/club/hill-hamlet.ts'
import {homeTrees} from '../../src/world/timber/home-trees.ts'
import {westStationDoor} from '../../src/world/homestead/west-station-geometry.js'
import {districtLane} from '../../src/world/harbor/harbor-district.ts'
import {passersby} from '../../src/render/island-bus/passersby.ts'
import {standAt} from '../../src/world/island-bus/bay.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {readPose,publicPose} from '../../src/world/talk/pair.ts'
import {peerMotion} from '../../src/world/social/peer-motion.ts'
import {busAt,busHalf,busLength,laneAt,tripLength} from '../../src/world/island-bus/lane.ts'
import {bridgeHeld,busBlocked,doorOf,doorPlace,driverPlace,holdBridge,setWaiting,signPlace,standPlace} from '../../src/world/island-bus/stand.ts'
import {arrived,cruise,drive,newTrip} from '../../src/world/island-bus/trip.ts'
import {friendRides} from '../../src/world/island-bus/friends.ts'
import {nearerStand,roadAhead,stepFrom} from '../../src/world/island-bus/meet.ts'
import {inBus,riderSeat} from '../../src/world/island-bus/seats.ts'

setWestStationLayout(true);selectHillHamlet(4)
const lines=busRoads().flatMap((b,i)=>[1,-1].map(way=>({b,i,way})))
const corners=(p,w=busHalf-.06,l=busLength/2)=>[-w,w].flatMap(u=>[-l,0,l].map(v=>({x:p.x+u*Math.cos(p.yaw)+v*Math.sin(p.yaw),z:p.z-u*Math.sin(p.yaw)+v*Math.cos(p.yaw)})))

const trees=homeTrees()
test('the whole bus keeps to planks, road and lawn, clear of every wall',()=>{
 for(const {b,i,way} of lines)for(let d=0;d<=tripLength(b.length);d+=.5){
  const p=busAt(i,way,d),{s}=laneAt(b,way,d)
  for(const c of corners(p)){
   const y=s>b.bridge+3?roadDeck(c.x,c.z):walkingGround('home',0,c.x,c.z),where=`road ${i} way ${way} at ${d}, ${c.x.toFixed(1)} ${c.z.toFixed(1)}`
   // On the slope the floor of the bus leans with the road.
   const lean=-Math.tan(p.pitch)*((c.x-p.x)*Math.sin(p.yaw)+(c.z-p.z)*Math.cos(p.yaw))
   assert.ok(y!==undefined&&y!==null,where);assert.ok(Math.min(Math.abs(y-p.y),Math.abs(y-p.y-lean))<(Math.abs(s-b.gate)<8?.5:.2),where+` ${y-p.y}`)
   assert.ok(!stationBlocked(c.x,c.z)&&!wideBlocked(c.x,c.z)&&!bigStation(c.x,c.z)&&!hillHamletSolid(c.x,c.z,.1),where)
   assert.ok(!trees.some(t=>Math.hypot(t.x-c.x,t.z-c.z)<.95),where+' tree')
  }
 }
})
test('every bus stops at the station nearest to its bridge',()=>{
 for(const i of [0,1,2,3]){
  const p=standPlace(i,1),far=s=>Math.hypot(s.x-p.x,s.z-p.z),best=stops.reduce((a,s)=>far(s)<far(a)?s:a)
  assert.equal(best,stops[i]);assert.ok(far(best)<27,`${best.name} ${far(best)}`);assert.equal(onPlatform(p.x,p.z),undefined)
 }
})
test('the hill has a line of its own from the village station up the slope to the house',()=>{
 const a=standPlace(4,1),b=standPlace(4,-1)
 const far=s=>Math.hypot(s.x-a.x,s.z-a.z);assert.equal(stops.reduce((p,s)=>far(s)<far(p)?s:p),stops[2])
 assert.ok(Math.hypot(b.x-16,b.z+128.6)<12,'by the mouth of the lane to the house')
 for(const [x,z] of busRoads()[4].line.slice(5))assert.ok(districtLane(x,z,1.5)||z<-98&&x<-23,`paved at ${x} ${z}`)
})
test('a bus is never on the rails while the arms are down',()=>{
 for(const {b,i,way} of lines)for(let start=0;b.gate>0&&start<lapTime;start+=7){
  let t=newTrip(0),clock=start;const middle=(way>0?b.gate:b.length-b.gate)-standAt
  for(;t.d<middle+8&&clock<start+90;clock+=1/20){
   t=drive(b,way,t,1/20,gateAhead(i,b,way,t,clock))
   if(Math.abs(t.d-middle)<3.5+busLength/2)assert.equal(gateShut(i,clock),0,`road ${i} way ${way} from ${start}`)
  }
  assert.ok(clock<start+90,'and it does get over')
 }
})
test('the last turn ends in the stand of the way back, without a jump',()=>{
 for(const {b,i,way} of lines){
  const a=busAt(i,way,tripLength(b.length)),s=standPlace(i,-way)
  assert.ok(Math.hypot(a.x-s.x,a.z-s.z)<.05);assert.ok(Math.cos(a.yaw-s.yaw)>.95)
  for(let d=.1;d<=tripLength(b.length);d+=.1){const p=busAt(i,way,d-.1),q=busAt(i,way,d);assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.2);assert.ok(Math.cos(p.yaw-q.yaw)>.97)}
 }
})
test('a crossing is much faster than walking and starts and stops gently',()=>{
 for(const {b,way} of lines)for(const fps of [60,12]){
  let t=newTrip(),s=0,most=0
  while(!arrived(b,t)&&s<60){const v=t.v;t=drive(b,way,t,1/fps);s+=1/fps;most=Math.max(most,Math.abs(t.v-v)*fps)}
  assert.ok(s<tripLength(b.length)/5.6,`${s} s`);assert.ok(t.v<1);assert.ok(most<9,`${most}`)
 }
})
test('a parked bus leaves the deck open and its driver can be reached',()=>{
 for(const {b,i,way} of lines){
  setWaiting(i,way)
  for(const [x,z] of b.line)assert.ok(!busBlocked(x,z))
  const s=standPlace(i,way),d=driverPlace(i,way),door=doorPlace(i,way),sign=signPlace(i,way)
  assert.ok(busBlocked(s.x,s.z)&&busBlocked(d.x,d.z)&&busBlocked(sign.x,sign.z));assert.ok(!busBlocked(door.x,door.z))
  assert.notEqual(walkingGround('home',0,door.x,door.z),null)
  setWaiting(i)
 }
})
test('an empty bus stops for a walker in its lane and passes one beside it',()=>{
 const r=busRoads()[0]
 let t=newTrip(0);for(let k=0;k<1200;k++)t=drive(r,1,t,1/60,roadAhead(r,1,t.d,{s:80,l:.6}))
 assert.ok(t.v<.05&&t.d+busLength/2<80-12)
 assert.equal(roadAhead(r,1,20,{s:80,l:-1.2}),Infinity)
})
test('a walker is moved beside a passing bus, never into the sea',()=>{
 for(const {b,i,way} of lines){
  const p=busAt(i,way,b.length/2-12),to=stepFrom(p,{x:p.x,z:p.z},(x,z)=>walkingGround('home',0,x,z)!==null)
  assert.ok(to);assert.equal(stepFrom(p,to,()=>true),undefined)
 }
})
test('buses come to the nearer side only when it is clearly nearer',()=>{
 assert.equal(nearerStand(1,60,50),1);assert.equal(nearerStand(1,60,40),-1);assert.equal(nearerStand(-1,40,60),1)
})
test('friends see the ride from the usual pose, on the lane and never backwards',()=>{
 for(const role of [0,1,2,3])for(const {b,i,way} of lines){
  const rides=friendRides(),motion=peerMotion(1);let trip=newTrip(),pose,sent=-1,last=0,off=0
  for(let t=0;t<60&&!arrived(b,trip);t+=1/30){
   trip=drive(b,way,trip,1/30);const bus=busAt(i,way,trip.d),q=inBus(bus,riderSeat(role))
   if(t-sent>=.5){sent=t;pose=readPose(publicPose({role,zone:'home',seed:0,x:q.x,y:q.y-.4,z:q.z,yaw:q.yaw,wave:false,action:'',age:0,rail:true}),role===3?0:3,true);assert.ok(pose?.rail)}
   const m=motion(pose,t);rides.tick(t);const f=rides.track(role,m.x,m.z,m.yaw,t)
   assert.ok(f&&f.i===i,[role,i,way,trip.d,m.x,m.z,f?.i].join());assert.equal(f.way,way);assert.ok(f.d>=last-1e-6);last=f.d;off=Math.max(off,trip.d-f.d)
  }
  assert.ok(off<cruise*1.3,`behind by ${off}`);assert.ok(tripLength(b.length)-last<3)
 }
})
test('another bus on the bridge can ask players\' buses to wait',()=>{let on=true;holdBridge(i=>on&&i===2);assert.ok(bridgeHeld(2)&&!bridgeHeld(1));on=false;assert.ok(!bridgeHeld(2))})
test('a bus waits for a neighbour on its road, though not for ever',()=>{
 const r=busRoads()[0],[x,z]=r.line[60],crowd=passersby(()=>[{x,z}])
 let t=newTrip(0),still=0
 for(let k=0;k<60*40&&!arrived(r,t);k++){const clear=crowd(0,r,1,t,busAt(0,1,t.d),1/60);t=drive(r,1,t,1/60,clear);if(t.v<.05)still+=1/60;if(still<7.5)assert.ok(t.d<60-standAt-1.8)}
 assert.ok(still>7.5&&still<10&&arrived(r,t))
})
test('the hill bus halts at the big station and comes when it is called',()=>{
 const r=busRoads()[4],[x,z]=r.line[r.call]
 assert.ok(Math.hypot(x-westStationDoor.x,z-westStationDoor.z)<23)
 for(const way of [1,-1]){
  const at=callAt(r,way),sign=callPlace(r,way),bus=busAt(4,way,at)
  assert.ok(walkingGround('home',0,sign.x,sign.z)!==null&&!wideBlocked(sign.x,sign.z));assert.ok(Math.hypot(sign.x-bus.x,sign.z-bus.z)>1.8)
  let t=newTrip(0);for(let k=0;k<60*60;k++)t=drive(r,way,t,1/60,callAhead(r,way,t,false))
  assert.ok(Math.abs(t.d-at)<.3,`${t.d} ${at}`);assert.equal(callAhead(r,way,t,true),Infinity)
  const from=callFrom(r,way,d=>d<at-40);assert.ok(from<at-40&&from>at-50);assert.equal(callFrom(r,way,()=>false),0)
  const door=doorOf(bus);assert.equal(walkingGround('home',0,door.x,door.z),highlandLevel)
 }
})
