import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../src/world/land/settlement.ts'
import {marketOffers,marketTrade} from '../src/world/shops/market-trade.ts'
import {fruitWorth,sellAllFruit,sellFruit} from '../src/world/shops/provisions.ts'
test('all eight fruits sell, one or many at a time, never more than held',()=>{
 const s=settlement(null);s.miles=0;s.fruit=[3,1,2]
 assert.equal(sellFruit(s,0),true);assert.deepEqual([s.fruit,s.miles],[[2,1,2,0,0,0,0,0],20])
 assert.equal(sellFruit(s,7),false);assert.equal(sellFruit(s,0,3),false);assert.equal(sellFruit(s,0,-1),false);assert.equal(sellFruit(s,0,0),false)
 s.fruit=[2,1,2,1,1,1,1,1]
 const worth=fruitWorth(s),miles=s.miles
 assert.equal(worth,2*20+30+2*40+40+50+30+30+40)
 assert.equal(marketOffers('fruit',s).filter(o=>o.sell).length,8)
 assert.equal(marketTrade('fruit','fruit-sell-2',s,2),true);assert.equal(s.miles,miles+80)
 assert.equal(marketTrade('fruit','fruit-2',s,2),false)
 assert.equal(sellAllFruit(s),worth-80)
 assert.deepEqual([s.fruit,s.miles,sellAllFruit(s)],[Array(8).fill(0),miles+worth,0])
 s.stock[0]=4
 assert.equal(marketTrade('produce','crop-sell-0',s,4),true);assert.equal(s.stock[0],0)
 delete s.fruit
 assert.deepEqual([sellFruit(s,0),sellAllFruit(s),fruitWorth(s)],[false,0,0])
})
test('markets trade disjoint products and retain flower ownership',()=>{
 const s=settlement(null);s.miles=1000
 assert.ok(marketOffers('produce',s).every(o=>/^(crop|seed)-/.test(o.id)))
 assert.ok(marketOffers('fruit',s).every(o=>o.id.startsWith('fruit-')))
 assert.ok(marketOffers('flowers',s).every(o=>o.id.startsWith('flower-')))
 assert.equal(marketTrade('produce','fruit-0',s),false)
 assert.equal(marketTrade('produce','crop-buy-0',s),true)
 assert.equal(s.stock[0],1)
 assert.equal(marketTrade('produce','crop-sell-0',s),true)
 assert.equal(s.stock[0],0);assert.equal(s.miles,995)
 assert.equal(marketTrade('produce','seed-0',s),true)
 assert.equal(s.seeds[0],1)
 assert.equal(marketTrade('fruit','fruit-0',s),true)
 assert.equal(s.fruit[0],1)
 assert.equal(marketTrade('fruit','fruit-sell-0',s,2),false)
 assert.equal(marketTrade('fruit','fruit-sell-0',s),true)
 assert.equal(s.fruit[0],0)
 s.decor=[['hydrangea',10,11,0]]
 assert.equal(marketTrade('flowers','flower-tulipbed',s),true)
 assert.deepEqual(s.decor,[['hydrangea',10,11,0],['tulipbed']])
 assert.deepEqual(settlement(JSON.stringify(s)).decor,s.decor)
 s.miles=0
 const before=JSON.stringify(s)
 assert.equal(marketTrade('flowers','flower-tulipbed',s),false)
 assert.equal(marketTrade('produce','crop-sell-0',s),false)
 assert.equal(JSON.stringify(s),before)
})
