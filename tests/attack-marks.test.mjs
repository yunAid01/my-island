import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fieldDuel} from '../src/world/monsters/field-duel.ts'
import {ids} from '../src/world/land/terrain.ts'
import {inMark} from '../src/world/monsters/attack-marks.ts'

function first(id,level){
 const g=fieldDuel(id,'sword',level)
 for(let f=0;f<240&&!Number.isFinite(g.sample().until);f++)g.advance(f/60)
 assert.ok(Number.isFinite(g.sample().until))
 return g
}
test('each island projects a different locked outline, even in the easiest tier',()=>{
 const shapes=new Set()
 for(const id of ids.slice(1)){
  const g=first(id,'하')
  const p=g.pose,zone=p.zone
  const copy=structuredClone(zone)
  assert.ok(inMark(zone,p.hero))
  assert.match(g.status().tip,/피해/)
  shapes.add(zone.edge.map(pt=>Math.hypot(pt.x,pt.z).toFixed(2)).join(','))
  for(const {x,z} of zone.edge){
   assert.ok(inMark(zone,{x:zone.x+.99*x,z:zone.z+.99*z}))
   assert.ok(!inMark(zone,{x:zone.x+1.01*x,z:zone.z+1.01*z}))
  }
  g.move(1,0)
  const {time,until}=g.sample()
  g.advance(time+until-.1)
  assert.deepEqual(p.zone,copy)
  assert.ok(!inMark(zone,p.hero))
  g.advance(time+until+.02)
  assert.equal(g.status().hp,g.status().maxHp)
 }
 assert.equal(shapes.size,8)
})
test('higher tiers have stronger foes and shorter warnings, hits land once and can be rolled',()=>{
 const [easy,mid,hard]=['하','중','상'].map(level=>first('moon',level))
 assert.ok(easy.status().maxHp>mid.status().maxHp&&mid.status().maxHp>hard.status().maxHp)
 assert.ok(easy.status().foe<mid.status().foe&&mid.status().foe<hard.status().foe)
 assert.ok(easy.sample().until>mid.sample().until&&mid.sample().until>hard.sample().until)
 assert.deepEqual(first('moon').status(),mid.status())
 for(const g of [easy,mid,hard]){
  const {time,until}=g.sample()
  if(g===hard){g.advance(time+until-.1);g.dodge()}
  g.advance(time+until+.2)
  assert.equal(g.status().hp,g.status().maxHp-Number(g!==hard))
  assert.ok(!Number.isFinite(g.sample().until))
 }
})
test('all difficulties can be cleared with each weapon by closing in and evading',()=>{
 for(const id of ids.slice(1))for(const level of ['하','중','상'])for(const weapon of ['spear','sword']){
  const g=fieldDuel(id,weapon,level)
  for(let f=0;f<1800&&g.status().result==='play';f++){
   g.advance(f/30)
   const {hero,foe}=g.pose,x=foe.x-hero.x,z=foe.z-hero.z
   const near=Math.hypot(x,z)<2.35
   g.move(near?0:x,near?0:z)
   if(g.sample().until<.2)g.dodge()
   else if(near)g.attack()
  }
  assert.equal(g.status().result,'win',[id,level,weapon].join(' '))
 }
})
