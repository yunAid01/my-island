import test from 'node:test'
import assert from 'node:assert/strict'
import {nativeToolEffects,extraWood} from '../src/world/gear-dungeon/native-tools.ts'
import {specialty} from '../src/world/gear-dungeon/specialty-craft.ts'
import {nativeEquippedSpecialty} from '../src/app/local-specialty.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {breakVein} from '../src/world/forge/mine.ts'
import {nearBug,catchBug,bugAt} from '../src/world/nature/insects.ts'
const c=(island,kind,tier=10)=>({island,kind,tier}),x=(region,weather='clear',hour=12)=>({region,weather,hour})
test('every region grants its own distinct owned tool effect and fit, cross-region stays weaker',()=>{
 const regions=['lava','sky','ice','amazon','deep','desert','squirrel','moon'],climates=['heat','wind','snow','rain','clear','dust','clear','night']
 const variants=regions.map((r,i)=>{const here=x(r,climates[i],r==='moon'?22:12),far=x('home',climates[i],here.hour),a=nativeToolEffects(c(r,'axe'),here),n=nativeToolEffects(c(r,'insect-net'),here),s=nativeToolEffects(c(r,'scoop-net'),here),p=nativeToolEffects(c(r,'pickaxe'),here)
  assert(a.woodChance>0&&a.woodChance<=.2);assert(n.insectReach>2.36&&n.insectReach<=2.9);assert(s.scoopReach>1.85&&s.scoopReach<=2.3);assert(p.oreChance>0&&p.oreChance<=.18&&p.mineTime>=.76)
  assert(nativeToolEffects(c(r,'axe'),far).woodChance<a.woodChance);assert(nativeToolEffects(c(r,'axe',1),here).woodChance<a.woodChance);return [a.woodChance,n.insectReach,s.scoopReach].join('/')})
 assert.equal(new Set(variants).size,8);assert.equal(nativeToolEffects(undefined,x('lava')).woodChance,0)
})
test('owned actual native specialty ledger keeps per-seat equipped slots isolated and online disabled',()=>{
 const locationOld=Object.getOwnPropertyDescriptor(globalThis,'location'),storageOld=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 const gear=specialty(c('squirrel','axe',6)),fake=specialty(c('lava','axe',8)),records=new Map([['kkuik.local-specialty.single-world.v1.a',JSON.stringify({revision:1,owned:[gear.id],equipped:{axe:gear.id}})],['kkuik.local-specialty.single-world.v1.b',JSON.stringify({revision:1,owned:[],equipped:{axe:fake.id}})]])
 Object.defineProperty(globalThis,'location',{value:{hostname:'localhost',search:'?localContent=1'},configurable:true});Object.defineProperty(globalThis,'localStorage',{value:{getItem:key=>records.get(key)??null},configurable:true})
 try{assert.deepEqual(nativeEquippedSpecialty(0,'axe',true),c('squirrel','axe',6));assert.equal(nativeEquippedSpecialty(0,'pickaxe',true),undefined);assert.equal(nativeEquippedSpecialty(1,'axe',true),undefined);assert.equal(nativeEquippedSpecialty(0,'axe',false),undefined)}finally{if(locationOld)Object.defineProperty(globalThis,'location',locationOld);else delete globalThis.location;if(storageOld)Object.defineProperty(globalThis,'localStorage',storageOld);else delete globalThis.localStorage}
})
test('extra ordinary wood only on valid bounded roll and actual equipped axe type',()=>{
 const home={wood:3};assert(extraWood(home,c('squirrel','axe'),x('squirrel'),.05));assert.equal(home.wood,4)
 assert(!extraWood(home,c('squirrel','shovel'),x('squirrel'),0));assert(!extraWood(home,c('squirrel','axe'),x('squirrel'),.9));assert.equal(home.wood,4)
})
test('native mining yields capped bonus common ore without changing cooldown/rare ruby constraints or old random stream',()=>{
 const src=settlement(null),bonus=settlement(null),sequence=(...r)=>()=>r.shift()??.99
 assert.deepEqual(breakVein(src,0,1000,sequence(.99,.4)),[0]);assert.deepEqual(breakVein(bonus,0,1000,sequence(.99,.4,.01),.18),[0,0]);assert.equal(src.mine.veins[0],bonus.mine.veins[0]);assert.equal(bonus.mine.ores[0],2);assert.equal(breakVein(bonus,0,1001,sequence(0,0,0),.18),undefined)
 const ruby=settlement(null);const loot=breakVein(ruby,0,1000,sequence(.99,.9999,0),.18);assert.equal(loot.filter(n=>n===5).length,1);assert.equal(loot.length,2)
})
test('native insect reach extension still validates the actual nearest bug and cooldown',()=>{
 const home=settlement(null),r=nativeToolEffects(c('amazon','insect-net'),x('amazon','rain')).insectReach
 let spot
 for(let i=0;i<6&&!spot;i++){const b=bugAt(i,0);for(let k=0;k<32;k++){const a=k*Math.PI/16,p={x:b.x+2.6*Math.cos(a),z:b.z+2.6*Math.sin(a)};if(!nearBug(home,p,0,1000)&&nearBug(home,p,0,1000,undefined,r)?.i===i){spot={p,i};break}}}
 assert(spot);assert(!catchBug(home,spot.i,spot.p,0,1000));assert(catchBug(home,spot.i,spot.p,0,1000,undefined,r));assert(!catchBug(home,spot.i,spot.p,0,1001,undefined,r))
})
