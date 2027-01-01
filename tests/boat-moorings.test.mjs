import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout} from '../src/world/city/city.ts'
import {atMooring,berthOf,boardingPlace,jetties,jettyFloor,mooringWay} from '../src/world/boats/moorings.ts'
import {aground,ashore,gap,giveWay,sail,within} from '../src/world/boats/sailing.ts'
import {seaBlocked,seaLimit} from '../src/world/boats/open-sea.ts'
import {farOut,farWater,homeward} from '../src/world/boats/far-water.ts'
import {hulls} from '../src/world/boats/hulls.ts'
import {validBoating} from '../src/world/boats/boating.ts'
import {personalBoats,personalCraftOrder} from '../src/world/boats/personal-fleet.ts'
import {plotHome} from '../src/world/build/plots.ts'
import {bufferedRoute} from '../src/world/land/footpath.ts'
import {watercraftSite} from '../src/world/boats/watercraft-site.ts'
import {berths,occupied} from '../src/world/harbor/marina.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {shipAt} from '../src/world/cruise/timetable.ts'
import {homeSolid} from '../src/world/homestead/sites.ts'
import {readPose,publicPose} from '../src/world/talk/pair.ts'
import {poseFingerprint} from '../src/world/pose-budget.ts'
setWestStationLayout(true)
const floor=(x,z)=>walkingGround('home',0,x,z),roles=[0,1,2,3,4]
test('every member has a mooring at home, reached dry-shod, where each boat floats free',()=>{
 for(const role of roles){
  const b=boardingPlace(role),h=plotHome(role)
  assert.notEqual(floor(b.x,b.z),null);assert.ok(atMooring(role,b.x,b.z))
  assert.ok(roles.every(r=>r===role||!atMooring(r,b.x,b.z)))
  assert.ok(bufferedRoute({x:h.x,z:h.z+7},b,(x,z)=>floor(x,z)!==null&&!homeSolid(x,z,.3)).length,'a walk to mooring '+role)
  for(const id of personalCraftOrder){const at=berthOf(role,id);assert.equal(aground(at,id),0,role+' '+id);assert.ok(gap(at,id,b.x,b.z)<3.6,role+' '+id+' within a step')}
 }
 assert.ok(boardingPlace(4).z<-165,'태영 goes down to the north shore')
 assert.equal(berthOf(5,'raft'),undefined)
})
test('the jetties are walked on without a step into the sea',()=>{
 for(const j of jetties){
  let last
  for(let v=-1.5;v<j.length-.3;v+=.1){const x=j.x+Math.sin(j.yaw)*v,z=j.z+Math.cos(j.yaw)*v,y=floor(x,z);assert.notEqual(y,null);if(last!==undefined)assert.ok(Math.abs(y-last)<.2,'step at '+v);last=y}
  assert.equal(jettyFloor(j.x+Math.sin(j.yaw)*(j.length+1),j.z+Math.cos(j.yaw)*(j.length+1)),undefined)
 }
 for(const b of berths)for(let x=b.x-4;x<=b.x+4;x+=.5)for(let z=b.z-2.5;z<=b.z+2.5;z+=.5)if(occupied(x,z))assert.equal(floor(x,z),null,b.id+' keeps its water')
})
test('from any mooring one sails out to open sea and never onto land, whatever the keys',()=>{
 for(const role of roles)for(const id of ['raft','banana','yacht','cruise']){
  let s={...berthOf(role,id),speed:0};const start=s
  const way=s.yaw+(role===4?-.22:0),out=[Math.sin(way),Math.cos(way)]
  for(let i=0;i<900&&Math.hypot(s.x-start.x,s.z-start.z)<22;i++)s=sail(s,id,...out,1/30)
  assert.ok(Math.hypot(s.x-start.x,s.z-start.z)>=22,role+' '+id+' gets out')
  for(let i=0;i<1500;i++){
   const a=role+Math.floor(i/70)*2.3;s=sail(s,id,Math.sin(a),Math.cos(a),1/30)
   assert.ok(s.speed>=0&&s.speed<=personalBoats[id].speed+1e-9)
   if(i%25===0)assert.equal(aground(s,id),0,role+' '+id+' step '+i)
  }
 }
 assert.ok(seaBlocked(seaLimit.x+1,0)&&seaBlocked(0,0))
 const odd=sail({...berthOf(0,'raft'),speed:Infinity},'raft',NaN,Infinity,Infinity);assert.ok([odd.x,odd.z,odd.yaw,odd.speed].every(Number.isFinite))
})
test('a boat stops at another hull, and makes way for a cruise ship',()=>{
 const at=berthOf(0,'raft'),other={...at,x:at.x+Math.sin(at.yaw)*9,z:at.z+Math.cos(at.yaw)*9,...hulls.yacht}
 let s={...at,speed:0};for(let i=0;i<400;i++)s=sail(s,'raft',Math.sin(at.yaw),Math.cos(at.yaw),1/30,[other])
 assert.ok(!within(other,s.x,s.z))
 const ship={...[...Array(300).keys()].map(t=>shipAt(0,t)).find(p=>!p.port&&!seaBlocked(p.x+9,p.z)&&!seaBlocked(p.x-9,p.z)&&aground({x:p.x+7,z:p.z,yaw:0},'raft')===0),half:4.2,front:17,back:17}
 const moved=giveWay({x:ship.x,z:ship.z,yaw:ship.yaw,speed:3},'raft',[ship]);assert.ok(!within(ship,moved.x,moved.z,.5));assert.ok(!seaBlocked(moved.x,moved.z))
})
test('one gets off only where there is dry ground beside the boat',()=>{
 const at=berthOf(1,'raft'),dry=ashore(at,'raft',floor,()=>false)
 assert.ok(dry&&floor(dry.x,dry.z)===dry.y);assert.equal(ashore(at,'raft',floor,()=>true),undefined)
 assert.equal(ashore({x:270,z:200,yaw:0},'raft',floor,()=>false),undefined)
})
test('friends hear which boat it is, and nothing malformed gets through',()=>{
 for(const good of [{id:'raft'},{id:'yacht',on:true},{id:'kayak',at:[10,-200,.5]}])assert.ok(validBoating(good))
 for(const bad of [null,[],{},{id:'ship'},{id:'raft',on:false},{id:'raft',on:true,at:[0,0,0]},{id:'raft',at:[0,0]},{id:'raft',at:[NaN,0,0]},{id:'raft',at:[9e9,0,0]},{id:'raft',x:1}])assert.ok(!validBoating(bad),JSON.stringify(bad))
 const pose={role:1,zone:'home',seed:0,x:200,y:-1.6,z:150,yaw:1,wave:false,action:'',age:0,boat:{id:'yacht',on:true}}
 assert.deepEqual(readPose(publicPose(pose),0)?.boat,{id:'yacht',on:true})
 assert.notEqual(poseFingerprint(pose,0),poseFingerprint({...pose,boat:{id:'raft',on:true}},0))
})
test('the boat shop shows the way home without a long wait',()=>{
 const ok=(x,z)=>floor(x,z)!==null&&!homeSolid(x,z,.3)
 for(const role of roles){
  let from=watercraftSite,looks=0
  for(const to of mooringWay(role)){assert.ok(bufferedRoute(from,to,(x,z)=>{looks++;return ok(x,z)}).length,'to mooring '+role);from=to}
  assert.ok(atMooring(role,from.x,from.z));assert.ok(looks<400000,role+' looked '+looks)
 }
})
test('too far out a boat slows, turns round by itself and comes back to the islands',()=>{
 for(const role of roles)assert.ok(farOut(berthOf(role,'cruise').x,berthOf(role,'cruise').z).out<-8,'mooring '+role)
 for(const id of ['raft','banana','motorboat','yacht','cruise'])for(let i=0;i<24;i++){
  // From just outside every stretch of coast, keys held straight out to sea.
  const a=i*Math.PI/12,out=[Math.sin(a),Math.cos(a)];let r=150;while(farOut(out[0]*r,out[1]*r).out<2)r++
  let s={x:out[0]*r,z:out[1]*r,yaw:a,speed:personalBoats[id].speed},most=0,turned=false,home=false,jump=0
  if(aground(s,id))continue
  for(let k=0;k<1800;k++){
   const n=sail(s,id,...out,1/30),f=farOut(n.x,n.z)
   jump=Math.max(jump,Math.abs(Math.atan2(Math.sin(n.yaw-s.yaw),Math.cos(n.yaw-s.yaw))));s=n;most=Math.max(most,f.out)
   turned||=!!s.back;home||=turned&&!s.back
  }
  assert.ok(turned&&home,id+' comes about at '+i);assert.ok(most<farWater.end-1,id+' '+i+' went out '+most.toFixed(1));assert.ok(jump<=personalBoats[id].turn/30+1e-6,'no sudden swing')
 }
 // On the way back the stick still counts, unless it asks for more sea.
 const far={x:300,z:0,yaw:0,speed:3,back:true};let r=300;while(farOut(r,0).out<6)r++;far.x=r
 assert.deepEqual(homeward(far,-.5,.5),{x:-.5,z:.5,back:true});assert.ok(homeward(far,1,0).x<-.5)
 // Inside the outline nothing changes.
 const s={...berthOf(0,'raft'),speed:1};assert.deepEqual(homeward(s,.3,-.8),{x:.3,z:-.8,back:false})
})
test('one walks to the very end of the jetty and keeps both feet on it',()=>{
 for(const j of jetties)for(const u of [-.6,0,.6]){
  const at=v=>[j.x+Math.cos(j.yaw)*u+Math.sin(j.yaw)*v,j.z-Math.sin(j.yaw)*u+Math.cos(j.yaw)*v]
  assert.notEqual(jettyFloor(...at(j.length-.3)),undefined);assert.equal(jettyFloor(...at(j.length-.15)),undefined)
 }
})
