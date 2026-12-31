import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout} from '../../src/world/city/city.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {readPose,publicPose} from '../../src/world/talk/pair.ts'
import {peerMotion} from '../../src/world/social/peer-motion.ts'
import {busOn,courseBy,courseCount} from '../../src/world/island-bus/lines/course.ts'
import {arrived,cruise,drive,newTrip} from '../../src/world/island-bus/lines/pace.ts'
import {friendRides} from '../../src/world/island-bus/lines/friends.ts'
import {bridgeAhead,busAhead,clearTo,holdBridge,makeWay,waiting} from '../../src/world/island-bus/lines/traffic.ts'
import {tripsFrom} from '../../src/world/island-bus/lines/stops.ts'
import {lineBus} from '../../src/render/island-bus/line-bus.ts'
import {stepFrom} from '../../src/world/island-bus/meet.ts'
import {inBus,riderSeat} from '../../src/world/island-bus/seats.ts'

setWestStationLayout(true)
const all=Array.from({length:courseCount},(_,k)=>courseBy(k)),out=courseBy(0)
test('friends see the ride from the usual pose, on the right road and never backwards',()=>{
 for(const role of [0,3])for(const [k,c] of all.entries()){
  const rides=friendRides(),motion=peerMotion(1);let trip=newTrip(),pose,sent=-1,far=0
  for(let t=0;t<100&&!arrived(c,trip);t+=1/20){
   trip=drive(c,trip,1/20);const q=inBus(busOn(c,trip.d),riderSeat(role))
   if(t-sent>=.5){sent=t;pose=readPose(publicPose({role,zone:'home',seed:0,x:q.x,y:q.y-.4,z:q.z,yaw:q.yaw,wave:false,action:'',age:0,rail:true}),role===3?0:3,true);assert.ok(pose?.rail)}
   const m=motion(pose,t);rides.tick(t);const f=rides.track(role,m.x,m.z,m.yaw,t)
   assert.ok(f,[role,k,trip.d,m.x,m.z].join())
   const a=busOn(f.course,f.d),b=busOn(c,trip.d);far=Math.max(far,Math.hypot(a.x-b.x,a.z-b.z))
  }
  assert.ok(far<cruise*1.6,`course ${k}: ${far} m away`)
  // Once the roads have parted the number is right as well.
  assert.equal(rides.riding().at(-1)?.[1].course.line,c.line,'course '+k)
 }
})
test('a bus stops for somebody in its lane and passes one beside it',()=>{
 const p=busOn(out,80),side={x:p.x+Math.cos(p.yaw)*3,z:p.z-Math.sin(p.yaw)*3}
 let t=newTrip(0);for(let k=0;k<1500;k++)t=drive(out,t,1/60,clearTo(out,t.d,p))
 assert.ok(t.v<.1&&t.d<78&&t.d>70,String(t.d));assert.equal(clearTo(out,74,side),Infinity)
})
test('a bus keeps its distance from the one ahead, not from one coming the other way',()=>{
 const c=courseBy(2),p=busOn(c,110);assert.ok(busAhead(c,98,p)<9);assert.equal(busAhead(c,98,{...p,yaw:p.yaw+Math.PI}),Infinity)
 const patient=waiting();let clear=0,s=0;while(clear===0&&s<20){clear=patient(0,.1);s+=.1}assert.ok(s>7&&s<10,'nobody waits for ever')
})
test('two buses that meet lean over and never touch',()=>{
 for(let k=0;k<courseCount;k+=2){
  const go=courseBy(k),home=courseBy(k+1);let bad=''
  for(let d=20;d<go.total-14;d+=1){
   const a=busOn(go,d);if(go.bridge&&go.bridge[0]<4&&d>go.bridge[1]-20)break
   for(let e=0;e<home.total;e+=1){
    const b=busOn(home,e);if(Math.hypot(a.x-b.x,a.z-b.z)>3||Math.cos(a.yaw-b.yaw)>-.5)continue
    const p=makeWay(a,[b]),q=makeWay(b,[a]),x=q.x-p.x,z=q.z-p.z,side=Math.abs(x*Math.cos(p.yaw)-z*Math.sin(p.yaw)),along=Math.abs(x*Math.sin(p.yaw)+z*Math.cos(p.yaw))
    if(along<1&&side<1.72)bad+=` ${p.x.toFixed()},${p.z.toFixed()}:${side.toFixed(2)}`
   }
  }
  assert.equal(bad,'','course '+k)
 }
})
test('a bridge somebody else is on is waited for',()=>{
 let on=true;holdBridge(i=>on&&i===0);const from=out.bridge[1];assert.ok(bridgeAhead(out,from-20)<20);on=false;assert.equal(bridgeAhead(out,from-20),Infinity)
})
test('a walker is moved beside a passing bus, never into the sea',()=>{
 for(const c of all){const p=busOn(c,c.total/2),to=stepFrom(p,p,(x,z)=>walkingGround('home',0,x,z)!==null);assert.ok(to);assert.equal(stepFrom(p,to,()=>true),undefined)}
})
const run=(bus,s,until,riding=false,seen)=>{for(let k=0;k<s*30;k++){if(until())return true;bus.tick(1/30,undefined,[],riding)}return until()}
test('a bus called to any stop comes, takes one along and goes home',()=>{
 for(const id of ['shops','isle1','hill','plaza','culture','sunset'])for(const trip of tripsFrom(id).slice(0,2)){
  let near=true;const bus=lineBus(trip.course.line,()=>near,()=>[])
  bus.come(trip);assert.ok(run(bus,140,bus.open),id+' to '+trip.to);assert.equal(bus.goalName!==undefined,true)
  bus.leave();let event;for(let k=0;k<140*30&&event!=='there';k++)event=bus.tick(1/30,undefined,[],true)
  assert.equal(event,'there',id+' to '+trip.to);const p=bus.place(),q=busOn(trip.course,trip.d);assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.2)
  near=false;assert.ok(run(bus,20,bus.home),'slips home unseen')
 }
})
