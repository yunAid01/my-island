import test from 'node:test'
import assert from 'node:assert/strict'
import {driveRide,gravity,parked,physics} from '../src/world/city/city-physics.ts'
import {cityRamps,cityRides,rampSize} from '../src/world/city/city-rides.ts'
const at=(id,x,z,yaw)=>Object.assign(parked(cityRides.find(r=>r.id===id)),{x,z,yaw})
// The long straight of 미래대로 lies along x with nothing in the way.
const road=id=>at(id,-50,-19.5,Math.PI/2)
const run=(c,dx,dz,seconds,each=()=>{},dt=1/60)=>{for(let i=0;i<seconds/dt;i++){driveRide(c,dx,dz,dt);each(c,i*dt)}return c}

test('speed is gained by engine force over mass: never faster than grip or power allows, heavy things slowly',()=>{
 const reach={}
 for(const id of ['mint','sports','moto','suv','fire']){
  const c=road(id),p=physics[id];let before=0
  run(c,1,0,5.5,(q,t)=>{const a=(q.speed-before)*60;before=q.speed
   assert.ok(a<=p.grip*gravity+.3,id+' pulls harder than its tyres hold')
   assert.ok(q.speed<4||a*q.speed*p.mass<=p.power*1.12,id+' beats its engine at '+t)
   if(q.speed>8)reach[id]??=t})
  assert.ok(c.speed>cityRides.find(r=>r.id===id).speed*.9,id+' tops out at '+c.speed)
 }
 assert.ok(reach.sports<reach.mint&&reach.moto<reach.suv&&reach.fire>reach.mint*1.5,JSON.stringify(reach))
})
test('stopping distance follows v²/2μg, and nothing halts dead',()=>{
 for(const id of ['sports','fire']){
  const c=road(id);run(c,1,0,5);const v=c.speed,x=c.x
  driveRide(c,-1,0,1/60);assert.ok(c.speed>v-.4,'momentum carries on')
  let stop;run(c,-1,0,4,q=>{if(q.speed<=.05)stop??=q.x-x})
  const ideal=v*v/(2*physics[id].grip*gravity)
  assert.ok(stop>ideal*.9&&stop<ideal*2,id+' stops in '+stop+' m, ideal '+ideal)
 }
})
test('a bend is held by friction: sideways pull never beats the tyres and the turning circle is a real one',()=>{
 const c=road('sports');run(c,1,0,3);let most=0,heading=c.yaw
 run(c,.7,.7,.5,q=>{most=Math.max(most,Math.abs(q.speed*q.w));assert.ok(Math.abs(q.yaw-heading)<.12,'the nose cannot jump');heading=q.yaw})
 assert.ok(most>2&&most<physics.sports.grip*gravity*1.35,'lateral '+most)
 const still=road('mint'),yaw=still.yaw;driveRide(still,0,1,1/60);assert.ok(Math.abs(still.yaw-yaw)<.01,'no spinning on the spot')
})
test('off the ramp it flies a parabola under 9.8 m/s², with no grip in the air, and the heavy fall no faster',()=>{
 assert.equal(gravity,9.8)
 const r=cityRamps[0],top={}
 for(const id of ['sports','moto']){
  const c=at(id,r.x-16,r.z,r.yaw);let last,flown=0
  run(c,1,0,4,q=>{
   if(q.air&&last?.air&&!q.knock){assert.ok(Math.abs((q.rise-last.rise)*60+gravity)<.01);assert.ok(Math.abs(q.vx-last.vx)<.02,'nothing to push against');flown++}
   top[id]=Math.max(top[id]??0,q.y);last={...q}
  })
  assert.ok(flown>15&&top[id]>rampSize.height*1.2,id+' flies '+flown+' to '+top[id]);assert.equal(c.y,0)
 }
})
test('a knock bounces a little and loses energy; the same drive works out alike at any frame rate',()=>{
 const wall=at('mint',30,45,Math.PI/2),hit=run(wall,1,0,1.2,()=>{});void hit
 const c=road('mint');run(c,1,0,3);const v=Math.hypot(c.vx,c.vz)
 const block=[-4,-2,0,2,4].map(z=>({x:c.x+8,z:c.z+z,r:1}));let after=v
 for(let i=0;i<120;i++){driveRide(c,1,0,1/60,block);after=Math.min(after,Math.hypot(c.vx,c.vz));assert.ok(Math.hypot(c.vx,c.vz)<=16)}
 assert.ok(after<1&&c.x<block[0].x-1,'stopped by it')
 const slow=run(road('suv'),1,0,4,()=>{},1/20),fast=run(road('suv'),1,0,4,()=>{},1/120)
 assert.ok(Math.abs(slow.x-fast.x)<.6,'20 fps '+slow.x+' 120 fps '+fast.x)
})
test('pointing back makes a three-point turn, not a pirouette',()=>{
 const c=at('mint',20,-19.5,Math.PI/2);let backed=false;run(c,-1,.05,5,q=>{backed||=q.speed<-.5})
 assert.ok(backed);assert.ok(Math.cos(c.yaw+Math.PI/2)>.8,'faces back: '+c.yaw);assert.ok(c.speed>4)
})
