import test from 'node:test'
import assert from 'node:assert/strict'
import {fieldDuel} from '../src/world/monsters/field-duel.ts'
import {ids} from '../src/world/land/terrain.ts'

test('walk the ring in every direction, stop at its fence and never hit out of reach',()=>{
 const b=fieldDuel('lava','sword')
 b.move(1,0);b.attack();b.advance(.5)
 assert.equal(b.status().foe,6)
 b.advance(3.3)
 assert.ok(b.pose.hero.x>13)
 assert.equal(b.status().hp,6)
 b.advance(9)
 assert.ok(Math.hypot(b.pose.hero.x,b.pose.hero.z)<20)
 assert.ok(b.pose.hero.x>17)
 assert.ok(b.status().hp<6)
})
test('all eight arenas are beatable with both weapons and distinct three-wave rosters',()=>{
 for(const id of ids.slice(1))for(const weapon of ['sword','spear']){
  const b=fieldDuel(id,weapon)
  const seen=new Set()
  for(let n=0;n<1800&&b.status().result==='play';n++){
   b.advance(n/30)
   const {hero,foe}=b.pose,dx=foe.x-hero.x,dz=foe.z-hero.z
   seen.add(b.status().name)
   const near=Math.hypot(dx,dz)<2.3
   b.move(near?0:dx,near?0:dz)
   if(b.sample().until<.28)b.dodge()
   else if(near)b.attack()
  }
  assert.equal(b.status().result,'win',id+' '+weapon)
  assert.equal(seen.size,3)
  assert.equal(b.attack(),false)
 }
})
test('one can walk clear of a marked impact and idle opponents eventually defeat you',()=>{
 const b=fieldDuel('sky','spear')
 for(let frame=0;frame<300&&b.sample().until>.75;frame++)b.advance(frame/60)
 assert.ok(b.sample().until<.8)
 const t=b.sample().time
 b.move(-1,0);b.advance(t+1.2)
 assert.equal(b.status().hp,6)
 b.move(0,0);b.advance(t+48)
 assert.equal(b.status().result,'lose')
})

test('head-on monsters flank the player so their strike stays visible from above',()=>{
 const b=fieldDuel('sky','spear')
 for(let i=0;i<=200;i++){
  b.advance(i/60)
  const {hero,foe}=b.pose
  if(Math.hypot(foe.x-hero.x,foe.z-hero.z)<2.5)assert.ok(Math.abs(foe.x-hero.x)>1.3)
 }
})
