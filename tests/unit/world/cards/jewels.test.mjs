import test from 'node:test'
import assert from 'node:assert/strict'
import {jewelStart,jewelPlay,jewelLegal,jewelScore,jewelWinners,jewelView,moves,stalls,visitors,sum,wild} from '../../../../src/world/cards/rules/jewels.ts'
import {jewelBot} from '../../../../src/world/cards/rules/jewel-bot.ts'
const seeded=s=>()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff
const start=(n=3,s=7)=>jewelStart(n,seeded(s))
test('the table is laid for the number of friends: chips, four stalls a row and one visitor more than seats',()=>{
 assert.deepEqual([0,1,2].map(l=>stalls.filter(c=>c.level===l).length),[40,30,20])
 for(const [n,chips] of [[2,4],[3,5],[4,7],[5,8]]){const g=start(n);assert.deepEqual(g.bank,[chips,chips,chips,chips,chips,5]);assert.equal(g.guests.length,n+1);assert.deepEqual(g.market.map(r=>r.length),[4,4,4])}
})
test('three different chips, or two alike only while four are left; never the wild chip',()=>{
 const g=start(),t=moves.take
 assert.ok(jewelLegal(g,0,[t(0),t(1),t(2)]));assert.ok(!jewelLegal(g,0,[t(0),t(1)]));assert.ok(!jewelLegal(g,0,[t(0),t(0),t(1)]));assert.ok(!jewelLegal(g,0,[t(0),t(1),t(wild)]))
 assert.ok(jewelLegal(g,0,[moves.pair(0)]));g.bank[0]=3;assert.ok(!jewelLegal(g,0,[moves.pair(0)]));g.bank=[1,1,0,0,0,5];assert.ok(jewelLegal(g,0,[t(0),t(1)]))
})
test('more than ten chips are handed back before the turn passes on',()=>{
 const g=start();g.wallets[0]=[3,3,3,0,0,0];assert.equal(jewelPlay(g,0,[moves.take(0),moves.take(1),moves.take(3)]),false);assert.equal(g.back,2)
 assert.ok(!jewelLegal(g,0,[moves.pair(4)]));assert.equal(jewelPlay(g,0,[moves.back(0)]),false);assert.equal(jewelPlay(g,0,[moves.back(1)]),true);assert.equal(sum(g.wallets[0]),10)
})
test('a stall can be kept with a wild chip, three at most, and one kept unseen stays secret',()=>{
 const g=start(),id=g.market[1][2];assert.equal(jewelPlay(g,0,[moves.keep(1,2)]),true);assert.deepEqual(g.kept[0],[id]);assert.equal(g.wallets[0][wild],1);assert.notEqual(g.market[1][2],id)
 jewelPlay(g,0,[moves.keepPack(2)]);const secret=g.kept[0][1];assert.deepEqual(jewelView(g,1).kept[0],[id,-3]);assert.deepEqual(jewelView(g,0).kept[0],[id,secret]);assert.ok(!JSON.stringify(jewelView(g,1).packs).includes('['+g.packs[0][0]))
 jewelPlay(g,0,[moves.keepPack(0)]);assert.ok(!jewelLegal(g,0,[moves.keepPack(0)]))
})
test('buying uses discounts first, then wild chips, returns the price and welcomes one visitor',()=>{
 const g=start(),id=g.market[0][0],{cost,color}=stalls[id],v=visitors[g.guests[0]]
 v.wants.forEach((n,c)=>{const pool=stalls.filter(s=>s.color===c&&s.level===1);for(let i=0;i<n;i++)g.owned[0].push(pool[i].id)})
 const have=[0,1,2,3,4].map(c=>v.wants[c]),price=cost.map((n,i)=>Math.max(0,n-have[i])),bank=g.bank.slice()
 g.wallets[0]=[...price,1];const short=price.findIndex(n=>n>0);if(short>=0)g.wallets[0][short]--
 assert.equal(jewelPlay(g,0,[moves.buy(0,0)]),true);assert.ok(g.owned[0].includes(id));assert.equal(sum(g.wallets[0]),short>=0?0:1);assert.equal(sum(g.bank)-sum(bank),sum(price))
 assert.equal(g.hosted[0].length,1);assert.ok(jewelScore(g,0)>=3);assert.ok(color>=0)
})
test('equal points go to whoever bought fewer stalls; pets always finish a game',()=>{
 const g=start(2),three=stalls.filter(s=>s.points===3),ones=stalls.filter(s=>s.points===1);g.owned=[[three[0].id],ones.slice(0,3).map(s=>s.id)];assert.deepEqual(jewelWinners(g),[0])
 for(const n of [2,5]){const p=start(n,n);let turns=0;while(!p.wallets.some((_,i)=>jewelScore(p,i)>=15)){assert.ok(turns<n*80);while(!jewelPlay(p,turns%n,jewelBot(p,turns%n)));turns++}}
})
