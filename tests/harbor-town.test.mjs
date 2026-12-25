import test from 'node:test'
import assert from 'node:assert/strict'
import {belvedere,domeHouses,eastSteps,quayProps,quays,quayReserved,quaySolid,westSteps} from '../src/world/harbor-town/quay.ts'
import {advance,walkingGround} from '../src/world/journey.ts'
import {bufferedRoute} from '../src/world/footpath.ts'
import {townBlocked,townDoor,nearTown} from '../src/world/new-town.ts'
import {berths,boardwalk} from '../src/world/marina.ts'
import {harbor} from '../src/world/harbor.ts'
import {waterTarget} from '../src/world/waters.ts'
import {clubBerths,clubDock} from '../src/world/watercraft-site.ts'
import {waterparkDeck,waterparkGround,waterparkSlides,waterparkSwimming,waterparkRide} from '../src/world/waterpark.ts'
import {bucketTilt,helterPoint,helterDuration,inRiver,riverFlow,riverLane,lazyRiver,splashIsland} from '../src/world/waterpark-west.ts'
const port=harbor('home',0),ok=(x,z)=>walkingGround('home',0,x,z)!==null&&!townBlocked(x,z)
test('the harbour is one walk from end to end, from the pier and from the beach',()=>{
 const from={x:0,z:port.start+8.5}
 for(const [x,z] of [[52,109.5],[24,106.3],[9.5,100],[34.5,111],[-44,95],[-20,95],[10.6,91],[-5.6,94.8]])
  assert.ok(bufferedRoute(from,{x,z},ok).length,x+','+z)
 const width=quays.mole.right-quays.west.left;assert.ok(width>95)
})
test('steps rise evenly and the edges hold you back from the water',()=>{
 for(const [a,b,axis] of [[eastSteps.back+.05,eastSteps.front-.05,'z'],[westSteps.right-.05,westSteps.left+.05,'x']]){
  let last=-9
  for(let i=0;i<=24;i++){const v=a+(b-a)*i/24,y=axis==='z'?walkingGround('home',0,10.6,v):walkingGround('home',0,v,94.9);assert.ok(y>=last-1e-9&&(last===-9||y-last<.24));last=y}
 }
 for(const [x,z] of [[24,111.9],[45,108.2],[55.9,110],[-30,96.9],[36,100]])assert.equal(walkingGround('home',0,x,z),null,x+','+z)
 let p={x:45,z:110};for(let i=0;i<200;i++)p=advance('home',0,p.x,p.z,0,1,.05);assert.ok(p.z<quays.mole.front+.01)
})
test('props, houses and the aquarium are solid and nothing can be planted on the quay',()=>{
 for(const p of quayProps)assert.equal(walkingGround('home',0,p.x,p.z),null,p.id)
 for(const h of [...domeHouses,belvedere]){assert.ok(quaySolid(h.x,h.z));assert.equal(walkingGround('home',0,h.x,h.z),null);assert.ok(quayReserved(h.x,h.z))}
 const d=townDoor('aquarium');assert.equal(nearTown(d.x,d.z),'aquarium');assert.ok(ok(d.x,d.z))
 // A line cast from the plaza lands in the sea, never on the paving.
 for(let yaw=0;yaw<6.28;yaw+=.4){const w=waterTarget('home',0,27,110.5,yaw);if(w)assert.ok(!quaySolid(27+w.distance*Math.sin(w.yaw),110.5+w.distance*Math.cos(w.yaw)))}
})
test('all eight boats lie in one line and can be reached along the boardwalk',()=>{
 assert.equal(new Set(berths.map(b=>b.z)).size,1);assert.equal(berths.length,8)
 const xs=berths.map(b=>b.x);assert.deepEqual(xs,[...xs].sort((a,b)=>a-b));assert.equal(berths.at(-1).id,'moon')
 for(let i=1;i<8;i++)assert.ok(xs[i]-xs[i-1]>8.9)
 const z=(boardwalk.back+boardwalk.front)/2
 for(let x=-38;x<=38;x+=.3)assert.equal(walkingGround('home',0,x,z),port.y)
 for(const b of berths){assert.equal(walkingGround('home',0,b.x,b.z),null);assert.ok(Math.abs(b.x)<boardwalk.half)}
 for(const c of Object.values(clubBerths))assert.ok(c.z+3.6<boardwalk.back);assert.ok(clubDock.z>waterparkDeck.front)
})
test('the waterpark is twice as wide, and its river carries swimmers right round',()=>{
 assert.ok((waterparkDeck.right-waterparkDeck.left)/15.6>2)
 let p={x:lazyRiver.right-1,z:106},turned=0,last=Math.atan2(p.z-106.4,p.x+35)
 for(let i=0;i<4000&&turned<6.2;i++){const f=riverFlow(p.x,p.z);p={x:p.x+f.x*.03,z:p.z+f.z*.03};assert.ok(inRiver(p.x,p.z),p.x+','+p.z);const a=Math.atan2(p.z-106.4,p.x+35);turned+=Math.atan2(Math.sin(a-last),Math.cos(a-last));last=a}
 assert.ok(turned>=6.2)
 for(let u=0;u<1;u+=.01){const q=riverLane(u);assert.ok(waterparkSwimming(q.x,q.z),u+'')}
 // The island is reached by wading, with dry floor under the bucket.
 assert.equal(waterparkGround(-35,106.4),waterparkDeck.y);assert.ok(bufferedRoute({x:-28.4,z:107},{x:splashIsland.right-1.5,z:107},(x,z)=>waterparkGround(x,z)!==null).length)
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
