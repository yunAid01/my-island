import test from 'node:test'
import assert from 'node:assert/strict'
import {boksulFace,boksulMoods} from '../../src/render/boksul-face.ts'
import {boksulCardArt} from '../../src/render/standard-card-board.ts'

test('Boksul is a white fluffy pup with floppy ears, lidded dot eyes and a pout',()=>{
 const svg=boksulFace()
 assert.match(svg,/^<svg [^>]*viewBox="0 0 100 100"/)
 assert.match(svg,/data-part="fluff"[^>]*fill="#fffefb"/)
 assert.equal((svg.match(/data-part="ear"/g)||[]).length,2)
 assert.match(svg,/data-part="lid"/)
 assert.match(svg,/data-part="pout"/)
 assert.doesNotMatch(svg,/#cda982|#f4d4b1/,'no beige puppy left over')
})
test('every mood draws a different face and keeps the same head',()=>{
 const faces=boksulMoods.map(mood=>boksulFace({mood}))
 assert.equal(new Set(faces).size,boksulMoods.length)
 const head=s=>s.match(/<path data-part="fluff"[^>]*>/)[0]
 assert.equal(new Set(faces.map(head)).size,1)
})
test('playing cards and card backs all use the shared face',()=>{
 for(const suit of ['S','H','D','C'])for(let rank=1;rank<=13;rank++)assert.match(boksulCardArt({suit,rank}),/data-part="fluff"/)
 assert.match(boksulCardArt(),/data-part="fluff"/)
})
