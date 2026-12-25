import assert from 'node:assert/strict'
import test from 'node:test'
import {cardSize,heldFan,loose,roomFor,rows,spread} from '../../../src/render/cards/table/card-layout.ts'
import {standardScene} from '../../../src/render/cards/table/card-scenes.ts'
import {cellBounds,faceCell} from '../../../src/render/cards/art/card-atlas.ts'
test('open cards stay on the cloth without covering each other on wide and phone tables',()=>{
 for(const aspect of [16/9,390/844])for(const n of [1,5,8,16,24]){
  const room=roomFor(aspect),size=.62,spots=rows(n,room,{size})
  assert.equal(spots.length,n)
  for(const [i,a] of spots.entries()){
   assert.ok(Math.abs(a.x)+cardSize.w*size/2<=room.half+.001)
   for(const b of spots.slice(i+1))assert.ok(Math.abs(a.x-b.x)>=cardSize.w*size||Math.abs(a.z-b.z)>=cardSize.h*size,'overlap '+n)
  }
 }
})
test('a laid set keeps each corner index readable and respects its limit',()=>{
 const set=spread(5,0,0,.5);assert.ok(set[1].x-set[0].x>=.14);assert.ok(set[4].y>set[0].y)
 const tight=spread(13,0,0,.5,.3,1);assert.ok(tight[12].x-tight[0].x<=1.0001)
})
test('even a 52-card hand leaves every card a touchable strip',()=>{
 for(const [width,reach] of [[7,.16],[2.4,.17]])for(const n of [1,2,7,14,26]){
  const {cards,rows}=heldFan(n,width,reach);assert.equal(cards.length,n);assert.ok(rows<=3)
  for(let i=1;i<n;i++)if(cards[i].y===undefined||Math.abs(cards[i].x-cards[i-1].x)<reach-.001)assert.ok(cards[i].x<cards[i-1].x,'strip too thin '+n+' '+width)
  for(const c of cards)assert.ok(Math.abs(c.x)<=width/2)
 }
})
test('a hidden face can only ever show the back',()=>{
 assert.equal(faceCell('boksul'),0);assert.equal(faceCell('hwatu','nope'),0);assert.equal(faceCell('gem',undefined),0)
 const used=new Set();for(let i=0;i<55;i++){const b=cellBounds(i);assert.ok(b.u0>=0&&b.u1<=1&&b.v0>=0&&b.v1<=1);used.add(b.u0+','+b.v0)}
 assert.equal(used.size,55);assert.equal(loose('a'),loose('a'))
})
test('a shown poker hand is never buried under the deck',()=>{
 const five=[1,2,3,4,5].map(rank=>({suit:'S',rank})),six=five.map(c=>({...c,suit:'H'}))
 for(const aspect of [16/9,390/844]){
  const {cards,stacks}=standardScene({mode:'poker',hand:five,handCounts:[5,5],stockCount:42,pileCount:0,melds:[[],[]],dealer:[],dealerCount:0,finished:true,revealedHands:[five,six]},0,[1],roomFor(aspect),{picked:new Set(),label:c=>c.suit})
  const deck=stacks[0],shown=cards.filter(c=>c.at.z!==undefined);assert.equal(shown.length,5)
  for(const c of shown)assert.ok(Math.abs(c.at.x-deck.x)>=cardSize.w*(c.at.size+deck.size)/2,'covered at '+aspect)
 }
})
