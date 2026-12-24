import test from 'node:test'
import assert from 'node:assert/strict'
import {gemBoard,gemJewel} from '../../src/render/fair-gem-board.ts'
import {boksulCardArt} from '../../src/render/boksul-card-art.ts'
import {gemStart,gemPlay,gemLegal} from '../../src/world/fair-cards.ts'
const view=(g=gemStart(),mine=true,wins=[])=>({mode:'local',players:[0,1],mine,bot:null,board:{turn:0,by:-1,last:-1,seq:0,wins,scores:[0,0,0,0],gem:g}})
const draw=v=>gemBoard(v,i=>'Player '+i)
const moves=html=>[...html.matchAll(/<button[^>]*data-card-move="(\d+)"[^>]*>/g)].map(([tag,n])=>[+n,!tag.includes('disabled')])
test('all original moves and rule-based disabled states are retained without hiding unaffordable cards',()=>{
 const g=gemStart()
 for(const state of [view(g),view(g,false),view(g,true,[0])]){
  const html=draw(state)
  assert.equal(moves(html).length,13)
  assert.deepEqual(moves(html).map(([n,enabled])=>enabled),Array.from({length:13},(_,i)=>state.mine&&!state.board.wins.length&&gemLegal(g,0,i)))
 }
 gemPlay(g,0,1);gemPlay(g,0,2)
 assert.equal(moves(draw(view(g))).find(([n])=>n===4)[1],true)
 assert.match(draw(view(g)),/data-affordable="true"/)
})
test('jewel shapes distinguish each resource independently of color and need no external asset',()=>{
 const art=Array.from({length:4},(_,i)=>gemJewel(i))
 assert.equal(new Set(art).size,4)
 for(const icon of art){assert.match(icon,/<svg/);assert.match(icon,/<path/);assert.doesNotMatch(icon,/href=|<image|id=/)}
})
test('board exposes wallet capacity, goal progress, discount and available cost in readable labels',()=>{
 const g=gemStart();g.workshops[0][1]=1;g.wallets[0][1]=9
 const html=draw(view(g))
 assert.match(html,/9\/10/)
 assert.match(html,/0\/10/)
 assert.match(html,/data-gem-discount/)
 assert.match(html,/data-gem-cost/)
 assert.match(html,/data-missing="true"/)
 assert.match(html,/data-card-move="1"/)
})

test('purchased Boksul cards retain their actual identity and appear only in the owner collection',()=>{
 const g=gemStart()
 const before=draw(view(g))
 assert.match(before,/data-gem-owned-count="0"/)
 gemPlay(g,0,1);gemPlay(g,0,2);gemPlay(g,0,4)
 const html=draw(view(g))
 assert.match(html,/data-gem-collector="0"[\s\S]*?data-gem-owned="0"/)
 assert.match(html,/data-gem-collector="1"[\s\S]*?data-gem-owned-count="0"/)
 assert.doesNotMatch(html,/data-gem-market-card="0"/)
 assert.match(html,/data-gem-market-card="5"/)
 assert.match(html,/복슬이/)
 assert.equal(moves(html).length,13)
})
test('Boksul card artwork uses the same white droopy-eared pout mascot on sunny, ocean, garden and starlight cards',()=>{
 const faces=['D','S','C','H'].map(suit=>boksulCardArt({suit,rank:1}))
 for(const art of faces){
  assert.match(art,/data-boksul-mascot="white-pout"/)
  assert.match(art,/data-boksul-ear="left"/)
  assert.match(art,/data-boksul-ear="right"/)
  assert.match(art,/data-boksul-head="true"[^>]+fill="#fffcfa"/)
  assert.doesNotMatch(art,/<image|https?:\/\/[^"]+\.(png|jpg|webp)/)
 }
 assert.equal(new Set(faces).size,4)
 const shaded=boksulCardArt({suit:'D',rank:11},'gem-card-10')
 assert.match(shaded,/id="gem-card-10-white"/)
 assert.match(shaded,/url\(#gem-card-10-white\)/)
 const html=draw(view())
 assert.match(html,/data-boksul-mascot="white-pout"/)
 assert.match(html,/id="gem-card-0-white"/)
})