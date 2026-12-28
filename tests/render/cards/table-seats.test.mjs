import assert from 'node:assert/strict'
import test from 'node:test'
import {mostTurn,seatPlace} from '../../../src/render/cards/table/seat-places.ts'
import {roomFor} from '../../../src/render/cards/table/card-layout.ts'
import {flowerScene,standardScene} from '../../../src/render/cards/table/card-scenes.ts'
import {openCards} from '../../../src/render/cards/rooms/trump-turn.ts'
import {byName,whoSits} from '../../../src/render/cards/rooms/seat-names.ts'
import {cardGuide} from '../../../src/world/cards/rooms/card-guide.ts'
import {onlineModes} from '../../../src/world/cards/rooms/online-cards.ts'

test('up to five at the table: everyone has a chair of their own, in reach of a turned head',()=>{
 for(const half of [roomFor(16/9).half,roomFor(390/844).half])for(const n of [1,2,3,4]){
  const seats=Array.from({length:n},(_,i)=>seatPlace(i,n,half))
  for(const [i,a] of seats.entries())for(const b of seats.slice(i+1))assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=1,'chairs collide '+n+' '+half)
  assert.ok(mostTurn(seats,{x:0,z:4})<1.2)
 }
})
const card=(suit,rank)=>({suit,rank}),one={mode:'one',hand:[card('S',3),card('H',9),card('D',4),card('J',14)],handCounts:[4,5],discardTop:card('S',9),suit:'S',penalty:0,melds:[[],[]],stockCount:30,pileCount:1,dealer:[],dealerCount:0,finished:false,drawn:false}
test('exactly the cards that can be played glow, and the rest are shaded',()=>{
 const open=openCards(one);assert.deepEqual([...open].sort(),[0,1,3])
 const {cards}=standardScene(one,0,[1],roomFor(16/9),{picked:new Set(),label:c=>c.suit+c.rank,open}),mine=cards.filter(c=>'hand'in c.at)
 assert.deepEqual(mine.map(c=>!!c.glow),[true,true,false,true]);assert.deepEqual(mine.map(c=>!!c.dim),[false,false,true,false])
 assert.deepEqual([...openCards({...one,penalty:2,discardTop:card('S',2)})],[3])
})
test('cards held by the others carry no face at all',()=>{
 const trump=standardScene(one,0,[1],roomFor(16/9),{picked:new Set(),label:c=>c.suit}).cards
 const flower=flowerScene({hand:[0,4],handCounts:[2,7,7],table:[1,8],captured:[[],[],[]],stockCount:20,pending:null},0,[1,2],roomFor(16/9),{label:String,legal:[]}).cards
 for(const list of [trump,flower]){const others=list.filter(c=>'slot'in c.at);assert.ok(others.length>=5);for(const c of others)assert.equal(c.face,undefined)}
})
test('empty chairs belong to our pets, notes speak of names, and every game has its two teachers',()=>{
 const r={members:[1,0]};assert.deepEqual([0,1,2,3,4].map(i=>whoSits(r,i,false).who.kind),['player','player','pet','pet','pet'])
 assert.equal(byName('3번 자리 승리',i=>'자리'+i),'자리2 승리')
 for(const mode of onlineModes)assert.deepEqual([...new Set(cardGuide[mode].map(([who])=>who))].sort(),['peace','spoon'],mode)
})
