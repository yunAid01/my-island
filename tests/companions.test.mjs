import test from 'node:test'
import assert from 'node:assert/strict'
import {companionParty,spawnFollower,stepFollower} from '../src/world/companions.ts'

const flat=()=>0
const leader={x:0,z:0,yaw:0}
test('four new friends join the existing dog and dragon, three assigned to each player',()=>{
 assert.deepEqual(companionParty.map(p=>p.kind),['boksl','tiger','rose','dragon','cloud','amber'])
 assert.deepEqual(companionParty.map(p=>p.owner),[0,0,0,1,1,1])
})
test('companions catch up smoothly with moving owner and settle when stopped',()=>{
 let owner={...leader},pet=spawnFollower(owner,companionParty[0],flat)
 assert.ok(pet)
 for(let i=0;i<240;i++){
  owner={...owner,z:owner.z+.22}
  const next=stepFollower(pet,owner,companionParty[0],.04,flat)
  assert.ok(Math.hypot(next.x-pet.x,next.z-pet.z)<=.34)
  pet=next
 }
 assert.ok(Math.hypot(pet.x-owner.x,pet.z-owner.z)<3)
 for(let i=0;i<180;i++)pet=stepFollower(pet,owner,companionParty[0],.04,flat)
 assert.ok(pet.moved<.001)
 assert.ok(pet.z<owner.z)
})
test('pets turn smoothly, step around a barrier, and never enter water or houses',()=>{
 const ground=(x,z)=>x>3||x< -4||Math.abs(z)<.45&&Math.abs(x)<.8?null:0
 const p={x:0,y:0,z:-2,yaw:0,moved:0}
 const owner={x:0,z:3,yaw:0}
 let next=p
 for(let i=0;i<420;i++){
  const previous=next
  next=stepFollower(next,owner,companionParty[0],.05,ground)
  assert.notEqual(ground(next.x,next.z),null)
  assert.ok(Math.abs(Math.atan2(Math.sin(next.yaw-previous.yaw),Math.cos(next.yaw-previous.yaw)))<=.6)
 }
 assert.ok(next.z>.5,JSON.stringify(next))
})
test('a narrow dock uses safe fallback slots and does not spawn on water',()=>{
 const ground=(x,z)=>Math.abs(x)<1.5&&z>=0&&z<8?2:null
 const owner={x:.9,z:6.8,yaw:Math.PI}
 const occupied=[{x:.9,z:6.8},{x:-.9,z:6.8}]
 for(const pet of companionParty.slice(0,3)){
  const p=spawnFollower(owner,pet,(x,z)=>occupied.some(o=>Math.hypot(x-o.x,z-o.z)<.68)?null:ground(x,z))
  assert.ok(p,pet.kind)
  assert.equal(p.y,2)
  assert.ok(occupied.every(o=>Math.hypot(o.x-p.x,o.z-p.z)>=.68))
  occupied.push(p)
 }
})

import {ground,landing} from '../src/world/journey.ts'
import {ids} from '../src/world/terrain.ts'
test('all companions find land on every island arrival without intersecting either player',()=>{
 for(const id of ids)for(const seed of [0,1,9]){
  const actors=landing(id,seed).map(p=>({...p,yaw:Math.PI}))
  const occupied=[...actors]
  for(const slot of companionParty){
   const p=spawnFollower(actors[slot.owner],slot,(x,z)=>occupied.some(o=>Math.hypot(x-o.x,z-o.z)<.74)?null:ground(id,seed,x,z))
   assert.ok(p,id+'/'+seed+'/'+slot.kind)
   assert.equal(p.y,ground(id,seed,p.x,p.z))
   occupied.push(p)
  }
 }
})

test('the inactive owner keeps their own companions when the other one walks away',()=>{
 const owners=[{x:-.86,z:1.6,yaw:0},{x:.86,z:1.6,yaw:0}]
 const floor=(x,z)=>ground('home',0,x,z)
 let party=companionParty.map(slot=>spawnFollower(owners[slot.owner],slot,floor))
 const start=party.map(p=>({...p}))
 for(let i=0;i<160;i++){
  owners[0].z+=.17
  party=party.map((p,j)=>stepFollower(p,owners[companionParty[j].owner],companionParty[j],.04,floor))
 }
 for(let j=0;j<party.length;j++){
  const p=party[j]
  assert.equal(p.y,floor(p.x,p.z))
  if(companionParty[j].owner===0)assert.ok(p.z>start[j].z+20,JSON.stringify(p))
  else assert.ok(Math.hypot(p.x-start[j].x,p.z-start[j].z)<.3)
 }
})
