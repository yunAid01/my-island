import test from 'node:test'
import assert from 'node:assert/strict'
import {FishingChallenge,fishingTargets} from '../../../../src/world/fishing/encounter/fishing-challenge.ts'
import {rodSpec} from '../../../../src/world/fishing/gear/fishing-rods.ts'

const comet=rodSpec('comet')
const tiers=['common','rare','legend']
const make=(tier,seed)=>new FishingChallenge(0,tier!=='common',seed,tier==='legend'?comet.window:0,0,1,0,tier==='legend'?comet.precision:0,tier==='legend')
function atFake(c){
 for(let t=0;t<c.duration;t+=.006)if(c.snapshot(t).feint)return t
 throw Error('no red feint')
}
test('seeded fake zones are separate from white/gold windows and cost one life only when pressed',()=>{
 for(const tier of tiers)for(let i=0;i<30;i++){
  const c=make(tier,i/30)
  for(let section=-4;section<=8;section++){
   const {lit,golds,fakes}=c.sweep(section),all=[...lit,...fakes].sort((a,b)=>a-b)
   assert.equal(fakes.length,tier==='common'?1:2)
   assert.ok(golds.every(k=>lit.includes(k)&&!fakes.includes(k)))
   assert.equal(new Set(all).size,all.length)
   for(let j=1;j<all.length;j++)assert.ok(fishingTargets[all[j]]-fishingTargets[all[j-1]]>2*c.tolerance)
  }
  const t=atFake(c),before=c.snapshot(t)
  assert.equal(before.ready,false);assert.equal(before.special,false);assert.equal(before.perfect,false)
  assert.equal(c.hit(t),'fake')
  assert.equal(c.snapshot(t).hearts,before.hearts-1)
  assert.equal(c.snapshot(t).stamina,before.stamina)
  // Deliberate further hits are further mistakes, never a damage/reward exploit.
  assert.equal(c.hit(t),'fake')
  assert.equal(c.hit(t),'lost');assert.equal(c.snapshot(t).hearts,0)
  assert.equal(c.hit(t),'idle')
  const dodge=make(tier,i/30)
  atFake(dodge)
  for(let t=0;t<dodge.duration;t+=.01)dodge.snapshot(t)
  assert.equal(dodge.snapshot(dodge.duration).hearts,3)
 }
})
test('ignoring red feints leaves enough genuine white/yellow strikes for every tier',()=>{
 for(const tier of tiers)for(let i=0;i<50;i++){
  const c=make(tier,i/50)
  for(let t=0;t<c.duration&&c.snapshot(t).status==='playing';t+=.016){
   const s=c.snapshot(t)
   if(s.ready)c.hit(t)
  }
  assert.equal(c.snapshot(c.duration).status,'won',tier+' '+i)
  assert.equal(c.snapshot(c.duration).hearts,3)
 }
})

test('maximum density still leaves multiple layouts across seeds for each rarity',()=>{
 for(const tier of tiers){
  const plans=new Set(),max=tier==='common'?8:tier==='rare'?8:7
  for(let i=0;i<200;i++){
   const c=make(tier,i/200),s=c.sweep(0),all=[...s.lit,...s.fakes].sort((a,b)=>a-b)
   assert.ok(all.length<=8);assert.ok(s.golds.length<=1)
   if(all.length===max)plans.add(String(all))
  }
  assert.ok(plans.size>=5,tier+' max-density patterns: '+plans.size)
 }
})

test('rod window, float precision, reel duration and line speed retain real advantages',()=>{
 const bare=new FishingChallenge(0,true,.37,0,0,1,0,0,true)
 const tuned=new FishingChallenge(0,true,.37,.72,6,1,.12,.014,true)
 assert.equal(bare.maxStamina,tuned.maxStamina)
 assert.ok(tuned.tolerance>bare.tolerance&&tuned.perfectTolerance>bare.perfectTolerance)
 assert.ok(tuned.duration>bare.duration&&tuned.speed<bare.speed)
 assert.equal(tuned.snapshot(0).hearts,3)
})