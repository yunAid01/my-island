import test from 'node:test'
import assert from 'node:assert/strict'
import {FishingChallenge,fishingTargets} from '../../../../src/world/fishing/encounter/fishing-challenge.ts'
import {rodSpec} from '../../../../src/world/fishing/gear/fishing-rods.ts'
import {fish,fishRequirement,canCatch} from '../../../../src/world/fishing/catalog/fishing.ts'

const comet=rodSpec('comet')
const make=(tier,seed=.3,wild=1)=>new FishingChallenge(0,tier!=='common',seed,tier==='legend'?comet.window:0,0,wild,0,tier==='legend'?comet.precision:0,tier==='legend')
test('denser lane preserves disjoint lit windows and distinctly stronger fish tiers',()=>{
 assert.equal(fishingTargets.length,18)
 const normal=make('common'),rare=make('rare'),legend=make('legend')
 assert.ok(normal.maxStamina>=10&&rare.maxStamina>=16&&legend.maxStamina>=24)
 assert.ok(rare.speed>normal.speed&&legend.speed>rare.speed)
 assert.ok(rare.tolerance<normal.tolerance)
 assert.ok(legend.tolerance<new FishingChallenge(0,true,.3,comet.window,0,1,0,comet.precision).tolerance)
 for(const tier of ['common','rare','legend'])for(let seed=0;seed<1;seed+=.05){
  const c=make(tier,seed)
  for(let section=-5;section<8;section++){
   const {lit}=c.sweep(section)
   assert.ok(lit.every(k=>k>=0&&k<fishingTargets.length))
   for(let j=1;j<lit.length;j++)assert.ok(fishingTargets[lit[j]]-fishingTargets[lit[j-1]]>2*c.tolerance)
  }
 }
})
test('legendary comet-tier fish can be completed before timer with accurate critical timing',()=>{
 for(let i=0;i<50;i++){
  const c=make('legend',i/50)
  let actions=0
  for(let t=0;t<c.duration&&c.snapshot(t).status==='playing';t+=.016){
   const snap=c.snapshot(t)
   if(snap.ready&&snap.perfect){c.hit(t);actions++}
  }
  assert.equal(c.snapshot(c.duration).status,'won','legend schedule '+i)
  assert.ok(actions>=8,'legend needs sustained hits')
 }
 const names=fish.filter(f=>fishRequirement(f.name)?.rod==='comet')
 assert.ok(names.length>=9)
 assert.ok(names.every(f=>f.period==='rare'&&!canCatch(f.name,'basic','any')&&!canCatch(f.name,'comet','net')))
})
