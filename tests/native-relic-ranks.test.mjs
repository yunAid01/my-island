import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {rankRecipe,relicRank,rankReason,relicBonus,upgradeRelic} from '../src/world/gear-dungeon/native-relic-ranks.ts'
import {rarePlans,forgeRare,forgeRecipe,chosenRare,selectRare} from '../src/world/forge/rare-weapons.ts'
import {emptyForage} from '../src/world/nature/forage.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {yardBook} from '../src/render/homes/yard-book.ts'
import {grantLoot,readLoot} from '../src/world/monsters/local-monster-loot.ts'
import {fieldDuel} from '../src/world/monsters/field-duel.ts'
import {rareModel} from '../src/render/forge/rare-model.ts'
import {carriedTools} from '../src/render/forge/carried-tools.ts'
const islands=Object.keys(rarePlans)
function setup(id){
 const h=settlement(null),book=yardBook(null),r=forgeRecipe(id)
 h.miles=100000;h.wood=10000;h.forage=emptyForage();h.forage.timber[r.materialIndex]=10000
 assert.equal(forgeRare(h,id,100),'')
 const material=rankRecipe(id,1).material.id
 book.setLoot(0,readLoot({counts:{[material]:100},claims:[]}))
 return {h,book,material}
}
for(const id of islands)test(id+' native forged rank upgrades 1–10 with actual regional loot, mileage, timber and wins',()=>{
 const {h,book,material}=setup(id);const persist=next=>{book.setLoot(0,next);return true}
 assert.equal(relicRank(book.loot(0),h.relics,id),1)
 assert.equal(chosenRare(h,rarePlans[id].type),id)
 for(let rank=1;rank<10;rank++){
  const r=rankRecipe(id,rank),{miles,wood}=h,timber=h.forage.timber[r.materialIndex],count=book.loot(0).counts[material]
  assert(rankReason(h,book.loot(0),id,r.wins-1))
  assert(upgradeRelic(h,book.loot(0),id,100,rank,()=>false));assert.equal(h.miles,miles);assert.equal(h.wood,wood);assert.equal(h.forage.timber[r.materialIndex],timber)
  assert.equal(upgradeRelic(h,book.loot(0),id,r.wins,rank,persist),'')
  assert.equal(h.miles,miles-r.miles);assert.equal(h.wood,wood-r.wood);assert.equal(h.forage.timber[r.materialIndex],timber-r.timber);assert.equal(book.loot(0).counts[material],count-r.quantity)
  assert.equal(relicRank(book.loot(0),h.relics,id),rank+1)
  assert(upgradeRelic(h,book.loot(0),id,100,rank,persist))
 }
 assert.equal(rankRecipe(id,10),null);assert(rankReason(h,book.loot(0),id,100));assert.equal(relicRank(book.loot(1),h.relics,id),1)
 const raw=book.encode(h),reload=yardBook(null);reload.restore(raw)
 assert.equal(relicRank(reload.loot(0),settlement(raw).relics,id),10);assert(!Object.hasOwn(settlement(raw),'localMonsterLoot'))
 const grant=grantLoot(book.loot(0),id,'later-claim',null);assert.equal(grant.ranks[id],10)
 selectRare(h,rarePlans[id].type,null);assert.equal(chosenRare(h,rarePlans[id].type),undefined)
})
test('unowned relic and corrupt rank never receive damage; standard starter stays unchanged; highest rank still needs skill',()=>{
 const home=settlement(null),book=readLoot({counts:{},claims:[],ranks:{lava:10,sky:11,wood:9}})
 assert.deepEqual(book.ranks,{lava:10});assert.equal(relicRank(book,home.relics,'lava'),1)
 assert.deepEqual(Array.from({length:10},(_,i)=>relicBonus(i+1)),[0,0,0,1,1,1,1,2,2,2])
 for(const id of islands){
  const weapon=rarePlans[id].type
  function oneHit(rank,relic,advanced=true){const game=fieldDuel(id,weapon,'중',relic,advanced,rank);game.pose.foe.x=1.8;game.pose.foe.z=5;game.attack();game.advance(.4);return game.status().maxFoe-game.status().foe}
  assert.equal(oneHit(10,undefined),oneHit(1,undefined))
  assert.equal(oneHit(10,id,false),oneHit(1,id,false))
  assert.equal(oneHit(10,id)-oneHit(1,id),2)
  const g=fieldDuel(id,weapon,'상',id,true,10);for(let t=.1;t<60&&g.status().result==='play';t+=.1)g.advance(t)
  assert.equal(g.status().result,'lose')
 }
})
test('each native 3D relic rank has finite bounded model and rank changes in actual hand',()=>{
 for(const id of islands){
  const base=rareModel(id),baseBox=new T.Box3().setFromObject(base),baseSize=baseBox.getSize(new T.Vector3())
  let last
  for(let rank=2;rank<=10;rank++){
   const m=rareModel(id,rank),b=new T.Box3().setFromObject(m),sz=b.getSize(new T.Vector3()),orn=m.children.at(-1)
   assert(orn.geometry.index.count>0);assert(sz.toArray().every(Number.isFinite));assert(sz.z<=baseSize.z+.2)
   assert(b.intersectsBox(baseBox))
   assert.notEqual(orn.geometry.index.count,last);last=orn.geometry.index.count
  }
  const held=carriedTools(new T.Group());held.update(rarePlans[id].type,0,0,id,undefined,10)
  assert.equal(held.grip.children.filter(c=>c.visible).length,1);assert.equal(held.grip.userData.relic,id+':10')
  held.update(rarePlans[id].type,0,0,id,undefined,1);assert.equal(held.grip.children.filter(c=>c.visible).length,1)
 }
})
