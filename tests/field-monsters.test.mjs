import test from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/terrain.ts'
import {settle} from '../src/world/community.ts'
import {fieldMonster,fieldFooting} from '../src/world/field-monsters.ts'
import {ground} from '../src/world/journey.ts'

test('each expedition has three field species and multiple size and health tiers without adding monsters',()=>{
 for(const id of ids){
  for(const seed of [0,1,4,9,23,50,99]){
   const {wild}=settle(id,seed)
   assert.equal(wild.length,14,id+'/'+seed)
   const enemies=wild.flatMap((p,i)=>p.rare?[]:[{...fieldMonster(id,i),p}])
   if(id==='home'){
    assert.ok(enemies.every(m=>m.hp===3&&m.size===1))
    continue
   }
   assert.equal(new Set(enemies.map(m=>m.variant)).size,3,id)
   assert.ok(enemies.some(m=>m.tier==='chief'&&m.hp>=8&&m.size>=1.7),id)
   assert.ok(enemies.some(m=>m.tier==='heavy'&&m.hp>=5&&m.size>=1.5),id)
   assert.ok(enemies.some(m=>m.hp===3),id)
   assert.ok(enemies.every(m=>!m.name||m.p.name===m.name))
   for(const m of enemies)if(m.radius)assert.notEqual(fieldFooting((x,z)=>ground(id,seed,x,z),m.p.x,m.p.z,m.radius),null,id)
  }
 }
 assert.ok(fieldMonster('lava',4).name.includes('골렘'))
 assert.ok(fieldMonster('lava',4).hp>fieldMonster('lava',0).hp)
})
test('heavy creatures stay off holes and steep edges',()=>{
 const cliff=(x,z)=>x>2?null:x>1?4:0
 assert.equal(fieldFooting(cliff,0,0,1),0)
 assert.equal(fieldFooting(cliff,1,0,1),null)
 assert.equal(fieldFooting(cliff,2,0,1),null)
})
