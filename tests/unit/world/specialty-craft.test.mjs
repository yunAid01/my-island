import {test} from 'node:test'
import assert from 'node:assert/strict'
import {islandIds,tiers} from '../../../src/world/gear-dungeon/gear.ts'
import {craftKinds,specialty,craftSpecialty,equippedSpecialty,anglingEffects,pilotCatch,pilotCast,pilotFight,gatheringEffect,gatherYield,clothingComfort} from '../../../src/world/gear-dungeon/specialty-craft.ts'
import {catchRarity,canCatch} from '../../../src/world/fishing/catalog/fishing.ts'
const deep={region:'deep',water:'deep',weather:'clear'},ice={region:'ice',water:'lake',weather:'snow'}
const gear=(island,kind,tier=10)=>({island,kind,tier})
test('720 unique bounded island recipes, separate legacy ownership, stale and cross-world rejection',()=>{
 const catalog=islandIds.flatMap(island=>craftKinds.flatMap(kind=>tiers.map(tier=>specialty({island,kind,tier}))))
 assert.equal(new Set(catalog.map(x=>x.id)).size,720)
 assert.ok(catalog.every(x=>x.cost.units<=4&&x.cost.miles<=115))
 const c=gear('deep','float'),s=specialty(c),w={worldId:'a',owner:'1',revision:0,miles:2000,resources:{deep:5},milestones:[s.cost.milestone],owned:['legacy-old'],equipped:{rod:'legacy-old'}},r={worldId:'a',actor:'1',revision:0}
 assert.equal(craftSpecialty(w,{...r,worldId:'b'},c),null)
 assert.equal(craftSpecialty(w,r,c,true),null)
 const out=craftSpecialty(w,r,c);assert.ok(out);assert.deepEqual(out.owned,['legacy-old',s.id]);assert.equal(out.equipped.rod,'legacy-old')
 assert.equal(craftSpecialty(out,r,c),null)
 const eq=craftSpecialty(out,{...r,revision:1},c,true);assert.deepEqual(equippedSpecialty(eq,'float'),c)
 assert.equal(w.miles,2000)
})
test('rod and bobber create actual fish rarity, cast timing, aim, and challenge time tradeoffs',()=>{
 const base=anglingEffects('basic',0,deep)
 assert.equal(base.rare,catchRarity(0,'basic','deep'))
 const d=anglingEffects('basic',0,deep,gear('deep','rod'),gear('deep','float'))
 const i=anglingEffects('basic',0,ice,gear('ice','rod'),gear('ice','float'))
 const other=anglingEffects('basic',0,deep,gear('ice','rod'),gear('ice','float'))
 assert.ok(d.rare>base.rare&&d.rare>other.rare)
 assert.ok(i.precision>d.precision)
 assert.ok(d.castWindow>other.castWindow)
 const a=pilotCast(0,.5,base),b=pilotCast(0,.5,d)
 assert.equal(a.strike(a.bite+1.5),'miss');assert.equal(b.strike(b.bite+1.5),'caught')
 const f=pilotFight(0,true,.4,base),g=pilotFight(0,true,.4,d)
 assert.ok(g.duration>f.duration&&g.tolerance>f.tolerance&&g.perfectTolerance>f.perfectTolerance)
 assert.deepEqual(anglingEffects('basic',0,{...deep,water:'net'},gear('deep','rod'),gear('deep','float')),anglingEffects('basic',0,{...deep,water:'net'}))
 assert.ok(anglingEffects('comet',3,deep,gear('deep','rod'),gear('deep','float')).rare<=.45)
})
test('seeded population draws respect landmark gear gates and show real rare uplift without changing legacy IDs',()=>{
 let n=123;const rolls=Array.from({length:2000},()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296})
 const base=anglingEffects('basic',0,deep),advanced=anglingEffects('basic',0,deep,gear('deep','rod'),gear('deep','float'))
 const plain=rolls.map(r=>pilotCatch('basic',deep,12,r,base)),boost=rolls.map(r=>pilotCatch('basic',deep,12,r,advanced))
 assert.ok(boost.filter(f=>f?.period==='rare').length>plain.filter(f=>f?.period==='rare').length)
 assert.ok(boost.every(f=>f&&canCatch(f.name,'basic','deep')))
 assert.deepEqual(boost,rolls.map(r=>pilotCatch('basic',deep,12,r,advanced)))
})
test('tools and clothes depend on fit and tier, no inappropriate tool bonus and no guaranteed extra resources',()=>{
 const good=gatheringEffect(gear('amazon','axe'),'amazon','wood','rain')
 const low=gatheringEffect(gear('amazon','axe',1),'amazon','wood','rain')
 assert.ok(good.actionSeconds<low.actionSeconds&&good.bonusChance>low.bonusChance)
 assert.equal(gatherYield(0,1,good),2);assert.equal(gatherYield(.95,1,good),1)
 assert.deepEqual(gatheringEffect(gear('amazon','axe'),'amazon','stone','rain'),{actionSeconds:1,bonusChance:0})
 assert.ok(clothingComfort(gear('ice','clothes'),'ice','snow').comfort>clothingComfort(gear('ice','clothes'),'ice','heat').comfort)
})