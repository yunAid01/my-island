import test from 'node:test'
import assert from 'node:assert/strict'
import {residentLife,teaTable,teaSeats,isHobby} from '../../../../src/world/residents/life/resident-life.ts'
import {bottaLife,bottaBlocked,bottaCenter} from '../../../../src/world/residents/botta/botta-village.ts'
import {ground,walkingGround} from '../../../../src/world/travel/journey.ts'
import {depthAt} from '../../../../src/world/land/basins.ts'
test('three friends gather, face the table and use varying social cues, then return',()=>{
 const modes=new Set()
 for(let s=0;s<=120;s+=.25)for(let i=0;i<3;i++){
  const p=residentLife(i,s)
  modes.add(p.kind)
  assert.equal(p.y,ground('home',0,p.x,p.z))
  assert.equal(depthAt('home',p.x,p.z),undefined)
  if(p.kind==='tea'||p.kind==='chat'||p.kind==='laugh')assert.equal(Math.hypot(p.x-teaTable.x,p.z-teaTable.z)>1,true)
 }
 assert.ok(modes.has('tea')&&modes.has('chat')&&modes.has('laugh')&&modes.has('walk'))
 assert.ok(teaSeats.length===3)
})
test('Botta’s playful cycle uses the open shared promenade and is never a combat reward',()=>{
 const modes=new Set()
 for(let s=0;s<100;s+=.25)for(let i=0;i<4;i++){
  const p=bottaLife(i,s)
  modes.add(p.kind)
  if(p.kind==='chase'||p.kind==='bonk'||p.kind==='laugh'){
   assert.ok(!bottaBlocked(p.x,p.z));assert.ok(Math.abs(p.x-bottaCenter.x)<9.5)
  }
 }
 assert.ok(modes.has('chase')&&modes.has('bonk')&&modes.has('laugh'))
})

test('social paths remain continuous and friends keep a body-width separation',()=>{
 let last
 for(let t=0;t<=120;t+=.1){
  const poses=[0,1,2].map(i=>residentLife(i,t))
  for(let i=0;i<3;i++){
   if(last)assert.ok(Math.hypot(poses[i].x-last[i].x,poses[i].z-last[i].z)<.25)
   for(let j=0;j<i;j++)assert.ok(Math.hypot(poses[i].x-poses[j].x,poses[i].z-poses[j].z)>1.15)
  }
  last=poses
 }
})
test('two other residents have staggered independent walk and rest routines',()=>{
 for(const i of [3,4]){
  const kinds=new Set(Array.from({length:80},(_,t)=>residentLife(i,t).kind))
  assert.ok(kinds.has('walk')&&kinds.has('idle')&&kinds.has('observe')&&kinds.has('wave'))
 }
})

test('daily loops vary deterministically, exchange prank roles and stay on dry paths',()=>{
 const kinds=new Set()
 for(let cycle=0;cycle<3;cycle++)for(let i=0;i<4;i++){
  for(let t=0;t<100;t+=.5){
   const p=bottaLife(i,cycle*100+t)
   kinds.add(p.kind)
   assert.notEqual(ground('home',0,p.x,p.z),null)
   if(['bonk','surprised','laugh','chat','listen'].includes(p.kind))assert.ok(!bottaBlocked(p.x,p.z))
  }
 }
 assert.ok(kinds.has('surprised')&&kinds.has('chat'))
 assert.equal(bottaLife(0,74).kind,'bonk')
 assert.equal(bottaLife(1,74).kind,'surprised')
 assert.equal(bottaLife(1,174).kind,'bonk')
 assert.equal(bottaLife(0,174).kind,'surprised')
 const signatures=[]
 for(let cycle=0;cycle<3;cycle++){
  const states=[]
  let last
  for(let t=0;t<=120;t+=.2){
   const poses=Array.from({length:5},(_,i)=>residentLife(i,t+120*cycle))
   for(const p of poses){
    assert.equal(p.y,ground('home',0,p.x,p.z))
    assert.equal(depthAt('home',p.x,p.z),undefined)
   }
   if(last)for(let i=0;i<5;i++)assert.ok(Math.hypot(poses[i].x-last[i].x,poses[i].z-last[i].z)<.7)
   last=poses
   states.push(poses.map(p=>p.kind).join(','))
  }
  signatures.push(states.join('|'))
 }
 assert.equal(new Set(signatures).size,3)
})


test('independent residents explore beyond their porch, pause to look and return without collisions',()=>{
 const starts=Array.from({length:5},(_,i)=>residentLife(i,0)),distances=[0,0,0,0,0],modes=Array.from({length:5},()=>new Set())
 let previous
 for(let t=0;t<=360;t+=.2){
  const poses=Array.from({length:5},(_,i)=>residentLife(i,t))
  for(let i=0;i<5;i++){
   const p=poses[i];distances[i]=Math.max(distances[i],Math.hypot(p.x-starts[i].x,p.z-starts[i].z));modes[i].add(p.kind)
   assert.notEqual(walkingGround('home',0,p.x,p.z),null);assert.equal(depthAt('home',p.x,p.z),undefined)
   if(previous)assert.ok(Math.hypot(p.x-previous[i].x,p.z-previous[i].z)<.7)
   for(let j=0;j<i;j++)assert.ok(Math.hypot(p.x-poses[j].x,p.z-poses[j].z)>1.15,`residents ${i}/${j} overlap at ${t}`)
  }
  previous=poses
 }
 for(const i of [3,4])assert.ok(distances[i]>3.5&&modes[i].has('observe')&&modes[i].has('wave')&&modes[i].has('stretch'))
})

test('all five residents perform two personal hobbies at stable dry excursion stops',()=>{
 const seen=Array.from({length:5},()=>new Set())
 for(let t=0;t<720;t+=.5){
  for(let i=0;i<5;i++){
   const pose=residentLife(i,t)
   if(!isHobby(pose.kind))continue
   seen[i].add(pose.kind)
   assert.deepEqual(residentLife(i,t),pose)
   assert.equal(pose.speed,0)
   assert.equal(depthAt('home',pose.x,pose.z),undefined)
   for(let j=0;j<5;j++)if(j!==i){
    const other=residentLife(j,t)
    assert.ok(Math.hypot(pose.x-other.x,pose.z-other.z)>1.15)
   }
  }
 }
 assert.ok(seen.every(kinds=>kinds.size===2),seen.map(s=>[...s].join(',')).join(' | '))
})
