import test from 'node:test'
import assert from 'node:assert/strict'
import {clerks,clerkBlocked,marketCounter,nearClerk} from '../../../../src/world/residents/family/clerks.ts'
import {clerkLines,clerkTalk} from '../../../../src/world/residents/family/talk.ts'
import {townBlocked,townReserved} from '../../../../src/world/plaza/new-town.ts'
import {districtLane} from '../../../../src/world/harbor/harbor-district.ts'
import {route} from '../../../../src/world/land/footpath.ts'
import {ground} from '../../../../src/world/travel/journey.ts'
import {fishMarketBlocked,fishMarketDoor} from '../../../../src/world/fishing/market/fish-market.ts'
import {orchardDoor,produceDoor} from '../../../../src/world/farming/produce-market.ts'
import {flowerDoor,nearFlowerShop} from '../../../../src/world/shops/flower-shop.ts'

test('each of the family stands on dry ground at an own shop, and can be walked up to',()=>{
 assert.deepEqual(clerks.map(c=>[c.name,c.shop]),[['박사장','농산물 시장'],['서여사','과수원 시장'],['쭌사장','수산시장']])
 const pass=(x,z)=>ground('home',0,x,z)!==null&&!townBlocked(x,z)&&!fishMarketBlocked(x,z)
 for(const [id,door] of [['produce',produceDoor],['orchard',orchardDoor],['fish',fishMarketDoor]]){
  const c=clerks.find(c=>c.id===id)
  assert.ok(clerkBlocked(c.x,c.z)&&townReserved(c.x,c.z)&&!districtLane(c.x,c.z,.3)&&Math.abs(ground('home',0,c.x,c.z))<.1)
  assert.equal(nearClerk(door.x,door.z)?.id,id);assert.equal(marketCounter(door.x,door.z),id!=='fish')
  assert.ok(pass(door.x,door.z)&&route({x:0,z:60},door,pass).length)
 }
 assert.ok(nearFlowerShop(flowerDoor.x,flowerDoor.z)&&pass(flowerDoor.x,flowerDoor.z))
})
test('the clerks chat about their day, not about a family, and never tell the same story twice in a row',()=>{
 for(const {id} of clerks){
  const told=[],heard=Array.from({length:clerkTalk[id].length-2},()=>clerkLines(id,told).join('|'))
  assert.equal(new Set(heard).size,heard.length)
  assert.ok(clerkTalk[id].every(l=>!/예진|누나|엄마|아빠|우리 딸/.test(l)))
  for(const page of clerkTalk[id].flatMap(l=>l.split('|')))assert.ok(page.length&&page.length<=60,page)
 }
})
