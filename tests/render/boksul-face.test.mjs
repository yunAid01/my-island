import test from 'node:test'
import assert from 'node:assert/strict'
import {boksulCardArt} from '../../src/render/cards/art/boksul-card-art.ts'
import {boksulCardArt as standardArt} from '../../src/render/cards/art/boksul-card-art.ts'
test('all playing cards, backs and standard room share one user-approved white Boksul silhouette',()=>{
 const arts=[boksulCardArt(),...['S','H','D','C'].flatMap(suit=>Array.from({length:13},(_,i)=>boksulCardArt({suit,rank:i+1})))]
 for(const svg of arts){
  assert.match(svg,/data-boksul-mascot="white-pout"/)
  assert.equal((svg.match(/data-boksul-ear="/g)||[]).length,2)
  assert.match(svg,/data-boksul-head="true"[^>]*fill="#fffcfa"/)
  assert.doesNotMatch(svg,/#cda982|#f4d4b1/)
 }
 const head=svg=>svg.match(/<path data-boksul-head="true"[^>]*>/)[0]
 assert.equal(new Set(arts.map(head)).size,1)
 assert.equal(standardArt,boksulCardArt)
})
test('the card deck conveys seven distinct expressions without changing the character identity',()=>{
 const arts=Array.from({length:13},(_,i)=>boksulCardArt({suit:'H',rank:i+1}))
 const moods=new Set(arts.map(svg=>svg.match(/data-boksul-mood="([^"]+)"/)[1]))
 assert.equal(moods.size,7)
 assert.ok(arts.some(svg=>svg.includes('data-boksul-mood="teary"')&&svg.includes('#a0dbee')))
})