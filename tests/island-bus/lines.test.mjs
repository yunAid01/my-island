import test from 'node:test'
import assert from 'node:assert/strict'
import {homeSolid} from '../../src/world/homestead/sites.ts'
import {roadDeck} from '../../src/world/homestead/roads.ts'
import {districtLane} from '../../src/world/harbor/harbor-district.ts'
import {nearLongLane} from '../../src/world/homestead/long-shore.ts'
import {onSlope} from '../../src/world/homestead/hill-slope.ts'
import {onPlatform,stationBlocked} from '../../src/world/island-rail/footing.ts'
import {gateShut,lapTime} from '../../src/world/island-rail/timetable.ts'
import {setWestStationLayout,stationBlocked as bigStation} from '../../src/world/city/city.ts'
import {hillHamletSolid,selectHillHamlet} from '../../src/world/residents/club/hill-hamlet.ts'
import {homeTrees} from '../../src/world/timber/home-trees.ts'
import {wideBlocked} from '../../src/world/homestead/reserved.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {busLength} from '../../src/world/island-bus/lane.ts'
import {bayPlace,busOn,courseBy,courseCount} from '../../src/world/island-bus/lines/course.ts'
import {arrived,drive,gateAhead,newTrip} from '../../src/world/island-bus/lines/pace.ts'
import {lines,routes} from '../../src/world/island-bus/lines/plan.ts'
import {depotBlocked,depotSolid} from '../../src/world/island-bus/lines/depot.ts'
import {bayDoor,bayDriver,busBlocked,doorOf,linesAt,postAt,setHome,stopName,stopPosts,tripsFrom} from '../../src/world/island-bus/lines/stops.ts'

setWestStationLayout(true);selectHillHamlet(4)
const all=Array.from({length:courseCount},(_,k)=>courseBy(k)),trees=homeTrees()
const corners=p=>[-.85,0,.85].flatMap(u=>[-1.8,0,1.8].map(v=>({x:p.x+u*Math.cos(p.yaw)+v*Math.sin(p.yaw),z:p.z-u*Math.sin(p.yaw)+v*Math.cos(p.yaw),v})))
const name=c=>lines[c.line].num+' '+routes[c.route].end+(c.back?' back':' out')

test('59 only goes between 언덕항구 and the house, 24 comes up from the terminal',()=>{
 assert.deepEqual(tripsFrom('harbour',3).map(t=>t.to),['hill']);assert.deepEqual(new Set(tripsFrom('harbour',0).map(t=>t.to)),new Set(['lantern','plaza','terminal']));assert.deepEqual(tripsFrom('hill').map(t=>t.to),['harbour'])
 assert.ok(tripsFrom('terminal').every(t=>t.to!=='hill'));assert.equal(tripsFrom('terminal').find(t=>t.to==='harbour').course.line,0);assert.deepEqual(linesAt('harbour'),[0,3])
 // Two sides of the road, so each has a sign of its own beside its bus.
 const bay=courseBy(5);for(const [line,at] of [[0,busOn(bay,0)],[3,bayPlace(3)]]){const post=postAt('harbour',line);assert.deepEqual(post.lines,[line]);assert.ok(Math.hypot(post.x-at.x,post.z-at.z)<4,'the sign of '+line+' stands where its bus waits')}
})
test('four numbers, each with a colour of its own',()=>{
 assert.deepEqual(lines.map(l=>l.num),['24','40','720-3','59'])
 assert.equal(new Set(lines.map(l=>l.body)).size,4)
})
test('the whole bus stays on firm, level ground and clear of every wall and tree',()=>{
 for(const c of all)for(let d=0;d<=c.total;d+=.5){
  const p=busOn(c,d)
  for(const q of corners(p)){
   const where=`${name(c)} at ${d}: ${q.x.toFixed(1)} ${q.z.toFixed(1)}`,y=walkingGround('home',0,q.x,q.z)??roadDeck(q.x,q.z)
   assert.ok(y!==undefined&&y!==null,where+' no ground');assert.ok(Math.abs(y-p.y+Math.tan(p.pitch)*q.v)<.46,where+' step')
   for(const hit of [stationBlocked,wideBlocked,bigStation,homeSolid,depotBlocked])assert.ok(!hit(q.x,q.z),where+' '+hit.name)
   assert.ok(!hillHamletSolid(q.x,q.z,.1)&&onPlatform(q.x,q.z)===undefined,where)
  }
  assert.ok(!trees.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<1.5),name(c)+' tree at '+d)
 }
})
test('trips start in the bay, end in it, and never jump',()=>{
 for(const c of all){
  const bay=bayPlace(c.line),end=busOn(c,c.back?c.total:0);assert.ok(Math.hypot(end.x-bay.x,end.z-bay.z)<.4&&Math.cos(end.yaw-bay.yaw)>.97,name(c))
  for(let d=.25,p=busOn(c,0),q;d<=c.total;d+=.25,p=q){q=busOn(c,d);assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.45);assert.ok(Math.cos(p.yaw-q.yaw)>.96,name(c)+' turns too fast at '+d)}
  if(!c.back){const a=busOn(c,c.total),b=busOn(courseBy(c.route*2+1),0);assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<1&&Math.cos(a.yaw-b.yaw)>.8,name(c)+' way home starts elsewhere')}
 }
})
test('a ride is quick and smooth, and a bus halts exactly at each stop',()=>{
 for(const c of all){
  let t=newTrip(),s=0,most=0
  while(!arrived(c,t)&&s<200){const v=t.v;t=drive(c,t,1/30);s+=1/30;most=Math.max(most,Math.abs(t.v-v)*30)}
  assert.ok(s<95,name(c)+' '+s);assert.ok(most<9,name(c)+' '+most)
  for(const h of c.halts.slice(1,-1)){
   let u={...newTrip(0),d:Math.max(0,h.d-40)};for(let k=0;k<900;k++)u=drive(c,u,1/30,Infinity,h.d-u.d)
   assert.ok(Math.abs(u.d-h.d)<.1,name(c)+' '+h.id)
  }
 }
})
test('a bus is never on the rails while the arms are down',()=>{
 for(const c of all)for(const g of c.gates)for(let start=0;start<lapTime;start+=23){
  let t={d:Math.max(0,g.d-30),v:5,wait:0},clock=start
  for(;t.d<g.d+8&&clock<start+90;clock+=1/20){t=drive(c,t,1/20,gateAhead(c,t,clock));if(Math.abs(t.d-g.d)<3+busLength/2)assert.equal(gateShut(g.i,clock),0,name(c)+' from '+start)}
  assert.ok(clock<start+90,'and it does get over')
 }
})
test('each stop has one sign one can walk up to, off every road the buses use',()=>{
 const posts=stopPosts();assert.equal(new Set(posts.map(p=>p.id+(p.id==='harbour'?p.lines:''))).size,posts.length)
 const served=new Set(all.flatMap(c=>c.halts.map(h=>h.id)));served.delete('terminal');assert.deepEqual(new Set(posts.map(p=>p.id)),served)
 for(const p of posts){
  assert.ok(stopName(p.id)&&p.lines.length&&tripsFrom(p.id).length>0,p.id);assert.notEqual(walkingGround('home',0,p.x,p.z),null)
  for(const c of all)for(let d=0;d<=c.total;d+=1){const q=busOn(c,d);assert.ok(Math.hypot(q.x-p.x,q.z-p.z)>1.2,p.id+' in the way of '+name(c))}
  const halt=all.flatMap(c=>c.halts.filter(h=>h.id===p.id).map(h=>busOn(c,h.d)));assert.ok(halt.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<4),p.id)
 }
})
test('one can step down at every stop',()=>{
 for(const c of all)for(const h of c.halts){if(h.id==='terminal')continue;const p=busOn(c,h.d);assert.ok([1,-1].some(s=>{const o=doorOf(p,s);return walkingGround('home',0,o.x,o.z)!==null&&!wideBlocked(o.x,o.z)}),name(c)+' '+h.id)}
})
test('village roads the buses use are paved',()=>{
 for(const c of all){
  let off=0
  for(let d=0;d<c.total;d+=1){const p=busOn(c,d);if(!depotSolid(p.x,p.z)&&roadDeck(p.x,p.z)===undefined&&!onSlope(p.x,p.z,1)&&!districtLane(p.x,p.z,1.9)&&!nearLongLane(p.x,p.z,1)&&Math.hypot(p.x,p.z)>30&&Math.abs(p.x)<112)off++}
  assert.ok(off<c.total*.2,name(c)+' '+off+' m on grass')
 }
})
test('parked buses and drivers stand firm, the doors stay free',()=>{
 lines.forEach((_,i)=>{
  setHome(i,true);const p=bayPlace(i),him=bayDriver(i),door=bayDoor(i)
  assert.ok(busBlocked(p.x,p.z)&&busBlocked(him.x,him.z)&&!busBlocked(door.x,door.z));setHome(i,false);assert.ok(!busBlocked(p.x,p.z))
 })
})
