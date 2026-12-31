import test from 'node:test'
import assert from 'node:assert/strict'
import {trainBack,trainFront,coachOffsets,cruise,gateShut,lapTime,restTime,trainAt,waitFor} from '../../../../src/world/island-rail/timetable.ts'
import {isSeat,petAt,riderAt} from '../../../../src/world/island-rail/seats.ts'
import {onPlatform,railFloor,setRailClock,stationBlocked,stepAside,trainBlocks,deckLevel} from '../../../../src/world/island-rail/footing.ts'
import {along,ahead,railAt,railLength} from '../../../../src/world/island-rail/line.ts'
import {railCrossings} from '../../../../src/world/island-rail/route.ts'
import {stops,stopPoint} from '../../../../src/world/island-rail/stops.ts'
import {inTunnel} from '../../../../src/world/island-rail/grade.ts'
import {walkingGround} from '../../../../src/world/travel/journey.ts'
import {townBlocked} from '../../../../src/world/plaza/new-town.ts'
import {fishingStoreBlocked} from '../../../../src/world/fishing/market/fishing-store.ts'
import {fishMarketBlocked} from '../../../../src/world/fishing/market/fish-market.ts'
import {stationBlocked as cityStationBlocked} from '../../../../src/world/city/city.ts'
import {streetBlocked} from '../../../../src/world/plaza/high-street.ts'
import {barbecueBlocked} from '../../../../src/world/plaza/barbecue.ts'
import {tailorBlocked} from '../../../../src/world/shops/tailor-shop.ts'
import {garageBlocked} from '../../../../src/world/vehicles/village-garage.ts'
import {nurseryBlocked} from '../../../../src/world/homes/boksul-yard.ts'
import {stageBlocked} from '../../../../src/world/plaza/concert.ts'
import {mailboxBlocked} from '../../../../src/world/mail/mailbox.ts'
import {publicPose,readPose} from '../../../../src/world/talk/pair.ts'

test('one lap calls at all five stops, never jumps and repeats exactly',()=>{
 const seen=[]
 let last=trainAt(0)
 for(let t=0;t<=lapTime;t+=.1){
  const now=trainAt(t),step=((now.distance-last.distance)%railLength+railLength)%railLength
  assert.ok(step<=cruise*.1+1e-6,'train jumps '+step+' at '+t)
  assert.ok(now.speed>=0&&now.speed<=cruise+1e-9)
  if(now.stop!==undefined&&seen.at(-1)!==now.stop)seen.push(now.stop)
  last=now
 }
 assert.deepEqual([...new Set(seen)].sort(),[0,1,2,3,4])
 const later=Date.UTC(2026,11,26)/1000,distance=trainAt(later).distance
 assert.ok(Math.abs(trainAt(later+lapTime).distance-distance)<1e-3)
})
test('the wait shown on a platform is when the train really draws up',()=>{
 for(let stop=0;stop<5;stop++)for(const t of [0,31,77,140]){
  const wait=waitFor(stop,t)
  assert.ok(wait>=0&&wait<lapTime)
  assert.equal(trainAt(t+wait+.01).stop,stop)
  if(wait)assert.notEqual(trainAt(t+wait-.05).stop,stop)
 }
 assert.ok(restTime>=10,'time to walk aboard')
})
test('four friends have four seats, the same on every screen',()=>{
 for(const t of [3,58,111]){
  const seats=[0,1,2,3].map(role=>riderAt(role,t))
  assert.deepEqual(seats,[0,1,2,3].map(role=>riderAt(role,t)))
  seats.forEach((a,i)=>seats.slice(i+1).forEach(b=>assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>1)))
 }
 assert.ok(isSeat(0)&&isSeat(7)&&!isSeat(8)&&!isSeat(-1)&&!isSeat(1.5))
})
test('every friend can bring four pets, and nobody sits on anybody',()=>{
 for(const t of [3,58,111]){
  const people=[0,1,2,3,4].map(role=>riderAt(role,t)),pets=[0,1,2,3,4].flatMap(role=>[0,1,2,3].map(i=>({role,i,...petAt(role,i,t)})))
  pets.forEach((a,n)=>{
   for(const p of people)assert.ok(Math.hypot(a.x-p.x,a.z-p.z)>.55,'on a lap '+a.role+a.i)
   pets.slice(n+1).forEach(b=>assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.5,'pets overlap '+a.role+a.i+' '+b.role+b.i))
  })
 }
})
test('arms are down before the engine reaches a crossing and lift behind the last coach',()=>{
 railCrossings.forEach((c,i)=>{
  const gate=along(c);let shut=0
  for(let t=0;t<lapTime;t+=.25){
   const now=trainAt(t),d=ahead(now.distance,gate)
   if(d<trainFront&&d>trainBack)assert.equal(gateShut(i,t),1,'crossing '+i+' open at '+t)
   if(gateShut(i,t)>.5)shut+=.25
  }
  assert.ok(shut>4&&shut<60,'crossing '+i+' is shut '+shut+' s')
 })
})
test('nobody can be run over or stranded on the line',()=>{
 for(let t=0;t<lapTime;t+=1.7){
  setRailClock(t)
  const d=trainAt(t).distance,p=railAt(d)
  if(inTunnel(p.z))continue
  assert.ok(trainBlocks(p.x,p.z),'the engine is solid')
  const tail=railAt(d+coachOffsets[2])
  if(!inTunnel(tail.z))assert.ok(trainBlocks(tail.x,tail.z),'the last coach is solid')
  const q=railAt(d+3.4)
  if(!trainAt(t).speed||inTunnel(q.z))continue
  const aside=stepAside(q.x,q.z,(x,z)=>walkingGround('home',0,x,z)!==null)
  assert.ok(aside,'someone ahead is moved')
  assert.notEqual(walkingGround('home',0,aside.x,aside.z),null)
 }
})
test('stepping out of the way of the train never ends in a wall or the water',()=>{
 const blocks=[stationBlocked,townBlocked,fishingStoreBlocked,fishMarketBlocked,cityStationBlocked,streetBlocked,barbecueBlocked,tailorBlocked,garageBlocked,nurseryBlocked,stageBlocked,(x,z)=>mailboxBlocked(x,z,true)]
 const free=(x,z)=>!blocks.some(b=>b(x,z))&&walkingGround('home',0,x,z)!==null
 let moved=0,beside=0
 for(let t=0;t<lapTime;t+=.7){
  setRailClock(t)
  const d=trainAt(t).distance
  for(let a=trainBack+.5;a<trainFront-.3;a+=1.3)for(let u=-1.9;u<=1.9;u+=.475){
   const p=railAt(d+a),x=p.x+u*Math.cos(p.yaw),z=p.z-u*Math.sin(p.yaw)
   if(inTunnel(z)||!free(x,z)||!trainAt(t).speed)continue
   const q=stepAside(x,z,free)
   assert.ok(q,'nowhere to go from '+x.toFixed(1)+','+z.toFixed(1))
   assert.ok(free(q.x,q.z)&&!trainBlocks(q.x,q.z));moved++
   if(Math.hypot(q.x+6,q.z-79)<4)beside++
  }
 }
 assert.ok(moved>1000&&beside,'the hut at the head of the pier is on the way')
})
test('each platform can be stood on, edged off and boarded from',()=>{
 stops.forEach((s,i)=>{
  for(let role=0;role<4;role++){
   const p=stopPoint(s,(role-1.5)*1.1,-1.15)
   assert.equal(onPlatform(p.x,p.z),i);assert.equal(stationBlocked(p.x,p.z),false)
   assert.ok(Math.abs(railFloor(p.x,p.z)-deckLevel(s))<1e-9)
   assert.notEqual(walkingGround('home',0,p.x,p.z),null)
  }
  const track=stopPoint(s,0,1.5);assert.equal(onPlatform(track.x,track.z),undefined)
 })
})
test('all four roles can tell the others they are aboard, and older poses stay valid',()=>{
 for(let role=0;role<4;role++){
  const pose={role,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0}
  assert.equal(readPose(pose,(role+1)%4)?.rail,undefined)
  assert.equal(readPose(JSON.parse(JSON.stringify(publicPose({...pose,rail:true}))),(role+1)%4)?.rail,true)
  assert.equal(readPose({...pose,rail:'yes'},(role+1)%4),null)
  assert.equal(readPose({...pose,zone:'sky',rail:true},(role+1)%4),null)
 }
})
