import assert from 'node:assert/strict'
import test from 'node:test'
import {stickerArt} from '../../src/render/island-stickers.ts'

test('island HUD has distinct self-contained, decorative illustrations for every action',()=>{
 const ids='tools satchel fish wave leave play mapBtn zoom openAtlas residents chatToggle switch score place quick use friends help'.split(' ')
 assert.equal(new Set(ids.map(id=>stickerArt[id])).size,ids.length)
 for(const key of ids){
  const svg=stickerArt[key]
  assert.match(svg,/^<svg viewBox="0 0 48 48" xmlns="http:\/\/www.w3.org\/2000\/svg"[^>]*aria-hidden="true".*<\/svg>$/s,key)
  assert.doesNotMatch(svg,/<(?:image|script|text|foreignObject)|\bid=|href=|url\(|\bon\w+=|undefined/i,key)
  assert.match(svg,/stroke="#593f32"/,key)
  assert.ok(new Set(svg.match(/#[a-f0-9]{6}/gi)).size>=4,key)
 }
})
