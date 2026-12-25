import test from 'node:test'
import assert from 'node:assert/strict'
import {clothes} from '../src/world/player-clothes.ts'
import {cutting,gradeSizes,seasonClothes,seasonOf,seasons} from '../src/world/season-clothes.ts'
import {prices} from '../src/world/settlement.ts'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/profile.ts'

// What a set costs, with crops counted at the price the island pays for them.
const worth=o=>o.miles+o.wood*30+o.stock.reduce((sum,n,i)=>sum+n*prices.sale[i],0)
test('twenty-five sets a season are added after the sets people already own',()=>{
 assert.equal(clothes.length,118)
 assert.deepEqual(clothes.slice(0,18).map(o=>o.id),['default','sailor','berry','apron','snow','star','blossom','honey','rain','surf','melon','lantern','acorn','witch','detective','ski','santa','deer'])
 assert.deepEqual(clothes.slice(18),[...seasonClothes])
 for(const s of seasons.keys())for(const [g,n] of gradeSizes.entries())assert.equal(seasonClothes.filter(o=>o.season===s&&o.grade===g).length,n)
 assert.equal(new Set(clothes.map(o=>o.name)).size,118)
 assert.deepEqual([1,2,3,5,6,8,9,11,12].map(seasonOf),[3,3,0,0,1,1,2,2,3])
})
test('finer needlework always costs more, in miles, materials or both',()=>{
 for(const s of seasons.keys()){
  const grades=gradeSizes.map((_,g)=>seasonClothes.filter(o=>o.season===s&&o.grade===g))
  for(let g=1;g<5;g++)assert.ok(Math.min(...grades[g].map(worth))>Math.max(...grades[g-1].map(worth)),seasons[s]+' '+g)
  for(const g of [0,1,2,3])assert.ok(grades[g].some(o=>o.miles&&!o.wood)&&grades[g].some(o=>!o.miles&&o.wood))
  assert.ok(grades[4].every(o=>o.miles&&o.wood&&o.stock.some(Boolean)))
  // More is sewn on as well.
  const work=o=>o.hat.split(' ').length+o.coat.split(' ').length,mean=l=>l.reduce((a,o)=>a+work(o),0)/l.length
  for(let g=1;g<5;g++)assert.ok(mean(grades[g])>mean(grades[g-1]),seasons[s]+' work '+g)
 }
})
test('no two sets share a pattern once colour is set aside',()=>{
 const plain=list=>list.map(({op,motif})=>op+(motif??'')).join()
 for(const part of ['hat','coat'])assert.equal(new Set(seasonClothes.map(o=>plain(cutting(o)[part]))).size,100,part)
 for(const o of seasonClothes)for(const s of [...cutting(o).hat,...cutting(o).coat])assert.ok(Number.isInteger(s.thread),o.id)
})
test('the server accepts the full wardrobe and nothing beyond it',async()=>{
 const p=await openProfile(0,null,{getItem:()=>null,setItem(){}},()=>{})
 const owned=[...clothes.keys()]
 assert.ok(validProfile({...p.state,wardrobe:{owned,wearing:117,hat:40}},0))
 assert.ok(validProfile({...p.state,wardrobe:{owned:[0,3,17],wearing:17}},0))
 assert.ok(validProfile({...p.state,wardrobe:{owned:[0,3,17],wearing:17,hat:3}},0))
 assert.equal(validProfile({...p.state,wardrobe:{owned:[0,3,3],wearing:3}},0),false)
 assert.equal(validProfile({...p.state,wardrobe:{owned:[0,3],wearing:117}},0),false)
 assert.equal(validProfile({...p.state,wardrobe:{owned:[0,3],wearing:3,hat:117}},0),false)
 assert.equal(validProfile({...p.state,wardrobe:{owned:[0,118],wearing:0}},0),false)
})
