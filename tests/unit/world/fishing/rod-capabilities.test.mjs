import test from 'node:test'
import assert from 'node:assert/strict'
import {rods,rodSpec,rodLandmarkTier,buyRod,validRods} from '../../../../src/world/fishing/gear/fishing-rods.ts'
import {baitKinds,consumeBait,selectBait,buyBait} from '../../../../src/world/fishing/gear/bait.ts'
import {catchRarity,choose,fish,fishRequirement,canCatch} from '../../../../src/world/fishing/catalog/fishing.ts'
import {FishingChallenge} from '../../../../src/world/fishing/encounter/fishing-challenge.ts'
import {settlement} from '../../../../src/world/land/settlement.ts'

test('rod rarity bonuses increase by purchase rank independently of selected bait and preserve starter odds',()=>{
 const order=rods.filter(r=>r.id!=='lava').sort((a,b)=>a.cost-b.cost)
 assert.equal(catchRarity(),.08)
 for(let i=1;i<order.length;i++){
  assert.ok(order[i].rare>order[i-1].rare)
  assert.ok(order[i].precision>order[i-1].precision)
 }
 for(const rod of order){
  for(const [bait,spec] of baitKinds.entries()){
   assert.ok(Math.abs(catchRarity(bait,rod.id)-(spec.rare+rod.rare))<1e-9)
   let rare=0
   for(let i=0;i<1000;i++)if(choose('home',12,(i+.5)/1000,bait,rod.id,'sea').period==='rare')rare++
   assert.equal(rare,Math.round(catchRarity(bait,rod.id)*1000))
  }
 }
 assert.equal(catchRarity(3,'comet','net'),.08)
 for(let i=0;i<100;i++)assert.equal(choose('home',12,i/100,3,'comet','net'),choose('home',12,i/100,0,'basic','net'))
})
test('purchased rod tiers improve fight precision, independent of reel and line; existing large habitat gates remain',()=>{
 let old=0,oldPerfect=0
 for(const rod of rods.filter(r=>r.id!=='lava').sort((a,b)=>a.cost-b.cost)){
  const c=new FishingChallenge(0,true,.25,rod.window,0,.8,0,rod.precision)
  assert.ok(c.tolerance>=old);old=c.tolerance
  assert.ok(c.perfectTolerance>oldPerfect);oldPerfect=c.perfectTolerance
  assert.equal(c.duration,18)
  assert.ok(c.tolerance<=.072)
 }
 assert.match(rodLandmarkTier('star'),/대형/);assert.match(rodLandmarkTier('comet'),/초대형/)
 for(const f of fish.filter(f=>fishRequirement(f.name)&&fishRequirement(f.name).rod!=='lava')){
  const req=fishRequirement(f.name)
  assert.equal(canCatch(f.name,'basic','any'),false)
  assert.equal(canCatch(f.name,'comet','net'),false)
  assert.equal(canCatch(f.name,'comet','any'),true)
  if(req.rod==='comet')assert.equal(canCatch(f.name,'star','any'),false)
  if(req.rod==='star')assert.equal(canCatch(f.name,'star','any'),true)
 }
})
test('buying an advanced rod neither alters legacy ownership schema nor adds bait consumption',()=>{
 const home=settlement(null);home.miles=3000
 assert.ok(buyRod(home,'comet'));assert.ok(validRods(home.rodRack))
 assert.equal(rodSpec(home.rodRack.equipped).rare,.12)
 assert.ok(buyBait(home,3,5));assert.ok(selectBait(home,3))
 const copy=settlement(JSON.stringify(home))
 assert.deepEqual(copy.rodRack,home.rodRack)
 const before=copy.bait.stock[2],miles=copy.miles
 assert.ok(consumeBait(copy))
 for(let i=0;i<10;i++)choose('home',12,i/10,3,'comet','sea')
 assert.equal(copy.bait.stock[2],before-1);assert.equal(copy.miles,miles)
})
