import {PerspectiveCamera,Vector3} from 'three'
import {islandView} from '../src/render/cruise/island-view.ts'
import {interior,interiorClear,nearestStand} from '../src/world/shops/shop-interiors.ts'
import {doorAt,strideAt} from '../src/world/homestead/harbour-doors.ts'
import {bearing,heart} from '../src/world/cruise/island-bearing.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {aboard,callAt,frontRest,hillRest,legTimes,riderSeat,shipAt,shipNear,turnTime} from '../src/world/cruise/timetable.ts'
import {frontBerth,hillBerth,legs,legLength,pointAt} from '../src/world/cruise/route.ts'
import {ashore,onFrontPier,passengerOf,waitingAt,waitingSeat} from '../src/world/cruise/ports.ts'
import {homeSailed,homeSpeed,sailSpeed,sailed,seaShot} from '../src/world/cruise/voyage.ts'
import {homeward} from '../src/world/travel/island-ride.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {selectWestStation} from '../src/world/homestead/station-layout.ts'
import {avenue,hamletWays,harbourWays,onHarbourWalk,pierBranch,stationCross} from '../src/world/homestead/harbour-walks.ts'
import {harbourLamps,harbourTubs,harbourWalls} from '../src/world/homestead/harbour-dress.js'
import {westStationBlocked,atPierGate,westStationDoor} from '../src/world/homestead/west-station-geometry.js'
import {highlandBlocked} from '../src/world/homestead/highland.ts'
selectWestStation(true)

test('ships leave both harbours at one fixed interval, like trains',()=>{
 assert.equal(turnTime,150);assert.ok(hillRest>15&&frontRest>15,'time enough to get on')
 const leaves=port=>{const at=[];let before=callAt(port,0).wait;for(let t=.5;t<turnTime*6;t+=.5){const {wait}=callAt(port,t);if(before===0&&wait>0)at.push(t);before=wait}return at}
 for(const port of ['hill','front']){const at=leaves(port);assert.ok(at.length>=5);at.slice(1).forEach((t,i)=>assert.ok(Math.abs(t-at[i]-turnTime)<=.5,port+' '+(t-at[i])))}
})
test('one ship casts off at the hill as the other reaches the front harbour',()=>{
 for(const i of [0,1]){
  const start=i?turnTime:0
  assert.equal(shipAt(i,start-.05).port,'hill');assert.equal(shipAt(i,start+.05).port,undefined)
  assert.equal(shipAt(1-i,start+.05).port,'front')
 }
})
test('the ships never jump, never meet and keep to the open sea in reach',()=>{
 let near=1e9
 for(const i of [0,1]){let p=shipAt(i,0);for(let t=.1;t<turnTime*2;t+=.1){const q=shipAt(i,t);assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<1.4,'at '+t);for(const role of [0,3]){const s=aboard(i,t,riderSeat(role));assert.ok(Math.max(Math.abs(s.x),Math.abs(s.z))<315,'in reach at '+t)};p=q}}
 for(let t=0;t<turnTime;t+=.5){const a=shipAt(0,t),b=shipAt(1,t);near=Math.min(near,Math.hypot(a.x-b.x,a.z-b.z))}
 assert.ok(near>60,near+' apart')
 for(const leg of [0,1])assert.ok(legTimes[leg]>60&&legs[leg].cruise>5&&legLength(leg)>900&&pointAt(leg,0))
 assert.deepEqual([shipAt(0,-1).x,shipAt(0,-1).z],[hillBerth.x,hillBerth.z]);assert.ok(frontBerth.z>140)
})
test('friends know from the usual pose who waits where and who is aboard',()=>{
 for(const role of [0,1,2,3,4]){
  for(const port of ['hill','front'])assert.equal(waitingAt(waitingSeat(port,role)),port)
  for(const i of [0,1])for(let t=0;t<turnTime*2;t+=9){const p=aboard(i,t,riderSeat(role));assert.equal(waitingAt(p),undefined);assert.equal(passengerOf(p,t),i);assert.equal(shipNear(p.x,p.z,t),i)}
 }
 const seats=['hill','front'].flatMap(port=>[0,1,2,3,4].map(r=>waitingSeat(port,r)))
 seats.forEach((a,i)=>seats.slice(i+1).forEach(b=>assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.55)))
})
test('getting off always ends on solid ground',()=>{
 for(const port of ['hill','front'])for(const role of [0,1,2,3,4]){const p=ashore(port,role);assert.notEqual(walkingGround('home',0,p.x,p.z),null,port+role)}
 assert.ok(onFrontPier(ashore('front',0).x,ashore('front',0).z))
})
test('the trip to 꾸버랜드 sails out and comes home to rest at the berth',()=>{
 assert.equal(sailed(0),0);assert.equal(homeSailed(homeward)+0,0);assert.equal(homeSpeed(homeward),0)
 for(let t=0;t<40;t+=.1){assert.ok(sailed(t+.1)>=sailed(t));assert.ok(Math.abs(sailed(t+.1)-sailed(t)-sailSpeed(t)*.1)<.05);assert.ok(seaShot(t,false))}
})
test('the brick walks are free to walk and nothing stands on them',()=>{
 for(const {line,half} of harbourWays)for(const [x,z] of line){
  if(x>25)continue
  assert.ok(!westStationBlocked(x,z)&&!highlandBlocked(x,z)||Math.abs(x+51)<1,'free at '+x+' '+z)
  for(const [a,b] of [...harbourLamps,...harbourTubs])assert.ok(Math.hypot(a-x,b-z)>half+.3,'clear of '+a+' '+b)
 }
 for(const [[a,b],[c]] of harbourWalls)for(let x=a;x<=c;x+=.5)assert.ok(!onHarbourWalk(x,b))
 assert.ok(Math.abs(avenue.line[0][1]-westStationDoor.z)<.1);assert.ok(onHarbourWalk(stationCross.x,stationCross.z))
 const [x,z]=pierBranch.line.at(-5);assert.ok(atPierGate(x,z),'the garden gate boards too')
})

test('no way on the hill lies over another',()=>{
 const ways=[...harbourWays,...hamletWays]
 ways.forEach((a,i)=>ways.slice(i+1).forEach((b,j)=>{for(const [x,z] of a.line)for(const [u,v] of b.line)
  assert.ok(Math.hypot(x-u,z-v)>Math.max(a.half,b.half)-.02,`${i} and ${i+1+j} at ${x} ${z}`)}))
})
test('the hall: the doors are open before one walks in, and both gates can be reached',()=>{
 assert.ok(doorAt(0)<1e-9&&strideAt(.44)<1e-9);assert.ok(doorAt(.85)===1&&strideAt(.85)<.35);assert.equal(strideAt(1.72),1)
 const {stands}=interior('harbour');for(const id of ['park','lap','keeper']){const s=stands.find(s=>s.id===id);assert.ok(interiorClear('harbour',s.x,s.z+s.d+.5),id);assert.equal(nearestStand('harbour',s.x,s.z+s.d+.5).id,id)}
 // One can walk between the model and the benches.
 for(let z=1.6;z>-2.8;z-=.2)assert.ok(interiorClear('harbour',-2.3,z)&&interiorClear('harbour',2.3,z),'at '+z)
})
test('on board the lens keeps the island in the middle all the way round',()=>{
 let turned=0,last
 for(let t=0;t<turnTime*2;t+=1){
  const s=shipAt(0,t),a=bearing(s.x,s.z),d=Math.hypot(s.x-heart.x,s.z-heart.z)
  assert.ok(Math.hypot(s.x+Math.sin(a)*d-heart.x,s.z+Math.cos(a)*d-heart.z)<.01)
  if(last!==undefined){const step=Math.atan2(Math.sin(a-last),Math.cos(a-last));assert.ok(Math.abs(step)<.12,'a slow turn, not a jump at '+t);turned+=step}
  last=a
 }
 assert.ok(Math.abs(Math.abs(turned)-2*Math.PI)<.2,'one full turn a round')
})
test('from outside, passengers the island and, on a wide screen, the ship stay in the picture all the way round',()=>{
 for(const aspect of [390/844,1280/800]){
  const lens=new PerspectiveCamera(aspect<1?52:42,aspect,.1,300),view=islandView(),seen=p=>{const v=new Vector3(p.x,p.y,p.z).project(lens);return v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1}
  for(let t=0;t<turnTime*2+20;t+=.1){
   const ship=shipAt(0,t),seat=aboard(0,t,riderSeat(0));lens.position.set(seat.x,seat.y+8,seat.z+12);lens.lookAt(seat.x,seat.y,seat.z)
   view(lens,seat,ship,t,{yaw:0,pitch:0},true);lens.updateMatrixWorld()
   if(t<5)continue
   assert.ok(seen(seat),'the passenger at '+t);if(aspect>1)assert.ok(seen({x:ship.x,y:7,z:ship.z}),'the ship at '+t)
   const away=lens.getWorldDirection(new Vector3()),to=bearing(seat.x,seat.z);assert.ok(away.x*Math.sin(to)+away.z*Math.cos(to)>.55,'toward the island at '+t)
  }
  view(lens,riderSeat(0),undefined,400,{yaw:0,pitch:0},true);assert.equal(lens.far,300)
 }
})
