import test from 'node:test'
import assert from 'node:assert/strict'
import {fish} from '../../../../src/world/fishing/catalog/fishing.ts'
import {heldFish,consumeCaughtFish,fishMarketSite,fishMarketDoor,fishMarketBlocked,nearFishMarket} from '../../../../src/world/fishing/market/fish-market.ts'
import {ground} from '../../../../src/world/travel/journey.ts'
const name=fish[0].name
test('market reflects real catches and consumes exactly one, preserving records',()=>{
 const book={[name]:{count:1,total:7,best:38,donated:true}}
 assert.equal(heldFish(book)[0].count,1)
 assert.equal(consumeCaughtFish(book,name,()=>true),true)
 assert.equal(consumeCaughtFish(book,name,()=>true),false)
 assert.deepEqual(book[name],{count:0,total:7,best:38,donated:true})
 assert.equal(heldFish(book).length,0)
})
test('failed storage and stale selection do not consume fish',()=>{
 const book={[name]:{count:2,total:7,best:38}}
 assert.equal(consumeCaughtFish(book,name,()=>false),false)
 assert.equal(consumeCaughtFish(book,name,()=>{throw Error('storage')}),false)
 assert.equal(consumeCaughtFish(book,'unknown',()=>true),false)
 assert.equal(book[name].count,2)
})
test('market footprint and front approach are distinct, on dry ground',()=>{
 assert.equal(fishMarketBlocked(fishMarketSite.x,fishMarketSite.z),true)
 assert.equal(fishMarketBlocked(fishMarketDoor.x,fishMarketDoor.z),false)
 assert.equal(nearFishMarket(fishMarketDoor.x,fishMarketDoor.z),true)
 assert.notEqual(ground('home',0,fishMarketDoor.x,fishMarketDoor.z),null)
})
