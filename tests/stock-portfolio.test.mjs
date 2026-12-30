import test from 'node:test'
import assert from 'node:assert/strict'
import {change,holdingMetrics,portfolioMetrics,portfolio,price,quote,trade} from '../src/world/shops/stock-market.ts'
const t=Date.parse('2026-12-25T05:20:30Z'),later=t+24*60*60*1000
test('selected holding shows fee-inclusive cost basis, value and unrealized return separately from daily movement',()=>{
 const s={miles:10000},q=quote(s,0,3,t),q2=quote(s,0,2,later)
 assert.equal(trade(s,0,3,t),'')
 assert.equal(trade(s,0,2,later),'')
 const m=holdingMetrics(s,0,later),basis=q.cost+q2.cost,value=5*price(0,later)
 assert.deepEqual(m,{id:0,held:5,basis,average:basis/5,current:price(0,later),value,gain:value-basis,rate:(value-basis)/basis,daily:change(0,later)})
 assert.equal(trade(s,0,-2,later),'')
 const remaining=holdingMetrics(s,0,later)
 assert.equal(remaining.held,3);assert.equal(remaining.basis,Math.round(basis*3/5))
 assert.equal(remaining.average,remaining.basis/3)
 assert.equal(remaining.gain,remaining.value-remaining.basis)
 assert.equal(trade(s,0,-3,later),'')
 assert.deepEqual(holdingMetrics(s,0,later),{id:0,held:0,basis:0,average:null,current:price(0,later),value:0,gain:0,rate:null,daily:change(0,later)})
})
test('portfolio totals only owned companies; reads old short arrays without mutation or dividing by zero',()=>{
 const s={miles:500,shares:{held:[2,0,4],spent:[300,0,0]}},before=structuredClone(s)
 const m=portfolioMetrics(s,t)
 assert.equal(m.holdings.length,2);assert.deepEqual(m.holdings.map(h=>h.id),[0,2])
 const value=2*price(0,t)+4*price(2,t)
 assert.deepEqual({shares:m.shares,basis:m.basis,value:m.value,gain:m.gain,rate:m.rate},{shares:6,basis:300,value,gain:value-300,rate:(value-300)/300})
 assert.equal(m.holdings[1].rate,null)
 assert.deepEqual(portfolio(s,t),{worth:m.value,spent:m.basis,gain:m.gain})
 assert.deepEqual(holdingMetrics(s,29,t).held,0)
 assert.deepEqual(s,before)
 assert.deepEqual(portfolioMetrics({miles:10},t),{holdings:[],shares:0,basis:0,value:0,gain:0,rate:null})
})
