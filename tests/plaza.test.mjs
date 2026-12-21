import test from 'node:test'
import assert from 'node:assert/strict'
import {gardenLane,settle} from '../src/world/community.ts'
import {ground} from '../src/world/journey.ts'
test('the entire courtyard and side lanes stay clear of cottage footprints',()=>{
 const people=settle('home',0).residents
 const clear=(x,z)=>ground('home',0,x,z)===0 &&
  people.every(h=>Math.abs(h.x-x)>=2.04||Math.abs(h.z-1.45-z)>=1.86)
 for(let x=-6;x<=6;x+=.25)for(let z=-3;z<=7;z+=.25){
  if((x/6)**2+((z-2.2)/5.15)**2<=1)assert.ok(clear(x,z),'courtyard obstruction')
 }
 for(const p of people){
  assert.ok(Math.abs(p.x)>7.3,'door too close to plaza')
  for(const dx of [-2,0,2])for(const dz of [-1.6,0,1.6]){
   assert.equal(ground('home',0,p.x+dx,p.z-1.45+dz),0)
  }
  assert.ok(clear(p.x,p.z+.8))
 }
 assert.equal(new Set(people.map(p=>p.z)).size,5)
 for(const side of [-1,1]){
  const route=gardenLane(side)
  for(let i=1;i<route.length-1;i++){
   const [x,z]=route[i-1],[u,v]=route[i]
   for(let k=0;k<=20;k++)for(const edge of [-.91,.91]){
    assert.ok(clear(x+(u-x)*k/20,z+(v-z)*k/20+edge),'blocked walking lane')
   }
  }
 }
})
test('plaza neighbors meet on the same side without crossing the pets',()=>{
 const people=settle('home',0).residents
 assert.equal(people.length,5)
 people.forEach((p,i)=>{
  const partner=people[i^1]??people[1]
  assert.ok(Math.abs(p.x)>4 && p.x*partner.x>0)
  assert.ok(Math.hypot(p.x-partner.x,p.z-partner.z)>5.25)
 })
})
test('both original cottages have accessible porches and solid interiors',()=>{
 for(const x of [-4,4]){
  for(const [dz,free] of [[.79,true],[.32,false],[0,false],[-.7,true]]){
   assert.equal(ground('home',0,x*2*Math.sqrt(10),(-4+dz)*2*Math.sqrt(10))!==null,free)
  }
 }
})
