import test from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/land/terrain.ts'
import {settle} from '../src/world/talk/community.ts'
import {fieldMonster,fieldFooting} from '../src/world/monsters/field-monsters.ts'
import {ground} from '../src/world/travel/journey.ts'
import {fieldSpawns} from '../src/world/monsters/field-spawns.ts'
import {islandTrees} from '../src/world/land/island-trees.ts'
import {spanFor} from '../src/world/land/scale.ts'
import {harbor} from '../src/world/harbor/harbor.ts'

test('each expedition has three encounter variants and multiple size and health tiers without adding monsters',()=>{
 for(const id of ids){
  for(const seed of [0,1,4,9,23,50,99]){
   const {wild}=settle(id,seed)
   assert.equal(wild.length,id==='home'?0:14,id+'/'+seed)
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

test('large combat spawns use safe clearings without changing persistent settlement anchors',()=>{
 for(const id of ids.slice(1)){
  const before=settle(id,0).wild,trees=islandTrees(id,0)
  const spawns=fieldSpawns(id,0)
  assert.deepEqual(settle(id,0).wild,before)
  for(const [i,p] of spawns.entries()){
   const rank=fieldMonster(id,i)
   if(p.rare||!rank.radius){assert.deepEqual([p.x,p.z],[before[i].x,before[i].z]);continue}
   assert.notEqual(fieldFooting((x,z)=>ground(id,0,x,z),p.x,p.z,rank.radius),null,id+' '+i)
   assert.ok(trees.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>6.5+rank.radius),id+' '+i)
  }
 }
})

test('the legacy settlement anchor coordinates and rare slots are unchanged',()=>{
 for(const id of ids.slice(1))for(const seed of [0,1,9,50,99]){
  const {x,start}=harbor(id,seed),span=spanFor(id)
  const legacy=[],rare=(seed+ids.indexOf(id)*3)%9===0
  for(let j=0;j<1100&&legacy.length<14;j++){
   const a=j*2.4+seed,r=span*10*(.43+.49*((j*29%101)/101))
   const u=r*Math.cos(a),v=r*Math.sin(a)
   if(ground(id,seed,u,v)===null||Math.hypot(x-u,start-v)<11)continue
   legacy.push({x:u,z:v,rare:rare&&legacy.length===3})
  }
  assert.deepEqual(settle(id,seed).wild.map(({x,z,rare})=>({x,z,rare})),legacy)
 }
})


test('the world spawn API itself returns no creatures on the peaceful main island',()=>{
 for(const seed of [0,1,4,9,23,50,99,255])assert.deepEqual(fieldSpawns('home',seed),[])
 for(const id of ids.slice(1))assert.equal(fieldSpawns(id,0).length,14,id)
})

test('four more named species per expedition use existing patrols, including on rare days',()=>{
 const names=new Set()
 for(const id of ids.slice(1)){
  for(const seed of [0,1,2,3,4,5,6,7,8]){
   const creatures=settle(id,seed).wild.flatMap((p,i)=>p.rare?[]:[{...p,slot:i,rank:fieldMonster(id,i)}])
   const extras=creatures.filter(m=>m.rank.species)
   assert.equal(new Set(creatures.map(m=>m.name)).size,8,id)
   assert.equal(new Set(extras.map(m=>m.rank.species)).size,4,id)
   for(const m of extras){
    assert.equal(m.rank.name,m.name)
    assert.equal(m.rank.tier,'normal')
    assert.equal(m.rank.hp,m.slot===6?4:3)
    assert.equal(m.rank.variant,m.slot%2)
    names.add(m.name)
   }
  }
 }
 assert.equal(names.size,32)
})
