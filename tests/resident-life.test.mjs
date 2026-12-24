import test from 'node:test'
import assert from 'node:assert/strict'
import {residentLife,teaTable,teaSeats} from '../src/world/resident-life.ts'
import {bottaLife,bottaBlocked,bottaCenter} from '../src/world/botta-village.ts'
import {ground} from '../src/world/journey.ts'
import {depthAt} from '../src/world/basins.ts'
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
  assert.deepEqual(kinds,new Set(['walk','idle']))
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
