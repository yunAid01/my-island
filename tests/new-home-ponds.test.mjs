import test from 'node:test'
import assert from 'node:assert/strict'
import {basins,depthAt,rim} from '../src/world/land/basins.ts'
import {homeHeight} from '../src/world/homes/home.ts'
import {homePath} from '../src/world/plaza/placement.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {waterTarget} from '../src/world/waterpark/waters.ts'
import {span} from '../src/world/land/scale.ts'

test('two new surveyed ponds have distinct stable ids and real water, shore and casting',()=>{
 const old=basins.filter(b=>b.id==='home').slice(0,2)
 assert.equal(old.length,2)
 assert.equal(old[0].x,4.45*span)
 assert.equal(old[1].x,2.3*span)
 const added=basins.filter(b=>b.key.startsWith('home-hillside-'))
 assert.equal(added.length,2)
 assert.ok(added[1].r>added[0].r*1.6)
 for(const b of added){
  assert.equal(depthAt('home',b.x,b.z)?.key,b.key)
  assert.equal(depthAt('home',b.x,b.z,true),undefined)
  assert.ok(homeHeight(b.x/span,b.z/span)*2.8<b.y)
  assert.equal(walkingGround('home',0,b.x,b.z),b.shallow?b.y-.24:null)
  let count=0
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,r=rim(b,a)*1.04
   const x=b.x+r*Math.sin(a)*b.stretch,z=b.z+r*Math.cos(a)
   assert.equal(depthAt('home',x,z),undefined)
   assert.notEqual(walkingGround('home',0,x,z),null)
   assert.equal(homePath(x,z),false)
   if(waterTarget('home',0,x,z,a+Math.PI)?.kind==='pool')count++
  }
  assert.ok(count>=8)
 }
})
