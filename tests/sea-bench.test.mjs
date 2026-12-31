import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {walkingGround} from '../src/world/travel/journey.ts'
import {longLanes} from '../src/world/homestead/long-shore.ts'
import {capeTrees} from '../src/world/homestead/cape-trees.ts'
import {restSeatAt} from '../src/world/homestead/rest-seats.ts'
import {petPlace,seaBenchBlocked,seaBenchSeats,seaTerrace,seaView} from '../src/world/homestead/sea-bench.ts'
import {seaBenchView} from '../src/render/highland/sea-bench-view.ts'

const ground=(x,z)=>walkingGround('home',0,x,z)
test('the big bench seats four at the end of the harbour road, facing open water',()=>{
 const [x,z]=longLanes[1].at(-1)
 assert.ok(Math.hypot(x-seaTerrace.x,z-seaTerrace.z)<1.5)
 assert.equal(seaBenchSeats.length,5)
 for(const [i,s] of seaBenchSeats.entries()){
  assert.equal(restSeatAt(s.x,s.z),s)
  const a=Math.sin(s.yaw),b=Math.cos(s.yaw)
  // Room to stand up in front, on level ground.
  assert.ok(!seaBenchBlocked(s.x+a*.95,s.z+b*.95)&&ground(s.x+a*.95,s.z+b*.95)>-.2)
  // Nothing but beach and sea ahead, and no crown between the camera and the friend.
  for(let d=9;d<90;d+=3){const y=ground(s.x+a*d,s.z+b*d);assert.ok(y===null||y<-.2,i+' '+d)}
  for(const tall of [false,true]){
   const {eye}=seaView(s,tall)
   for(const t of capeTrees)assert.ok(Math.hypot(t.x-eye[0],t.z-eye[2])>5,[t.x,t.z].join())
  }
  const spots=[0,1,2,3].map(n=>petPlace(i,n))
  for(const p of spots)assert.ok(Math.hypot(p.x-s.x,p.z-s.z)>.55&&Math.hypot(p.x-s.x,p.z-s.z)<1.8)
 }
})
test('the road leads onto the terrace and round both ends of the bench',()=>{
 for(let t=0;t<Math.PI*2;t+=.1)for(const r of [3.5,6.6]){
  const x=seaTerrace.x+r*Math.sin(t),z=seaTerrace.z+r*Math.cos(t)
  assert.ok(!seaBenchBlocked(x,z)&&ground(x,z)>-.4,[r,t].join())
 }
 assert.ok(seaBenchBlocked(seaTerrace.x,seaTerrace.z+5.3))
})
test('pets settle beside a resting friend only, and orders still reach them',()=>{
 const bench=seaBenchView(new T.Group()),pet=name=>{const root=new T.Group();root.name=name;return {root,move(){}}}
 const team={pets:[pet('dragon'),pet('dog'),pet('cat')]},other={pets:[pet('dog')]}
 team.pets[2].root.userData.commanded=true
 const staying=bench.pets([seaBenchSeats[1],undefined],[team,other],1,.1,()=>false)
 assert.deepEqual([...team.pets,...other.pets].map(p=>staying(p.root)),[true,true,false,false])
 assert.equal(team.pets[1].root.position.y,.5);assert.ok(team.pets[0].root.position.y<.1)
})
