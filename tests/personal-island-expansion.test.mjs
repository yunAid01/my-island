import test from 'node:test'
import assert from 'node:assert/strict'
import {capes,legacyCapeGap,capeGap,personalCapeContains} from '../src/world/homestead/capes.ts'
import {roadBridges} from '../src/world/homestead/roads.ts'
import {walkingGround} from '../src/world/journey.ts'

test('four personal islands expand outward without losing original dry space or joining each other',()=>{
 for(const [role,c] of capes.entries()){
  let old=0,expanded=0
  for(let x=c.x-65;x<c.x+65;x+=2)for(let z=c.z-95;z<c.z+95;z+=2){
   if(legacyCapeGap(x,z)>4){old+=4;assert.ok(capeGap(x,z)>4)}
   if(capeGap(x,z)>4)expanded+=4
   if(personalCapeContains(role,x,z))assert.ok(capes.filter((_,i)=>personalCapeContains(i,x,z)).length===1)
  }
  assert.ok(expanded/old>=1.7&&expanded/old<=2.2)
  const x=c.x+Math.sign(c.x)*12,z=c.z+Math.sign(c.z)*62
  assert.ok(personalCapeContains(role,x,z))
  assert.equal(personalCapeContains((role+1)%4,x,z),false)
  assert.notEqual(walkingGround('home',0,x,z),null)
 }
})

test('expansion leaves exact baseline bridge lengths, endpoints and elevations',()=>{
 const result=roadBridges().map(b=>[b.line[0],b.line.at(-1),b.from,b.to,b.length])
 assert.deepEqual(result,[[[-101.39764431486881,44.000142857142855],[-127.68872021484373,91.67147668457031],-0.0002613524382702778,-0.00017361706226587216,56],[[114.72795736151603,45.66062809766763],[126.12099731445312,91.79647692871092],-0.1970021142416613,-0.006268228770752686,50],[[-104.01290087463555,-31.83885422740526],[-123.9667543200601,-99.96660405709993],-0.018073260680256383,-0.0030133915826824472,72],[[118.462,-37.233],[152.45208414725772,-67.52980165289256],-0.3366419268548487,0,47]])
})
