import test from 'node:test'
import assert from 'node:assert/strict'
import {savedAfterSocial} from '../../tools/browser-check/paired.mjs'
test('the paired trip starts from a save the server accepts, holding what the social part left',()=>{
 const state=savedAfterSocial()
 assert.equal(state.looks[2],1);assert.equal(state.petOutfits.tiger,'bunny');assert.equal(state.tool,'net')
})
