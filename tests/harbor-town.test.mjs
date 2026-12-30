import test from 'node:test'
import assert from 'node:assert/strict'
import {belvedere,domeHouses,eastSteps,quayProps,quays,quayReserved,quaySolid,tallShip,westSteps} from '../src/world/harbor-town/quay.ts'
import {causeway,lighthouse} from '../src/world/harbor-town/lighthouse.ts'
import {advance,walkingGround} from '../src/world/travel/journey.ts'
import {bufferedRoute} from '../src/world/land/footpath.ts'
import {townBlocked,townDoor,nearTown} from '../src/world/plaza/new-town.ts'
import {berths} from '../src/world/harbor/marina.ts'
import {harbor} from '../src/world/harbor/harbor.ts'
import {waterTarget} from '../src/world/waterpark/waters.ts'
import {clubBerths} from '../src/world/boats/watercraft-site.ts'
import {waterparkDeck,waterparkGround,waterparkSlides,waterparkSwimming,waterparkRide} from '../src/world/waterpark/waterpark.ts'
import {clubHomes,friendHomes} from '../src/world/residents/club/homes.ts'
import {bucketTilt,helterPoint,helterDuration,inRiver,riverFlow,riverLane,lazyRiver,splashIsland} from '../src/world/waterpark/waterpark-west.ts'
const port=harbor('home',0),ok=(x,z)=>walkingGround('home',0,x,z)!==null&&!townBlocked(x,z)
test('the harbour is one walk from end to end, from the pier and from the beach',()=>{
 const from={x:0,z:port.start+8.5}
 for(const [x,z] of [[52,115.5],[24,112.3],[9.5,100],[9.5,110],[34.5,117],[-44,95],[-20,95],[10.6,91],[-5.6,94.8]])
  assert.ok(bufferedRoute(from,{x,z},ok).length,x+','+z)
 const width=quays.mole.right-quays.west.left;assert.ok(width>95)
})
test('steps rise evenly and the edges hold you back from the water',()=>{
 for(const [a,b,axis] of [[eastSteps.back+.05,eastSteps.front-.05,'z'],[westSteps.right-.05,westSteps.left+.05,'x']]){
  let last=-9
  for(let i=0;i<=24;i++){const v=a+(b-a)*i/24,y=axis==='z'?walkingGround('home',0,10.6,v):walkingGround('home',0,v,94.9);assert.ok(y>=last-1e-9&&(last===-9||y-last<.24));last=y}
 }
 for(const [x,z] of [[24,117.9],[45,114.2],[55.9,116],[-30,96.9],[36,106],[24,97]])assert.equal(walkingGround('home',0,x,z),null,x+','+z)
 let p={x:45,z:116};for(let i=0;i<200;i++)p=advance('home',0,p.x,p.z,0,1,.05);assert.ok(p.z<quays.mole.front+.01)
})
test('props, houses and the aquarium are solid and nothing can be planted on the quay',()=>{
 for(const p of quayProps)assert.equal(walkingGround('home',0,p.x,p.z),null,p.id)
 for(const h of [...domeHouses,belvedere]){assert.ok(quaySolid(h.x,h.z));assert.equal(walkingGround('home',0,h.x,h.z),null);assert.ok(quayReserved(h.x,h.z))}
 const d=townDoor('aquarium');assert.equal(nearTown(d.x,d.z),'aquarium');assert.ok(ok(d.x,d.z))
 // A line cast from the plaza lands in the sea, never on the paving.
 for(let yaw=0;yaw<6.28;yaw+=.4){const w=waterTarget('home',0,27,116.5,yaw);if(w)assert.ok(!quaySolid(27+w.distance*Math.sin(w.yaw),116.5+w.distance*Math.cos(w.yaw)))}
})
test('all eight boats lie in one straight line along the quay in front of the tall ship',()=>{
 assert.equal(new Set(berths.map(b=>b.z)).size,1);assert.equal(berths.length,8);assert.equal(berths.at(-1).id,'moon')
 for(let i=1;i<8;i++)assert.ok(berths[i].x-berths[i-1].x>5.7)
 // Every berth has the promenade right behind it, and the line reaches the ship.
 for(const b of berths){
  assert.equal(walkingGround('home',0,b.x,b.z),null);assert.ok(b.z-4.41>quays.mole.front)
  assert.ok([-1.4,0,1.4].some(d=>walkingGround('home',0,b.x+d,117.3)===port.y),b.id)
 }
 assert.ok(berths[0].x>port.x+8&&berths.at(-1).x>tallShip.x&&berths.at(-1).x<quays.mole.right)
})
test('the waterpark is twice as wide, and its river carries swimmers right round',()=>{
 assert.ok((waterparkDeck.right-waterparkDeck.left)/15.6>2)
 let p={x:lazyRiver.right-1,z:111},turned=0,last=Math.atan2(p.z-111.4,p.x+35)
 for(let i=0;i<4000&&turned<6.2;i++){const f=riverFlow(p.x,p.z);p={x:p.x+f.x*.03,z:p.z+f.z*.03};assert.ok(inRiver(p.x,p.z),p.x+','+p.z);const a=Math.atan2(p.z-111.4,p.x+35);turned+=Math.atan2(Math.sin(a-last),Math.cos(a-last));last=a}
 assert.ok(turned>=6.2)
 for(let u=0;u<1;u+=.01){const q=riverLane(u);assert.ok(waterparkSwimming(q.x,q.z),u+'')}
 // The island is reached by wading, with dry floor under the bucket.
 assert.equal(waterparkGround(-35,111.4),waterparkDeck.y);assert.ok(bufferedRoute({x:-28.4,z:112},{x:splashIsland.right-1.5,z:112},(x,z)=>waterparkGround(x,z)!==null).length)
 assert.equal(bucketTilt(3),0);assert.ok(bucketTilt(10.8)>1.8)
})
test('both slides start at a reachable stair, never jump, and end in deep water',()=>{
 for(const s of waterparkSlides){
  assert.notEqual(waterparkGround(s.ladder.x,s.ladder.z),null,s.name)
  let last=s.point(0)
  for(let t=.02;t<=s.duration;t+=.02){const p=s.point(t);assert.ok(Math.hypot(p.x-last.x,p.y-last.y,p.z-last.z)<.2,s.name+' '+t);last=p}
  assert.ok(waterparkSwimming(last.x,last.z));assert.ok(Math.abs(last.y-waterparkGround(last.x,last.z))<.06)
 }
 const ride=waterparkRide(),l=waterparkSlides[1].ladder;assert.ok(ride.begin(l.x,l.z,0,0));assert.ok(ride.step(3,0).climb);assert.ok(ride.step(5,0).y>2);ride.step(20,0);assert.equal(ride.busy(),false)
 assert.ok(helterPoint(3).y>5&&helterPoint(helterDuration).y<0)
})
test('the great lighthouse is a short walk from the pier end and leaves the sea lanes free',()=>{
 const {x,z,island,hall}=lighthouse
 for(const goal of [{x:x+3.9,z},{x,z:z+3.9},{x:x-3.9,z:z+.6}])assert.ok(bufferedRoute({x:0,z:port.end-3},goal,ok).length,JSON.stringify(goal))
 for(const [a,b] of [[x,z],[x+hall,z],[x,z-3.9],[x,z+island+.2],[-4,causeway.front+.2]])assert.equal(walkingGround('home',0,a,b),null)
 // Boats slide straight out from the pier; the moon train crosses 1.65 m beyond.
 assert.ok(x+island+.5<-3);assert.ok(z+island+.4<port.end+1.65-1.2)
 for(const c of Object.values(clubBerths))assert.ok(Math.hypot(c.x-x,c.z-z)>island+5.2)
})
test('there is air between the harbour sights: open water, wide lanes and gardens',()=>{
 for(let x=15;x<=32;x+=1)assert.equal(walkingGround('home',0,x,98.5),null,'water behind the aquarium at '+x)
 assert.ok(waterparkDeck.back-quays.west.front>=7,'the domed houses look out to sea')
 for(const row of [clubHomes,friendHomes]){const xs=row.map(h=>h.x).sort((a,b)=>a-b);for(let i=1;i<xs.length;i++)assert.ok(xs[i]-xs[i-1]>=10.4)}
})
