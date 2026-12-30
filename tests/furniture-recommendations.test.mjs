import test from 'node:test'
import assert from 'node:assert/strict'
import {furnishings,buyFurniture} from '../src/world/furniture/furniture.ts'
import {furnitureRecommendations,furnitureShopDay} from '../src/world/furniture/furniture-recommendations.ts'
import {settlement} from '../src/world/land/settlement.ts'

test('same six recommendations for both accounts until 06:00 KST, then rotate',()=>{
 const before=Date.parse('2026-12-24T20:59:59.999Z'),after=before+1
 assert.equal(furnitureShopDay(after),furnitureShopDay(before)+1)
 assert.deepEqual(furnitureRecommendations(before),furnitureRecommendations(before-12*3600000))
 const a=furnitureRecommendations(after),b=furnitureRecommendations(after)
 assert.equal(new Set(a).size,6)
 assert.deepEqual(a,b)
 assert.notDeepEqual(a,furnitureRecommendations(before))
 assert.ok(a.every(i=>furnishings[i]&&i!==20))
})
test('seasonal stock and story rewards remain separate from recommendations',()=>{
 for(let d=0;d<366;d++){
  const time=Date.UTC(2026,0,1+d,21)
  const picks=furnitureRecommendations(time)
  assert.equal(picks.length,6)
  assert.ok(!picks.includes(20))
  assert.ok(!picks.includes(19))
  assert.ok(picks.every(i=>i<81),'pieces of the far islands are sold there')
 }
 assert.deepEqual(furnitureRecommendations(NaN),[])
 assert.deepEqual(furnitureRecommendations(Date.parse('2027-02-28T14:59:59Z')),furnitureRecommendations(Date.parse('2027-02-28T15:00:00Z')))
})
test('recommendations do not spend money, create stock, reserve or restrict purchases',()=>{
 const now=Date.UTC(2026,11,25),a=settlement(null),b=settlement(null)
 a.miles=b.miles=1000
 const picks=furnitureRecommendations(now),index=picks[0],other=furnishings.findIndex((_,i)=>i<19&&!picks.includes(i))
 assert.equal(a.furniture,undefined);assert.equal(a.miles,1000)
 for(const player of [a,b]){
  assert.equal(buyFurniture(player,index,now),'')
  assert.equal(player.miles,1000-furnishings[index].price)
  assert.deepEqual(player.furniture,[index])
  assert.equal(buyFurniture(player,other,now),'')
 }
})
