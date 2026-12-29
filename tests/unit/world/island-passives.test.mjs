import {test} from 'node:test'
import assert from 'node:assert/strict'
import {activityPerk,resolveActivity,perkDemo} from '../../../src/world/gear-dungeon/island-passives.ts'
const choices=[['lava','shovel','ore','land','clear',12],['sky','clothes','walk','slope','wind',12],['ice','clothes','walk','snow','snow',12],['amazon','net','insect','land','rain',12],['deep','rod','fish','deep','clear',12],['desert','clothes','walk','sand','heat',12],['squirrel','axe','forage','land','clear',12],['moon','rod','fish','sea','clear',22]]
const c=(island,kind,tier=10)=>({island,kind,tier})
const x=([region,,activity,terrain,weather,hour])=>({region,activity,terrain,weather,hour})
test('eight specialties differ by capability, not just rank; no universal best',()=>{
 const all=choices.map(([island,kind,...rest],i)=>activityPerk(c(island,kind),x(choices[i])))
 assert.equal(new Set(all.map(v=>v.title)).size,8)
 assert.equal(new Set(all.map(({title,...v})=>JSON.stringify(v))).size,8)
 for(const [i,row] of choices.entries()){
  const gear=c(row[0],row[1])
  assert.deepEqual(perkDemo(gear),all[i])
  assert.equal(activityPerk(gear,{...x(row),activity:'unrelated'}).title,'기본')
  const elsewhere=activityPerk(gear,{...x(row),region:'home'})
  assert.ok(elsewhere.stability<=all[i].stability&&elsewhere.bonusChance<=all[i].bonusChance&&elsewhere.discoveryChance<=all[i].discoveryChance&&elsewhere.fatigueFactor>=all[i].fatigueFactor)
 }
 assert.equal(activityPerk(c('moon','rod'),{...x(choices[7]),hour:12}).title,'기본')
 assert.equal(activityPerk(c('amazon','net'),{...x(choices[3]),weather:'clear'}).title,'기본')
 assert.notEqual(activityPerk(c('amazon','shovel'),{...x(choices[3]),activity:'plant'}).title,'기본')
})
test('deterministic rolls produce meaningful activity yields while preserving ordinary unlocks',()=>{
 const b={seconds:10,fatigue:10,units:1,canDiscover:true},r={bonus:.1,discovery:.1}
 const ore=resolveActivity(c('lava','shovel'),x(choices[0]),b,r);assert.equal(ore.units,2);assert.ok(ore.seconds<10)
 const ice=resolveActivity(c('ice','clothes'),x(choices[2]),b,r);assert.ok(ice.steady>.2&&ice.fatigue<10);assert.equal(ice.units,1)
 const amazon=resolveActivity(c('amazon','net'),x(choices[3]),b,r);assert.equal(amazon.discovered,true);assert.equal(amazon.units,1)
 assert.equal(resolveActivity(c('amazon','net'),x(choices[3]),{...b,canDiscover:false},r).discovered,false)
 const high=resolveActivity(c('lava','shovel',10),x(choices[0]),b,r),low=resolveActivity(c('lava','shovel',1),x(choices[0]),b,r)
 assert.ok(high.units>low.units)
 assert.equal(resolveActivity(c('lava','shovel'),x(choices[0]),b,{bonus:.99,discovery:.99}).units,1)
})
