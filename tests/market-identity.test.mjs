import test from 'node:test'
import assert from 'node:assert/strict'
import {settlement} from '../src/world/land/settlement.ts'
import {marketOffers,marketTrade} from '../src/world/shops/market-trade.ts'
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
