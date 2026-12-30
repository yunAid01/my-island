import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/land/terrain.ts'
import {ground} from '../src/world/travel/journey.ts'
import {settle,phenomenon} from '../src/world/talk/community.ts'
test('island communities have four travelling neighbors or five home neighbors, two wild species and occasional rare variants',()=>{
 for(const id of ids){
  let rare=0
  for(let seed=0;seed<100;seed++){
   const {residents,wild}=settle(id,seed)
   assert.equal(new Set(residents.map(p=>p.name)).size,id==='home'?5:4,id+' '+seed)
   if(id==='home')assert.equal(wild.length,0)
   else assert.ok(new Set(wild.map(p=>p.name)).size>=2)
   if(wild.some(p=>p.rare))rare++
   for(const p of [...residents.slice(0,id==='home'?3:4),...wild])assert.notEqual(ground(id,seed,p.x,p.z),null)
  }
  if(id==='home')assert.equal(rare,0)
  else assert.ok(rare>=5&&rare<=20)
 }
})
test('sand pushes, lava warns before knockdown, calm time is safe',()=>{
 assert.ok(phenomenon('desert',2,5,5).x>0)
 assert.ok(phenomenon('lava',0,0,0).message)
 assert.ok(phenomenon('lava',1,0,0).fall)
 assert.equal(phenomenon('lava',9,0,0).fall,false)
})
test('the initial plaza and the center of each arrival path stay clear of houses',()=>{
 for(const p of settle('home',0).residents)assert.ok(Math.abs(p.x)>2.75)
})

test('expedition villages have different footprints and dry foundations',()=>{
 const footprints=new Set()
 for(const id of ids.slice(1)){
  for(let seed=0;seed<100;seed++){
   const lots=settle(id,seed).residents
   if(!seed)footprints.add(JSON.stringify(lots.map(p=>[p.x,p.z])))
   for(const p of lots){
    for(const dx of [-1.6,0,1.6])for(const dz of [-1.32,0,1.32,2.8])
     assert.notEqual(ground(id,seed,p.x+dx,p.z-1.45+dz),null,id+' '+seed)
    for(const q of lots)if(q!==p)assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>6.6)
   }
  }
 }
 assert.equal(footprints.size,ids.length-1)
})
