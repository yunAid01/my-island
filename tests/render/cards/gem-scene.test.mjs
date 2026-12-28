import test from 'node:test'
import assert from 'node:assert/strict'
import {gemScene,gemShort} from '../../../src/render/cards/rooms/gem-scene.ts'
import {boksulCardArt} from '../../../src/render/cards/art/boksul-card-art.ts'
import {roomFor} from '../../../src/render/cards/table/card-layout.ts'
import {gemStart,gemPlay,gemLegal,gemCard} from '../../../src/world/cards/rules/fair-cards.ts'
const view=(g=gemStart(),mine=true,wins=[])=>({mode:'local',players:[0,1],mine,bot:null,board:{turn:0,by:-1,last:-1,seq:0,wins,scores:[0,0,0,0],gem:g}})
const draw=(v,play=()=>{},tell)=>gemScene(v.board.gem,0,[1],roomFor(16/9),v.mine&&!v.board.wins.length?play:undefined,tell)
const all=s=>[...s.cards,...s.gems].filter(c=>c.mark?.cardMove!==undefined)
test('every legal move can be made on the table and sends exactly its number; nothing works off turn',()=>{
 const g=gemStart();gemPlay(g,0,1);gemPlay(g,0,2)
 for(const state of [view(g),view(g,false),view(g,true,[0])]){
  const sent=[],scene=draw(state,m=>sent.push(m));for(const c of all(scene))c.pick?.()
  const live=state.mine&&!state.board.wins.length
  assert.deepEqual(sent.sort((a,b)=>a-b),Array.from({length:13},(_,i)=>i).filter(i=>live&&gemLegal(g,0,i)))
 }
 assert.ok(draw(view(g)).cards.find(c=>c.mark?.cardMove==='4').glow)
})
test('an unaffordable stall stays visible and tells which jewels are missing',()=>{
 const g=gemStart(),said=[],sent=[],scene=draw(view(g),m=>sent.push(m),t=>said.push(t)),stall=scene.cards.find(c=>c.mark.cardMove==='4')
 assert.equal(stall.glow,false);stall.pick();assert.deepEqual(sent,[]);assert.match(said[0],/더 모으면/)
 assert.deepEqual(gemShort(g,0,0),gemCard(0).cost);assert.match(stall.label,/부족/)
})
test('as many jewels lie on the table as the rules count, with readable totals',()=>{
 const g=gemStart();g.wallets[0][1]=9;g.wallets[1][2]=3
 const scene=draw(view(g)),count=k=>scene.gems.filter(x=>x.key.startsWith(k)).length
 for(const i of [0,1,2,3])assert.equal(count('bank'+i),8)
 assert.equal(count('me1'),9);assert.equal(count('seat1-2'),3);assert.equal(scene.gems.find(x=>x.key==='me1-0').badge,'9')
 assert.equal(new Set(scene.gems.map(x=>x.key)).size,scene.gems.length)
})
test('a bought card keeps its identity and moves from the market to its owner only',()=>{
 const g=gemStart();gemPlay(g,0,1);gemPlay(g,0,2);gemPlay(g,0,4)
 const scene=draw(view(g)),mine=scene.cards.filter(c=>c.key==='gem0')
 assert.equal(mine.length,1);assert.equal(mine[0].face,'0');assert.ok(mine[0].at.z>1);assert.equal(mine[0].pick,undefined)
 assert.ok(scene.cards.some(c=>c.key==='gem5'&&c.mark.cardMove==='4'))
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
})
