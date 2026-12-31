import test from 'node:test'
import assert from 'node:assert/strict'
import {nurserySheet} from '../../src/render/homes/nursery-menu.ts'
test('the school sheet offers four illustrated games and exactly one button per pet',()=>{
 const html=nurserySheet(0,['boksul'])
 for(const key of ['sled','slide','gym','ball'])assert.ok(html.includes('data-watch="'+key+'"'))
 assert.equal(html.match(/data-pet-id=/g).length,4)
 assert.equal(html.match(/data-enrolled="true"/g).length,1)
 assert.equal(nurserySheet(1,[]).match(/data-pet-id=/g).length,3)
 assert.ok(html.includes('데려오기')&&html.includes('맡기기')&&html.includes('복슬이 부르기'))
})
