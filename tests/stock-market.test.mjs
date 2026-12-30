import test from 'node:test'
import assert from 'node:assert/strict'
import {change,chart,headlines,listings,minute,mostAffordable,noShares,opening,portfolio,price,quote,trade} from '../src/world/shops/stock-market.ts'
import {shareKinds,shareLimit,validShares} from '../src/world/plaza/new-town-save.js'
const now=Date.parse('2026-12-25T05:20:30Z'),hour=60*minute
test('thirty made-up companies, each with its own name and at least two stories',()=>{
 assert.equal(listings.length,shareKinds)
 assert.equal(new Set(listings.map(s=>s.id)).size,shareKinds);assert.equal(new Set(listings.map(s=>s.name)).size,shareKinds)
 // Over a year every company is in the news, and no headline runs twice in a row.
 const seen=listings.map(()=>new Set());let last=''
 for(let d=0;d<365;d+=3)for(const n of headlines(now+d*24*hour,12).reverse()){seen[n.at].add(n.text)}
 seen.forEach((s,i)=>assert.ok(s.size>=2,listings[i].name))
 for(const n of headlines(now,60)){assert.notEqual(n.text,last);last=n.text;assert.ok(n.time<=now)}
})
test('both players see one price, which moves by the minute and stays sane',()=>{
 for(let i=0;i<shareKinds;i++){
  assert.equal(price(i,now),price(i,Math.floor(now/minute)*minute))
  for(let h=0;h<24*365;h+=17){const p=price(i,now+h*hour),b=listings[i].base;assert.ok(Number.isInteger(p)&&p>b*.35&&p<b*2.8,listings[i].name+' '+p)}
  assert.equal(chart(i,now,24*hour).at(-1).price,price(i,now))
  assert.equal(change(i,opening(now)),0)
 }
})
test('buying and selling moves miles once, costs the fee and never goes below zero',()=>{
 const s={miles:1000},q=quote(s,0,3,now)
 assert.equal(trade(s,0,3,now),'');assert.equal(s.miles,1000-q.cost);assert.equal(s.shares.held[0],3);assert.ok(validShares(s.shares))
 assert.equal(portfolio(s,now).worth,3*price(0,now))
 assert.equal(trade(s,0,-4,now),'shares');assert.equal(trade(s,0,-3,now),'')
 assert.ok(s.miles<1000,'no free money in a round trip');assert.equal(s.shares.spent[0],0);assert.ok(validShares(s.shares))
 for(const n of [0,1.5,NaN,Infinity])assert.equal(trade(s,0,n,now),'bad')
 assert.equal(trade(s,99,1,now),'bad')
 const poor={miles:5};assert.equal(trade(poor,0,1,now),'miles');assert.deepEqual(poor,{miles:5})
 const rich={miles:1e6},most=mostAffordable(rich,1,now);assert.equal(most,shareLimit);assert.equal(trade(rich,1,most,now),'');assert.equal(trade(rich,1,1,now),'limit')
 const little={miles:400};const n=mostAffordable(little,0,now);assert.ok(quote(little,0,n,now).cost<=400&&quote(little,0,n+1,now).cost>400)
})
test('a purse from before new companies were listed still opens and trades',()=>{
 const s={miles:5000,shares:{held:[1,0],spent:[70,0]}}
 assert.ok(validShares(s.shares));assert.equal(trade(s,29,2,now),'');assert.equal(s.shares.held.length,shareKinds);assert.equal(s.shares.held[0],1);assert.ok(validShares(s.shares))
 for(const bad of [{held:[1],spent:[]},{held:[100],spent:[1]},{held:[0],spent:[5]},{held:Array(31).fill(0),spent:Array(31).fill(0)},{...noShares(),x:1}])assert.equal(validShares(bad),false)
})
