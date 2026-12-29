import test from 'node:test'
import assert from 'node:assert/strict'
import {gemScene} from '../../../src/render/cards/rooms/gem-scene.ts'
import {boksulCardArt} from '../../../src/render/cards/art/boksul-card-art.ts'
import {roomFor} from '../../../src/render/cards/table/card-layout.ts'
import {jewelStart,jewelPlay,jewelView,moves} from '../../../src/world/cards/rules/jewels.ts'
const start=()=>{let s=5;return jewelStart(3,()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff)}
const none=new Set(),draw=(g,live=true,said=[],aspect=16/9)=>gemScene(jewelView(g,0),0,[1,2],roomFor(aspect),{picked:none,live,chip:c=>said.push('chip'+c),card:m=>said.push('card'+m),back:c=>said.push('back'+c)})
const all=s=>[...s.cards,...s.gems,...s.stacks]
test('stalls, packs and chips answer a touch on my turn only; the wild chip is never taken by hand',()=>{
 const g=start(),said=[];for(const c of all(draw(g,true,said)))c.pick?.()
 assert.equal(said.filter(s=>s.startsWith('card')).length,15);assert.deepEqual(said.filter(s=>s.startsWith('chip')),['chip0','chip1','chip2','chip3','chip4'])
 assert.equal(all(draw(g,false)).filter(c=>c.pick).length,0)
 g.wallets[0]=[4,4,4,0,0,0];g.back=2;const back=[];for(const c of all(draw(g,true,back)))c.pick?.();assert.deepEqual(back,['back0','back1','back2'])
})
test('every card has one place, chips are all drawn and a card kept unseen shows no face',()=>{
 const g=start();jewelPlay(g,1,[moves.keepPack(2)]);jewelPlay(g,0,[moves.take(0),moves.take(1),moves.take(2)])
 for(const aspect of [16/9,.46]){
  const s=draw(g,true,[],aspect);assert.equal(new Set(all(s).map(c=>c.key)).size,all(s).length)
  assert.equal(s.gems.filter(c=>c.key.startsWith('bank')).length,g.bank.reduce((a,b)=>a+b));assert.equal(s.gems.filter(c=>c.key.startsWith('me')).length,3)
  assert.equal(s.cards.find(c=>c.key.startsWith('blind')).face,'b3');assert.ok(!s.cards.some(c=>c.face===String(g.kept[1][0])))
 }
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
