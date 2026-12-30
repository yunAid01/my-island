import test from 'node:test'
import assert from 'node:assert/strict'
import {ids} from '../src/world/land/terrain.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {retreats,retreatState,validRetreats,retreatAct,retreatStage,retreatPrice,retreatRewards} from '../src/world/travel/retreat.ts'

const now=1_000_000
const empty={built:false,style:0,planted:0,watered:0,stock:0,wins:0}
function denied(s,id,action,t,home){
 const before=structuredClone([s,home])
 assert.match(retreatAct(s,id,action,t,home),/[가-힣]/)
 assert.deepEqual([s,home],before)
}

test('every expedition island has its own villa, crop and dungeon',()=>{
 assert.deepEqual(Object.keys(retreats).sort(),ids.filter(id=>id!=='home').sort())
 for(const name of ['villa','crop','dungeon']){
  const names=Object.values(retreats).map(v=>v[name])
  assert.equal(new Set(names).size,8)
  names.forEach(label=>assert.match(label,/[가-힣]/))
 }
 for(const {color,accent,seconds} of Object.values(retreats)){
  assert.notEqual(color,accent)
  for(const n of [color,accent])assert.ok(Number.isInteger(n)&&n>=0&&n<=0xffffff)
  assert.ok(seconds>0&&seconds<=45)
 }
})

test('partial saves load as independent copies and reject malformed islands or impossible stages',()=>{
 const valid={built:true,style:2,planted:100,watered:100,stock:3,wins:7}
 const copy=retreatState(valid)
 assert.deepEqual(copy,valid)
 copy.stock++
 assert.equal(valid.stock,3)
 assert.ok(validRetreats({}))
 assert.ok(validRetreats({sky:empty,ice:valid}))
 for(const raw of [null,[],false,new Date(),{home:empty},{island:empty},{toString:empty},Object.create({sky:empty})]){
  assert.equal(validRetreats(raw),false)
 }
 for(const v of [null,[],{},new Date(),{...empty,extra:0},{...empty,built:1},{...empty,style:1},
  {...valid,style:3},{...empty,watered:1},{...valid,watered:99},{...valid,planted:'99'},
  {...empty,wins:-1},{...empty,stock:1.5},{...empty,wins:2**53}]){
  assert.equal(validRetreats({sky:v}),false)
  assert.deepEqual(retreatState(v),empty)
 }
})

test('a villa costs one wood haul and 60 miles once, with three free styles',()=>{
 const s=retreatState(),home=settlement(null)
 const act=action=>retreatAct(s,'ice',action,now,home)
 denied(s,'ice','style',now,home)
 denied(s,'ice','build',now,home)
 home.wood=retreatPrice.wood
 home.miles=retreatPrice.miles-1
 denied(s,'ice','build',now,home)
 home.miles++
 assert.equal(act('build'),'')
 assert.ok(s.built)
 assert.equal(home.built,false)
 assert.equal(home.miles+home.wood,0)
 home.wood=100;home.miles=200
 denied(s,'ice','build',now,home)
 for(const style of [1,2,0]){
  assert.equal(act('style'),'')
  assert.equal(s.style,style)
 }
 assert.equal(home.wood,100)
 assert.equal(home.miles,200)
})

test('each crop grows only after watering, persists through a reload and can be gifted once',()=>{
 for(const [id,{seconds}] of Object.entries(retreats)){
  const home=settlement(null),before=structuredClone(home)
  let s=retreatState()
  const act=(action,t)=>retreatAct(s,id,action,t,home)
  const wet=now+120_000,ripe=wet+seconds*1000
  assert.equal(retreatStage(s,id,now),'empty')
  denied(s,id,'water',now,home)
  assert.equal(act('plant',now),'')
  denied(s,id,'plant',now,home)
  assert.equal(retreatStage(s,id,wet),'seed')
  denied(s,id,'water',now-1,home)
  assert.equal(act('water',wet),'')
  denied(s,id,'water',wet+1,home)
  s=retreatState(JSON.parse(JSON.stringify(s)))
  assert.equal(retreatStage(s,id,ripe-1),'growing')
  denied(s,id,'harvest',ripe-1,home)
  assert.equal(retreatStage(s,id,ripe),'ripe')
  assert.equal(act('harvest',ripe),'')
  assert.deepEqual(s,{...empty,stock:1})
  assert.deepEqual(home,before)
  denied(s,id,'harvest',ripe,home)
  assert.equal(act('plant',ripe),'')
  assert.equal(act('gift',ripe),'')
  assert.equal(s.stock,0)
  assert.equal(s.planted,ripe)
  assert.equal(home.miles,before.miles+retreatRewards.gift)
  denied(s,id,'gift',ripe,home)
 }
})

test('wins earn local credit and miles, invalid inputs never alter a save',()=>{
 const s=retreatState(),other=retreatState(),home=settlement(null)
 const initial=home.miles
 for(const t of [0,-1,NaN,Infinity,1.5])denied(s,'ice','plant',t,home)
 denied(s,'home','win',now,home)
 denied(s,'moon','unknown',now,home)
 assert.equal(retreatAct(s,'moon','win',now,home),'')
 assert.equal(s.wins,1)
 assert.equal(home.miles,initial+retreatRewards.win)
 assert.deepEqual(other,empty)
 home.miles=Number.MAX_SAFE_INTEGER
 denied(s,'moon','win',now,home)
})
