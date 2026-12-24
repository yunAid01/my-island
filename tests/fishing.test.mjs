import {spanFor} from '../src/world/scale.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fish,choose,Cast,restore,record,release} from '../src/world/fishing.ts'
import {ids} from '../src/world/terrain.ts'
import {donate} from '../src/world/fishing.ts'
import {waterTarget,exhibit,pond,nearPond} from '../src/world/waters.ts'
import {ground,span} from '../src/world/journey.ts'
test('all islands offer sixteen reachable species with distinct day, night and rare draws',()=>{
 assert.equal(new Set(fish.map(f=>f.name)).size,144)
 for(const id of ids){
  const seen=new Set()
  for(const hour of [5,6,18])for(let i=0;i<1000;i++)seen.add(choose(id,hour,i/1000).name)
  assert.equal(seen.size,16,id)
  assert.equal(choose(id,6,.5).period,'day')
  assert.equal(choose(id,18,.5).period,'night')
  assert.equal(choose(id,21,.06).period,'rare')
 }
})
test('a real shoreline, river, oasis and inland pool can be fished without a dock',()=>{
 assert.equal(waterTarget('home',0,0,0,0),null)
 assert.equal(waterTarget('home',0,19.52*span,0,1.57)?.kind,'sea')
 assert.equal(waterTarget('desert',0,0,3.6*spanFor('desert'),Math.PI)?.kind,'lake')
 for(const id of ['sky','moon','home']){
  const p=pond(id)
  assert.equal(ground(id,0,p.x,p.z),null)
  assert.ok(waterTarget(id,0,p.x,p.z+p.r+.4,Math.PI))
 }
 assert.equal(ground('home',0,exhibit.x,exhibit.z),null)
 assert.ok(waterTarget('deep',0,0,0,0))
})
test('donation consumes one catch and survives reload without duplicating exhibits',()=>{
 const book=restore(null),name=fish[0].name
 assert.equal(donate(book,name),false)
 record(book,name,25)
 assert.ok(donate(book,name))
 record(book,name,22)
 assert.equal(donate(book,name),false)
 assert.deepEqual(restore(JSON.stringify(book))[name],{count:1,total:2,best:25,donated:true})
})
test('only a single strike inside the bite window can land a fish',()=>{
 for(const [offset,result] of [[-.01,'miss'],[0,'caught'],[1.39,'caught'],[1.41,'miss']]){
  const cast=new Cast(5,.5)
  assert.equal(cast.phase(5.2),'cast')
  assert.equal(cast.phase(6),'wait')
  assert.equal(cast.phase(cast.bite),'bite')
  assert.equal(cast.strike(cast.bite+offset),result)
  assert.equal(cast.strike(cast.bite+offset),'idle')
 }
 const expired=new Cast(1,0)
 assert.equal(expired.phase(9),'miss')
})
test('bag, lifetime discoveries and personal records survive reload and release',()=>{
 const a=restore(null),b=restore(null),id=fish[0].name
 record(a,id,32);record(a,id,19)
 assert.equal(b[id],undefined)
 const saved=restore(JSON.stringify(a))
 assert.deepEqual(saved[id],{count:2,total:2,best:32})
 assert.ok(release(saved,id));assert.ok(release(saved,id));assert.ok(!release(saved,id))
 assert.deepEqual(restore(JSON.stringify(saved))[id],{count:0,total:2,best:32})
 assert.deepEqual(restore('broken'),{})
 assert.deepEqual(restore(JSON.stringify({[id]:{count:-1,best:0,total:1}})),{})
})

import {places} from '../src/world/walk.ts'
test('all holiday gifts remain on walkable ground beyond the lake bank',()=>{
 for(const [x,z] of places){
  assert.ok(!nearPond(x,z,2.3))
  assert.notEqual(ground('home',0,x*span,z*span),null)
 }
})
