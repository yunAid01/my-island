import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout,stationBlocked as bigStation} from '../../src/world/city/city.ts'
import {hillFenceBlocked} from '../../src/world/homestead/hill-fence.ts'
import {wideBlocked,wideReserved} from '../../src/world/homestead/reserved.ts'
import {homeSolid} from '../../src/world/homestead/sites.ts'
import {restSeatAt} from '../../src/world/homestead/rest-seats.ts'
import {storeBlocked} from '../../src/world/plaza/high-street.ts'
import {homeTrees} from '../../src/world/timber/home-trees.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {busOn,courseBy,courseCount} from '../../src/world/island-bus/lines/course.ts'
import {shelterBlocked,shelterSeats,shelterSize,shelters} from '../../src/world/island-bus/lines/shelters.ts'
import {bayDoor,bayDriver,doorOf,stopPosts} from '../../src/world/island-bus/lines/stops.ts'

setWestStationLayout(true)
const all=Array.from({length:courseCount},(_,k)=>courseBy(k)),{half}=shelterSize
const at=(s,u,v)=>({x:s.x+u*Math.cos(s.yaw)+v*Math.sin(s.yaw),z:s.z-u*Math.sin(s.yaw)+v*Math.cos(s.yaw)})
test('every stop has a shelter close by, on level ground of its own',()=>{
 assert.deepEqual(new Set(shelters.map(s=>s.id)),new Set(stopPosts().map(p=>p.id)))
 for(const s of shelters){
  const post=stopPosts().findLast(p=>p.id===s.id);assert.ok(Math.hypot(post.x-s.x,post.z-s.z)<8&&Math.hypot(post.x-s.x,post.z-s.z)>1.8,s.id)
  assert.ok(wideReserved(s.x,s.z));assert.ok(!homeTrees().some(t=>Math.hypot(t.x-s.x,t.z-s.z)<2.6),s.id+' tree')
  for(const u of [-half-.15,0,half+.15])for(const v of [-.35,0,.55]){
   const q=at(s,u,v),y=walkingGround('home',0,q.x,q.z);assert.ok(y!==null&&Math.abs(y-(s.y??0))<.15,s.id+' floor')
   for(const hit of [homeSolid,bigStation,storeBlocked,hillFenceBlocked])assert.ok(!hit(q.x,q.z),s.id+' '+hit.name)
  }
 }
})
test('no bus brushes a shelter and one steps off beside it, not into it',()=>{
 for(const s of shelters)for(const c of all){
  for(let d=0;d<=c.total;d+=.5){const p=busOn(c,d);if(Math.hypot(p.x-s.x,p.z-s.z)<5)for(const u of [-.9,.9])for(const v of [-1.8,0,1.8]){const q={x:p.x+u*Math.cos(p.yaw)+v*Math.sin(p.yaw)-s.x,z:p.z-u*Math.sin(p.yaw)+v*Math.cos(p.yaw)-s.z},a=Math.sin(s.yaw),b=Math.cos(s.yaw);assert.ok(Math.abs(q.x*b-q.z*a)>half+.25||Math.abs(q.x*a+q.z*b)>.74,s.id+' at '+d)}}
  for(const h of c.halts)for(const side of [1,-1]){const o=doorOf(busOn(c,h.d),side);assert.ok(!shelterBlocked(o.x,o.z),s.id)}
 }
 for(const l of [0,1,2,3])for(const p of [bayDoor(l),bayDriver(l)])assert.ok(!shelterBlocked(p.x,p.z)&&!shelters.some(s=>Math.hypot(s.x-p.x,s.z-p.z)<1.6))
})
test('its back and bench are solid, the front is open and two can sit down',()=>{
 assert.equal(shelterSeats.length,shelters.length*2)
 for(const s of shelterSeats){assert.equal(restSeatAt(s.x,s.z),s);assert.ok(wideBlocked(s.x,s.z));const x=s.x+Math.sin(s.yaw)*.95,z=s.z+Math.cos(s.yaw)*.95;assert.ok(!wideBlocked(x,z)&&walkingGround('home',0,x,z)!==null,'room to stand up')}
})
