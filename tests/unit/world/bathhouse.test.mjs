import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout} from '../../../src/world/city/city.ts'
import {bathHouse,bathSeats,bathBenchSeats,bathBlocked,bathReserved,footBath,gate,inBathGarden,rockBaths,tub,tubs} from '../../../src/world/bathhouse/site.ts'
import {rising,saunaRoom,warmLine,warmSpotAt,warmSpots} from '../../../src/world/bathhouse/room.ts'
import {restSeatAt,seatReach} from '../../../src/world/homestead/rest-seats.ts'
import {longShoreGap,nearLongLane} from '../../../src/world/homestead/long-shore.ts'
import {townBlocked,townDoor} from '../../../src/world/plaza/new-town.ts'
import {walkingGround} from '../../../src/world/travel/journey.ts'
import {interiorClear} from '../../../src/world/shops/shop-interiors.ts'
import {order,price} from '../../../src/world/plaza/high-street.ts'
import {validSnack} from '../../../src/world/plaza/snack.ts'

const open=(x,z)=>!townBlocked(x,z)&&walkingGround('home',0,x,z)!==null
for(const west of [true,false])test('the bath on the northern cape is reached on foot from the pier road, west layout '+west,()=>{
 setWestStationLayout(west)
 try{
  const start=[-8.5,-162.8],seen=new Set([start.join()]),queue=[start],step=.35
  while(queue.length){
   const [x,z]=queue.pop()
   for(const [a,b] of [[step,0],[-step,0],[0,step],[0,-step]]){
    const q=[+(x+a).toFixed(2),+(z+b).toFixed(2)]
    if(seen.has(q.join())||q[0]<-38||q[0]>5||q[1]<-199||q[1]>-160||!open(...q))continue
    seen.add(q.join());queue.push(q)
   }
  }
  const reached=[...seen].map(s=>s.split(',').map(Number)),near=(x,z,r=.5)=>reached.some(([a,b])=>Math.hypot(a-x,b-z)<r)
  const door=townDoor('sauna');assert.ok(near(door.x,door.z));assert.ok(nearLongLane(door.x,door.z,.3));assert.ok(near(gate.x,gate.z-1))
  // Every place in the water has a dry spot to climb out to, and it is part of the garden you walk in.
  for(const s of bathSeats){
   assert.equal(restSeatAt(s.x,s.z),s);assert.ok(bathBlocked(s.x,s.z),'nobody wades in on foot')
   assert.ok(near(s.out.x,s.out.z),`climb out at ${s.out.x},${s.out.z}`);assert.ok(inBathGarden(s.out.x,s.out.z))
   assert.ok(reached.some(([x,z])=>Math.hypot(x-s.x,z-s.z)<seatReach(s)),'the water is within reach of the rim')
  }
  for(const s of bathBenchSeats){const up=s.out??{x:s.x+Math.sin(s.yaw)*.95,z:s.z+Math.cos(s.yaw)*.95};assert.equal(restSeatAt(s.x,s.z),s);assert.ok(near(up.x,up.z),`stand up at ${up.x},${up.z}`)}
 }finally{setWestStationLayout(false)}
})
test('everything stands on level lawn, clear of the road and of its neighbours in the water',()=>{
 for(const [c,w,d] of [[bathHouse,4.5,2.9],...rockBaths.map(b=>[b,b.w,b.d]),...tubs.map(c=>[c,tub.r,tub.r]),[footBath,footBath.bench,footBath.d]])for(const a of [-1,0,1])for(const b of [-1,0,1]){
  if(a&&b&&c!==bathHouse)continue
  const x=c.x+a*w,z=c.z+b*d;assert.ok(longShoreGap(x,z)>1.5,x+','+z);assert.ok(Math.abs(walkingGround('home',0,x,z))<.06);assert.ok(c===bathHouse||bathReserved(x,z))
 }
 bathSeats.forEach((a,i)=>bathSeats.slice(i+1).forEach(b=>assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>1)))
})
test('warm places are clear floor that friends can share, and each has its say',()=>{
 for(const [i,s] of warmSpots.entries()){
  assert.ok(interiorClear('sauna',s.x,s.z));assert.equal(warmSpotAt(s.x+.05,s.z),s)
  const up=rising(s);assert.ok(interiorClear('sauna',up.x,up.z),s.place+' '+i);assert.equal(warmSpotAt(up.x,up.z),undefined)
  // Roommates closer than this are moved aside, and would no longer be on their spot.
  for(const b of warmSpots.slice(i+1))assert.ok(Math.hypot(s.x-b.x,s.z-b.z)>=1.48)
 }
 assert.match(warmLine('kiln',1.9,2.1),/후끈/);assert.equal(warmLine('kiln',3,4),undefined);assert.match(warmLine('ice',1,2,true),/개운/)
 assert.equal(saunaRoom.stands.find(s=>s.id==='egg').cost,price.egg)
 const wallet={miles:7};assert.ok(order(wallet,'sikhye'));assert.equal(wallet.miles,1);assert.ok(!order(wallet,'egg'))
 for(const kind of ['sikhye','egg'])assert.ok(validSnack({kind,age:0}))
})
